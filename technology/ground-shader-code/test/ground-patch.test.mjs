// Run: THREE_DIR=/path/to/extracted/three-0.186.1/package node --import ../gtao-foliage-code/test/three-loader.mjs --test test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ShaderLib, UniformsUtils, MeshStandardMaterial, PerspectiveCamera, Scene, Vector3, REVISION } from 'three';
import { CSM } from 'three/addons/csm/CSM.js';
import { applyGroundPatch, HOOKS } from '../ground-patch.js';

const fakeShader = () => ( {
	vertexShader: ShaderLib.physical.vertexShader,
	fragmentShader: ShaderLib.physical.fragmentShader,
	uniforms: UniformsUtils.clone( ShaderLib.physical.uniforms ),
} );
const count = ( s, x ) => s.split( x ).length - 1;

test( 'running three r186', () => assert.equal( REVISION, '186' ) );

test( 'patched source has expected lines; every hook still present once', () => {
	const m = new MeshStandardMaterial();
	const { uniforms } = applyGroundPatch( m );
	const sh = fakeShader();
	m.onBeforeCompile( sh, null );
	for ( const h of [ HOOKS.fragmentPars, HOOKS.fragmentAlbedo, HOOKS.fragmentRoughness, '#include <common>' ] ) assert.equal( count( sh.fragmentShader, h ), 1, h );
	assert.equal( count( sh.vertexShader, '#include <common>' ), 1 );
	assert.equal( count( sh.vertexShader, '#include <worldpos_vertex>' ), 1 );
	assert.match( sh.vertexShader, /#include <worldpos_vertex>\n+\tvec4 groundWorldPos = vec4\( transformed, 1\.0 \);/ );
	assert.ok( sh.vertexShader.includes( 'vGroundWorldNormal = normalize( ( vec4( transformedNormal, 0.0 ) * viewMatrix ).xyz );' ) );
	assert.ok( sh.fragmentShader.includes( 'vec4 groundMacro = texture2D( map, groundMacroUv );' ) );
	assert.ok( sh.fragmentShader.includes( 'diffuseColor.rgb *= mix( 1.0, 0.55, groundWet );' ) );
	assert.ok( sh.fragmentShader.includes( 'roughnessFactor = mix( roughnessFactor, min( roughnessFactor, 0.15 ), groundWet );' ) );
	// order: albedo code after map_fragment, roughness code after roughnessmap_fragment
	const f = sh.fragmentShader;
	assert.ok( f.indexOf( 'groundMacro' ) > f.indexOf( HOOKS.fragmentAlbedo ) );
	assert.ok( f.indexOf( 'roughnessFactor = mix' ) > f.indexOf( HOOKS.fragmentRoughness ) );
	assert.ok( f.indexOf( 'uniform float groundWetness' ) < f.indexOf( 'void main' ) );
	// uniforms shared by reference with defaults
	assert.equal( sh.uniforms.groundWetness, uniforms.groundWetness );
	assert.equal( uniforms.groundWetness.value, 0 );
	assert.equal( uniforms.groundPatchStrength.value, 0.35 );
	assert.equal( uniforms.groundPatchScale.value, 0.1 );
	assert.ok( Math.abs( uniforms.groundPatchAngle.value - 37 * Math.PI / 180 ) < 1e-12 );
	assert.equal( uniforms.groundSnowSlope.value, 0.75 );
	assert.equal( uniforms.groundSnowStrength.value, 0 );
	// second compile reuses same uniform objects
	const sh2 = fakeShader(); m.onBeforeCompile( sh2, null );
	assert.equal( sh2.uniforms.groundPatchScale, uniforms.groundPatchScale );
} );

test( 'pre-existing onBeforeCompile runs first and its edit survives', () => {
	const m = new MeshStandardMaterial();
	const order = [];
	m.onBeforeCompile = ( sh ) => { order.push( 'prev' ); sh.fragmentShader = sh.fragmentShader.replace( '#include <map_fragment>', '// PREV EDIT\n#include <map_fragment>' ); };
	applyGroundPatch( m );
	const sh = fakeShader();
	m.onBeforeCompile( sh, null );
	order.push( 'after' );
	assert.deepEqual( order, [ 'prev', 'after' ] );
	assert.ok( sh.fragmentShader.includes( '// PREV EDIT\n#include <map_fragment>\n' ) );
} );

test( 'composes with real CSM.setupMaterial (CSM first, ground patch second)', () => {
	const camera = new PerspectiveCamera( 60, 1, 0.1, 500 );
	camera.updateProjectionMatrix();
	const csm = new CSM( { camera, parent: new Scene(), cascades: 3, maxFar: 200, lightDirection: new Vector3( - 1, - 1, - 1 ).normalize() } );
	const m = new MeshStandardMaterial();
	csm.setupMaterial( m );
	const { uniforms } = applyGroundPatch( m );
	const sh = fakeShader();
	m.onBeforeCompile( sh, null );
	assert.ok( sh.uniforms.CSM_cascades && sh.uniforms.shadowFar, 'CSM uniforms added' );
	assert.equal( csm.shaders.get( m ), sh, 'CSM registered the shader for updates' );
	assert.equal( sh.uniforms.groundWetness, uniforms.groundWetness );
	assert.equal( m.defines.USE_CSM, 1 );
	csm.dispose();
} );

test( 'CSM.setupMaterial AFTER the patch overwrites it (documented hazard)', () => {
	const camera = new PerspectiveCamera(); camera.updateProjectionMatrix();
	const csm = new CSM( { camera, parent: new Scene(), lightDirection: new Vector3( 0, - 1, 0 ) } );
	const m = new MeshStandardMaterial();
	applyGroundPatch( m );
	csm.setupMaterial( m );
	const sh = fakeShader();
	m.onBeforeCompile( sh, null );
	assert.ok( ! sh.fragmentShader.includes( 'groundMacro' ), 'ground patch was dropped by CSM' );
	csm.dispose();
} );

test( 'cache key extended, not replaced; dispose restores', () => {
	const m = new MeshStandardMaterial();
	m.customProgramCacheKey = () => 'other';
	const { dispose } = applyGroundPatch( m );
	assert.equal( m.customProgramCacheKey(), 'other|ground-patch-v1' );
	dispose();
	assert.equal( m.customProgramCacheKey(), 'other' );
	assert.ok( ! Object.prototype.hasOwnProperty.call( m, 'onBeforeCompile' ) );
	const m2 = new MeshStandardMaterial();
	applyGroundPatch( m2 );
	assert.ok( m2.customProgramCacheKey().endsWith( '|ground-patch-v1' ) );
} );

test( 'missing target #include throws a clear error', () => {
	const m = new MeshStandardMaterial();
	applyGroundPatch( m );
	const sh = fakeShader();
	sh.fragmentShader = sh.fragmentShader.replace( '#include <roughnessmap_fragment>', '' );
	assert.throws( () => m.onBeforeCompile( sh, null ), /"#include <roughnessmap_fragment>" not found in fragmentShader/ );
	assert.throws( () => applyGroundPatch( m ), /already patched/ );
} );
