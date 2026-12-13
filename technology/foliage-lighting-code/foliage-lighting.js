// Foliage lighting patches for three.js r186 MeshStandardMaterial / MeshPhysicalMaterial.
// MIT license, SmokinGames Dev. Only dependency: three.
import { Color, Material, Vector3, Box3, BufferAttribute } from 'three';

// ---------------------------------------------------------------- helpers

/** Insert text before/after an exact anchor. Throws if the anchor is missing, so a three.js change cannot silently skip a patch. */
export function inject( source, anchor, { before = '', after = '' } = {}, label = 'shader' ) {

	const i = source.indexOf( anchor );
	if ( i < 0 ) throw new Error( `foliage-lighting: anchor "${anchor}" not found in ${label}; three.js version changed?` );
	return source.slice( 0, i ) + before + anchor + after + source.slice( i + anchor.length );

}

/** Chain a patch onto material.onBeforeCompile and extend customProgramCacheKey. */
export function chainPatch( material, key, patch ) {

	const prev = material.onBeforeCompile;
	const prevKeyFn = material.customProgramCacheKey;
	// The default key is onBeforeCompile.toString(); freeze it now, before we replace onBeforeCompile.
	const frozenBase = prevKeyFn === Material.prototype.customProgramCacheKey ? prev.toString() : null;

	material.onBeforeCompile = function ( shader, renderer ) {

		prev.call( this, shader, renderer );
		patch( shader, renderer );

	};

	material.customProgramCacheKey = function () {

		return ( frozenBase !== null ? frozenBase : prevKeyFn.call( this ) ) + '|' + key;

	};

	material.needsUpdate = true;
	return material;

}

const A_PARS = '#include <lights_physical_pars_fragment>';
const A_AFTER_PARS = '#include <transmission_pars_fragment>';
const A_NORMAL = '#include <normal_fragment_begin>';
const A_LIGHTS_END = '#include <lights_fragment_end>';

// One shared RE_Direct wrapper, so wrap lighting and translucency compose.
// Each patch defines FOLIAGE_* plus its hook function next to lights_physical_pars_fragment;
// the wrapper (inserted once) goes after transmission_pars_fragment, which comes later.
const DIRECT_WRAPPER = /* glsl */`
#ifndef FOLIAGE_RE_DIRECT
#define FOLIAGE_RE_DIRECT
void RE_Direct_Foliage( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	#ifdef FOLIAGE_WRAP
	foliageWrapDirect( directLight, geometryNormal, material, reflectedLight );
	#endif
	#ifdef FOLIAGE_TRANSLUCENCY
	foliageTranslucencyDirect( directLight, geometryNormal, geometryViewDir, material, reflectedLight );
	#endif
}
#undef RE_Direct
#define RE_Direct RE_Direct_Foliage
#endif
`;

function addDirectWrapper( shader ) {

	if ( shader.fragmentShader.includes( 'void RE_Direct_Foliage(' ) ) return;
	shader.fragmentShader = inject( shader.fragmentShader, A_AFTER_PARS, { after: DIRECT_WRAPPER }, 'fragmentShader' );

}

function uniformsFor( material, name, values ) {

	material.userData.foliageUniforms ??= {};
	const u = material.userData.foliageUniforms[ name ] ??= {};
	for ( const k in values ) u[ k ] ??= { value: values[ k ] };
	return u;

}

// ---------------------------------------------------------------- 1. back faces

/**
 * r186 already flips the normal on back faces of DoubleSide materials (normal_fragment_begin.glsl.js:2,14-16).
 * That is physically "right" for a solid sheet but wrong-looking for a thin leaf: the underside faces the ground half of the
 * sky/env map and gets no sun. mode:
 *  'front' (default): back faces reuse the front normal, so both sides shade the same (classic two-sided foliage).
 *  'flip': keep r186 behavior (useful only to add backSpecular damping).
 * backSpecular: multiplier for specular on back faces (0..1), kills the blue env-map sheen on undersides.
 */
export function backFaceNormalFix( material, { mode = 'front', backSpecular = 0.3 } = {} ) {

	if ( mode !== 'front' && mode !== 'flip' ) throw new Error( 'backFaceNormalFix: mode must be "front" or "flip"' );
	const u = uniformsFor( material, 'backFace', { uBackSpecular: backSpecular } );

	return chainPatch( material, `fol-back:${mode}`, ( shader ) => {

		shader.uniforms.uBackSpecular = u.uBackSpecular;
		let fs = shader.fragmentShader;
		fs = inject( fs, A_PARS, { after: '\nuniform float uBackSpecular;\n' }, 'fragmentShader' );
		if ( mode === 'front' ) {

			fs = inject( fs, A_NORMAL, { after: /* glsl */`
#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
	// foliage: undo the r186 back-face flip so both sides use the authored (front) normal
	normal *= faceDirection;
	nonPerturbedNormal = normal;
	#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
		tbn[0] *= faceDirection; tbn[1] *= faceDirection; tbn[2] = normal;
	#endif
#endif
` }, 'fragmentShader' );

		}

		fs = inject( fs, A_LIGHTS_END, { after: /* glsl */`
	if ( ! gl_FrontFacing ) {
		reflectedLight.directSpecular *= uBackSpecular;
		reflectedLight.indirectSpecular *= uBackSpecular;
	}
` }, 'fragmentShader' );
		shader.fragmentShader = fs;

	} );

}

// ---------------------------------------------------------------- 2. translucency

/**
 * Cheap back-lighting for thin leaves. Adds, per direct light (already shadowed by three):
 *   diffuse transmission  saturate(dot(-N, L))
 * + view-dependent glow   pow(saturate(dot(V, -normalize(L + N*distortion))), power)   (Barre-Brisebois 2011 style)
 * times strength * color * albedo / PI. Also damps indirect diffuse on back faces (backIndirect).
 */
export function translucency( material, { strength = 0.6, color = new Color( 1.0, 1.0, 0.55 ), power = 4.0, distortion = 0.2, backIndirect = 0.6 } = {} ) {

	const u = uniformsFor( material, 'translucency', {
		uTransStrength: strength, uTransColor: new Color( color ), uTransPower: power,
		uTransDistortion: distortion, uBackIndirect: backIndirect,
	} );

	return chainPatch( material, 'fol-trans', ( shader ) => {

		Object.assign( shader.uniforms, u );
		let fs = shader.fragmentShader;
		fs = inject( fs, A_PARS, { after: /* glsl */`
#define FOLIAGE_TRANSLUCENCY
uniform float uTransStrength;
uniform vec3 uTransColor;
uniform float uTransPower;
uniform float uTransDistortion;
uniform float uBackIndirect;
void foliageTranslucencyDirect( const in IncidentLight directLight, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float diffuseT = saturate( dot( - geometryNormal, directLight.direction ) );
	vec3 h = normalize( directLight.direction + geometryNormal * uTransDistortion );
	float viewT = pow( saturate( dot( geometryViewDir, - h ) ), uTransPower );
	reflectedLight.directDiffuse += directLight.color * ( diffuseT + viewT ) * uTransStrength * uTransColor * BRDF_Lambert( material.diffuseContribution );
}
` }, 'fragmentShader' );
		fs = inject( fs, A_LIGHTS_END, { before: /* glsl */`
	#if defined( RE_IndirectDiffuse )
	if ( ! gl_FrontFacing ) { irradiance *= uBackIndirect; iblIrradiance *= uBackIndirect; }
	#endif
` }, 'fragmentShader' );
		shader.fragmentShader = fs;
		addDirectWrapper( shader );

	} );

}

// ---------------------------------------------------------------- 3. wrap lighting

/** Wrap lighting (GPU Gems 1 ch. 16): diffuse = saturate((N.L + w) / (1 + w)). Added as the difference over three's Lambert term. */
export function wrapLighting( material, { wrap = 0.5 } = {} ) {

	const u = uniformsFor( material, 'wrap', { uWrap: wrap } );

	return chainPatch( material, 'fol-wrap', ( shader ) => {

		shader.uniforms.uWrap = u.uWrap;
		shader.fragmentShader = inject( shader.fragmentShader, A_PARS, { after: /* glsl */`
#define FOLIAGE_WRAP
uniform float uWrap;
void foliageWrapDirect( const in IncidentLight directLight, const in vec3 geometryNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float nl = dot( geometryNormal, directLight.direction );
	float extra = saturate( ( nl + uWrap ) / ( 1.0 + uWrap ) ) - saturate( nl );
	reflectedLight.directDiffuse += directLight.color * extra * BRDF_Lambert( material.diffuseContribution );
}
` }, 'fragmentShader' );
		addDirectWrapper( shader );

	} );

}

// ---------------------------------------------------------------- 4. spherical normals (CPU)

/**
 * Blend each vertex normal toward the direction from `center` to the vertex (a "sphere" around the crown).
 * amount 0 = unchanged, 1 = fully spherical. center defaults to the bounding-box center. Mutates and returns geometry.
 */
export function bendNormalsTowardCenter( geometry, center = null, amount = 0.7 ) {

	const pos = geometry.getAttribute( 'position' );
	let nrm = geometry.getAttribute( 'normal' );
	if ( ! nrm ) { geometry.computeVertexNormals(); nrm = geometry.getAttribute( 'normal' ); }
	const c = center ? center.clone() : new Box3().setFromBufferAttribute( pos ).getCenter( new Vector3() );
	const t = Math.min( Math.max( amount, 0 ), 1 );
	const n = new Vector3(), d = new Vector3();

	for ( let i = 0; i < pos.count; i ++ ) {

		n.fromBufferAttribute( nrm, i ).normalize();
		d.fromBufferAttribute( pos, i ).sub( c );
		if ( d.lengthSq() < 1e-12 ) { nrm.setXYZ( i, n.x, n.y, n.z ); continue; }
		d.normalize();
		const m = n.clone().multiplyScalar( 1 - t ).addScaledVector( d, t );
		if ( m.lengthSq() < 1e-8 ) m.copy( d ); // normal exactly opposite the sphere direction
		m.normalize();
		nrm.setXYZ( i, m.x, m.y, m.z );

	}

	nrm.needsUpdate = true;
	return geometry;

}

// ---------------------------------------------------------------- 5. canopy AO (CPU)

/**
 * Bake height-based ambient occlusion into vertex color: ao = minAO + (1 - minAO) * t^power, t = (y - minY)/(maxY - minY).
 * Multiplies an existing 'color' attribute (3 or 4 components) or creates one. Set material.vertexColors = true.
 */
export function bakeHeightAO( geometry, { minY = null, maxY = null, minAO = 0.4, power = 1.0 } = {} ) {

	const pos = geometry.getAttribute( 'position' );
	if ( minY === null || maxY === null ) {

		const box = new Box3().setFromBufferAttribute( pos );
		minY ??= box.min.y; maxY ??= box.max.y;

	}

	const span = Math.max( maxY - minY, 1e-6 );
	let col = geometry.getAttribute( 'color' );
	if ( ! col ) {

		col = new BufferAttribute( new Float32Array( pos.count * 3 ).fill( 1 ), 3 );
		geometry.setAttribute( 'color', col );

	}

	for ( let i = 0; i < pos.count; i ++ ) {

		const tt = Math.min( Math.max( ( pos.getY( i ) - minY ) / span, 0 ), 1 );
		const ao = minAO + ( 1 - minAO ) * Math.pow( tt, power );
		col.setXYZ( i, col.getX( i ) * ao, col.getY( i ) * ao, col.getZ( i ) * ao );

	}

	col.needsUpdate = true;
	return geometry;

}

/** Recommended set for leaf cards: front normals on both sides, translucency, mild wrap. */
export function foliageMaterial( material, { back = {}, trans = {}, wrap = { wrap: 0.3 } } = {} ) {

	backFaceNormalFix( material, back );
	translucency( material, trans );
	if ( wrap ) wrapLighting( material, wrap );
	return material;

}
