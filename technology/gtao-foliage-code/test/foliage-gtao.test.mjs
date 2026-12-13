import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { CutoutNormalCache, isCutout, swapToCutout, restoreMaterials, withLayerDisabled, FoliageAwareGTAOPass } from '../foliage-gtao.js';

const tex = () => new THREE.Texture();
function leafMat() {
	return new THREE.MeshStandardMaterial( { alphaTest: 0.5, alphaMap: tex(), map: tex(), side: THREE.DoubleSide } );
}

test( 'r186 is loaded', () => assert.match( THREE.REVISION, /^186/ ) );

test( 'clone copies alphaTest/alphaMap/map/side and is not overridable', () => {
	const src = leafMat();
	const m = new CutoutNormalCache().get( src );
	assert.ok( m.isMeshNormalMaterial );
	assert.equal( m.alphaTest, 0.5 );
	assert.equal( m.alphaMap, src.alphaMap );
	assert.equal( m.map, src.map );
	assert.equal( m.side, THREE.DoubleSide );
	assert.equal( m.allowOverride, false );
	assert.equal( m.blending, THREE.NoBlending );
} );

test( 'onBeforeCompile injects cut-out chunks; optional wind hook is chained', () => {
	const src = leafMat();
	src.onBeforeCompile = ( s ) => { s.vertexShader += '//wind'; };
	src.customProgramCacheKey = () => 'wind1';
	const shader = { vertexShader: THREE.ShaderLib.normal.vertexShader, fragmentShader: THREE.ShaderLib.normal.fragmentShader };
	const m = new CutoutNormalCache( { keepVertexHook: true } ).get( src );
	m.onBeforeCompile( shader, null );
	assert.ok( shader.fragmentShader.includes( '#include <alphatest_pars_fragment>' ) );
	assert.ok( shader.fragmentShader.indexOf( '#include <alphatest_fragment>' ) > shader.fragmentShader.indexOf( 'vec4 diffuseColor' ) );
	assert.ok( shader.vertexShader.endsWith( '//wind' ) );
	assert.match( m.customProgramCacheKey(), /wind1/ );
	const plain = new CutoutNormalCache().get( src );
	const s2 = { vertexShader: 'v', fragmentShader: THREE.ShaderLib.normal.fragmentShader };
	plain.onBeforeCompile( s2, null );
	assert.equal( s2.vertexShader, 'v' );
} );

test( 'cache returns same clone; non-cutout materials ignored', () => {
	const c = new CutoutNormalCache(); const src = leafMat();
	assert.equal( c.get( src ), c.get( src ) );
	assert.equal( isCutout( new THREE.MeshStandardMaterial() ), false );
	assert.equal( isCutout( new THREE.MeshStandardMaterial( { alphaTest: 0.5 } ) ), false );
} );

test( 'swap handles single + array materials, keeps instancing/skinning objects, restores originals, no new clones on 2nd frame', () => {
	const scene = new THREE.Scene();
	const geo = new THREE.PlaneGeometry();
	const leaf = leafMat(); const solid = new THREE.MeshStandardMaterial();
	const grass = new THREE.InstancedMesh( geo, leaf, 10 );
	const bark = new THREE.Mesh( geo, solid );
	const multi = new THREE.Mesh( geo, [ solid, leaf ] );
	const skinned = new THREE.SkinnedMesh( geo, leaf );
	scene.add( grass, bark, multi, skinned );
	const cache = new CutoutNormalCache(); const saved = [];
	assert.equal( swapToCutout( scene, cache, saved ), 3 );
	assert.ok( grass.material.isMeshNormalMaterial && grass.isInstancedMesh );
	assert.equal( bark.material, solid );
	assert.equal( multi.material[ 0 ], solid );
	assert.ok( multi.material[ 1 ].isMeshNormalMaterial );
	const first = { g: grass.material, arr: multi.material };
	restoreMaterials( saved );
	assert.equal( grass.material, leaf ); assert.equal( skinned.material, leaf );
	assert.deepEqual( multi.material, [ solid, leaf ] );
	assert.equal( saved.length, 0 );
	swapToCutout( scene, cache, saved );
	assert.equal( grass.material, first.g );
	assert.equal( multi.material, first.arr ); // same array object reused
	restoreMaterials( saved );
} );

test( 'layer mask disabled during call and restored after (even on throw)', () => {
	const cam = new THREE.PerspectiveCamera(); cam.layers.enable( 3 );
	const before = cam.layers.mask; let inside;
	withLayerDisabled( cam, 3, () => { inside = cam.layers.isEnabled( 3 ); } );
	assert.equal( inside, false ); assert.equal( cam.layers.mask, before );
	assert.throws( () => withLayerDisabled( cam, 3, () => { throw new Error( 'x' ); } ) );
	assert.equal( cam.layers.mask, before );
} );

test( 'FoliageAwareGTAOPass constructs and relies on the expected GTAOPass internals', () => {
	const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera();
	const pass = new FoliageAwareGTAOPass( scene, cam, 64, 64, undefined, undefined, undefined, { excludeLayer: 5 } );
	assert.ok( pass instanceof GTAOPass );
	assert.equal( typeof GTAOPass.prototype._renderOverride, 'function' );
	assert.ok( pass.normalMaterial.isMeshNormalMaterial );
	assert.equal( pass.scene, scene ); assert.equal( pass.camera, cam );
} );

test( 'normal pass via fake renderer: swaps materials, hides layer, restores everything', () => {
	const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(); cam.layers.enable( 5 );
	const leaf = leafMat(); const mesh = new THREE.Mesh( new THREE.PlaneGeometry(), leaf ); scene.add( mesh );
	const pass = new FoliageAwareGTAOPass( scene, cam, 8, 8, undefined, undefined, undefined, { excludeLayer: 5 } );
	const mask = cam.layers.mask; let seen;
	const r = { getClearColor() {}, getClearAlpha: () => 1, autoClear: true, setRenderTarget() {}, setClearColor() {}, setClearAlpha() {}, clear() {},
		render( s, c ) { seen = { mat: mesh.material, ovr: s.overrideMaterial, layer5: c.layers.isEnabled( 5 ) }; } };
	pass._renderOverride( r, pass.normalMaterial, pass.normalRenderTarget, 0x7777ff, 1 );
	assert.ok( seen.mat.isMeshNormalMaterial && seen.mat !== pass.normalMaterial );
	assert.equal( seen.ovr, pass.normalMaterial );
	assert.equal( seen.layer5, false );
	assert.equal( mesh.material, leaf ); assert.equal( cam.layers.mask, mask ); assert.equal( scene.overrideMaterial, null );
} );
