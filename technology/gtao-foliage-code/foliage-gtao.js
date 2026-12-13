// Foliage-aware normal/depth pass for three.js GTAOPass (checked against three r186.1).
// MIT, SmokinGames Dev
import { MeshNormalMaterial, NoBlending } from 'three';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';

// Fragment-shader lines that MeshNormalMaterial lacks in r186 (meshnormal.glsl.js has no map/alpha chunks).
const PARS = '#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n';
const CUT = '#include <map_fragment>\n#include <alphamap_fragment>\n#include <alphatest_fragment>\n';
const ANCHOR = '#include <clipping_planes_fragment>';

/** True if this material cuts holes with alphaTest (alphaMap alone, or map alpha). */
export function isCutout( material ) {
	return !! material && material.alphaTest > 0 && ( !! material.alphaMap || !! material.map );
}

/**
 * Builds and caches (one per source material) a MeshNormalMaterial that discards the same pixels.
 * options.keepVertexHook: also run the source material's onBeforeCompile (e.g. wind sway).
 */
export class CutoutNormalCache {

	constructor( options = {} ) {
		this.keepVertexHook = options.keepVertexHook === true;
		this._cache = new WeakMap();
	}

	get( src ) {
		let m = this._cache.get( src );
		if ( m === undefined ) {
			m = this._create( src );
			this._cache.set( src, m );
		}
		// cheap per-frame sync of values a game may animate
		m.alphaTest = src.alphaTest;
		m.alphaMap = src.alphaMap || null;
		m.map = src.map || null;
		m.side = src.side;
		return m;
	}

	_create( src ) {
		const m = new MeshNormalMaterial();
		m.blending = NoBlending; // same as GTAOPass.normalMaterial
		m.allowOverride = false; // renderer then keeps it even while scene.overrideMaterial is set
		m.flatShading = !! src.flatShading;
		m.displacementMap = src.displacementMap || null;
		m.displacementScale = src.displacementScale ?? 1;
		m.displacementBias = src.displacementBias ?? 0;
		m.clippingPlanes = src.clippingPlanes;
		m.alphaToCoverage = src.alphaToCoverage;
		const hook = this.keepVertexHook && src.onBeforeCompile !== MeshNormalMaterial.prototype.onBeforeCompile ? src : null;
		m.onBeforeCompile = ( shader, renderer ) => {
			if ( hook ) hook.onBeforeCompile( shader, renderer );
			shader.fragmentShader = shader.fragmentShader
				.replace( '#include <uv_pars_fragment>', '#include <uv_pars_fragment>\n' + PARS )
				.replace( ANCHOR, ANCHOR + '\n' + CUT );
		};
		m.customProgramCacheKey = () => 'sg-cutout-normal|' + ( hook ? hook.customProgramCacheKey() : '' );
		m.userData.cutoutSource = src;
		return m;
	}
}

/**
 * Swaps cut-out materials on meshes for cached normal clones. Reuses `saved` (no allocation after warm-up
 * apart from array growth). Returns number of swapped meshes.
 */
export function swapToCutout( scene, cache, saved ) {
	saved.length = 0;
	scene.traverseVisible( ( o ) => {
		if ( ! o.isMesh ) return;
		const mat = o.material;
		if ( Array.isArray( mat ) ) {
			let any = false;
			for ( let i = 0; i < mat.length; i ++ ) if ( isCutout( mat[ i ] ) ) { any = true; break; }
			if ( ! any ) return;
			const arr = o.userData._sgCutoutArray || ( o.userData._sgCutoutArray = [] );
			arr.length = mat.length;
			for ( let i = 0; i < mat.length; i ++ ) arr[ i ] = isCutout( mat[ i ] ) ? cache.get( mat[ i ] ) : mat[ i ];
			saved.push( o, mat );
			o.material = arr;
		} else if ( isCutout( mat ) ) {
			saved.push( o, mat );
			o.material = cache.get( mat );
		}
	} );
	return saved.length / 2;
}

export function restoreMaterials( saved ) {
	for ( let i = 0; i < saved.length; i += 2 ) saved[ i ].material = saved[ i + 1 ];
	saved.length = 0;
}

/** Option B helper: hide a layer from the camera, run fn, restore the mask exactly. */
export function withLayerDisabled( camera, layer, fn ) {
	const mask = camera.layers.mask;
	camera.layers.disable( layer );
	try { return fn(); } finally { camera.layers.mask = mask; }
}

/**
 * GTAOPass whose normal/depth pre-pass honors alphaTest + alphaMap/map, and can skip one layer.
 * Overrides only GTAOPass#_renderOverride (internal; re-check on every three upgrade).
 * params: { cutout = true, keepVertexHook = false, excludeLayer = null }
 */
export class FoliageAwareGTAOPass extends GTAOPass {

	constructor( scene, camera, width, height, parameters, aoParameters, pdParameters, params = {} ) {
		super( scene, camera, width, height, parameters, aoParameters, pdParameters );
		this.cutout = params.cutout !== false;
		this.excludeLayer = params.excludeLayer ?? null;
		this.cutoutCache = new CutoutNormalCache( { keepVertexHook: params.keepVertexHook } );
		this._saved = [];
	}

	_renderOverride( renderer, overrideMaterial, renderTarget, clearColor, clearAlpha ) {
		if ( overrideMaterial !== this.normalMaterial ) {
			return super._renderOverride( renderer, overrideMaterial, renderTarget, clearColor, clearAlpha );
		}
		const run = () => {
			if ( this.cutout ) swapToCutout( this.scene, this.cutoutCache, this._saved );
			try {
				super._renderOverride( renderer, overrideMaterial, renderTarget, clearColor, clearAlpha );
			} finally {
				restoreMaterials( this._saved );
			}
		};
		if ( this.excludeLayer === null ) run();
		else withLayerDisabled( this.camera, this.excludeLayer, run );
	}
}
