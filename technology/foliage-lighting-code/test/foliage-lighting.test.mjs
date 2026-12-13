import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { inject, backFaceNormalFix, translucency, wrapLighting, bendNormalsTowardCenter, bakeHeightAO, foliageMaterial } from '../foliage-lighting.js';

// A fake "shader object" exactly like the one WebGLRenderer hands to onBeforeCompile (WebGLRenderer.js:2248):
// unresolved r186 sources from ShaderLib.physical (MeshStandardMaterial -> 'physical', WebGLPrograms.js:36).
const fakeShader = () => ( {
	vertexShader: THREE.ShaderLib.physical.vertexShader,
	fragmentShader: THREE.ShaderLib.physical.fragmentShader,
	uniforms: THREE.UniformsUtils.clone( THREE.ShaderLib.physical.uniforms ),
} );
const run = ( m ) => { const s = fakeShader(); m.onBeforeCompile( s, null ); return s; };
const HOOKS = [ '#include <lights_physical_pars_fragment>', '#include <transmission_pars_fragment>', '#include <normal_fragment_begin>', '#include <lights_fragment_end>' ];

test( 'r186 is loaded and every anchor exists exactly once', () => {
	assert.match( THREE.REVISION, /^186/ );
	for ( const h of HOOKS ) assert.equal( THREE.ShaderLib.physical.fragmentShader.split( h ).length, 2, h );
	// the wrapped function and the chunk lines the patches rely on
	assert.ok( THREE.ShaderChunk.lights_physical_pars_fragment.includes( 'void RE_Direct_Physical(' ) );
	assert.ok( THREE.ShaderChunk.lights_physical_pars_fragment.includes( '#define RE_Direct				RE_Direct_Physical' ) );
	assert.ok( THREE.ShaderChunk.normal_fragment_begin.includes( 'normal *= faceDirection;' ) );
	assert.ok( THREE.ShaderChunk.normal_fragment_begin.includes( 'vec3 nonPerturbedNormal = normal;' ) );
	assert.ok( THREE.ShaderChunk.lights_fragment_begin.includes( 'vec3 iblIrradiance = vec3( 0.0 );' ) );
} );

test( 'inject fails loudly on a missing anchor', () => {
	assert.throws( () => inject( 'abc', '#include <nope>', { after: 'x' } ), /not found/ );
	const m = backFaceNormalFix( new THREE.MeshStandardMaterial() );
	const s = fakeShader(); s.fragmentShader = s.fragmentShader.replace( '#include <normal_fragment_begin>', '' );
	assert.throws( () => m.onBeforeCompile( s, null ), /normal_fragment_begin/ );
} );

test( 'backFaceNormalFix injects lines and keeps includes', () => {
	const s = run( backFaceNormalFix( new THREE.MeshStandardMaterial() ) );
	for ( const h of HOOKS ) assert.ok( s.fragmentShader.includes( h ), h );
	assert.ok( s.fragmentShader.includes( 'uniform float uBackSpecular;' ) );
	assert.ok( s.fragmentShader.includes( '#include <normal_fragment_begin>\n#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )' ) );
	assert.ok( s.fragmentShader.includes( 'reflectedLight.indirectSpecular *= uBackSpecular;' ) );
	assert.equal( s.uniforms.uBackSpecular.value, 0.3 );
	const f = run( backFaceNormalFix( new THREE.MeshStandardMaterial(), { mode: 'flip' } ) );
	assert.ok( ! f.fragmentShader.includes( 'undo the r186 back-face flip' ) );
} );

test( 'translucency injects hook, wrapper and back indirect damping', () => {
	const s = run( translucency( new THREE.MeshStandardMaterial(), { strength: 0.8 } ) );
	for ( const h of HOOKS ) assert.ok( s.fragmentShader.includes( h ), h );
	assert.ok( s.fragmentShader.includes( '#define FOLIAGE_TRANSLUCENCY' ) );
	assert.ok( s.fragmentShader.includes( '#define RE_Direct RE_Direct_Foliage' ) );
	assert.ok( s.fragmentShader.includes( 'irradiance *= uBackIndirect;' ) );
	// order: hook function, then wrapper, then main's lights loop
	const fs = s.fragmentShader;
	assert.ok( fs.indexOf( 'void foliageTranslucencyDirect' ) < fs.indexOf( 'void RE_Direct_Foliage' ) );
	assert.ok( fs.indexOf( 'void RE_Direct_Foliage' ) < fs.indexOf( '#include <lights_fragment_begin>' ) );
	assert.ok( fs.indexOf( 'irradiance *= uBackIndirect' ) < fs.indexOf( '#include <lights_fragment_end>' ) );
	assert.equal( s.uniforms.uTransStrength.value, 0.8 );
	assert.ok( s.uniforms.uTransColor.value.isColor );
} );

test( 'wrapLighting and translucency compose with one wrapper', () => {
	const m = wrapLighting( translucency( new THREE.MeshStandardMaterial() ), { wrap: 0.4 } );
	const s = run( m );
	assert.equal( s.fragmentShader.split( 'void RE_Direct_Foliage(' ).length, 2 );
	assert.ok( s.fragmentShader.includes( '#define FOLIAGE_WRAP' ) );
	assert.ok( s.fragmentShader.includes( 'foliageWrapDirect( directLight' ) );
	assert.equal( s.uniforms.uWrap.value, 0.4 );
	for ( const h of HOOKS ) assert.ok( s.fragmentShader.includes( h ), h );
	// wrapLighting before translucency also works (FOLIAGE_* defines precede the wrapper either way)
	const s2 = run( translucency( wrapLighting( new THREE.MeshStandardMaterial() ) ) );
	assert.ok( s2.fragmentShader.indexOf( '#define FOLIAGE_TRANSLUCENCY' ) < s2.fragmentShader.indexOf( 'void RE_Direct_Foliage' ) );
} );

test( 'works on MeshPhysicalMaterial too', () => {
	const m = foliageMaterial( new THREE.MeshPhysicalMaterial() );
	const s = run( m );
	assert.ok( s.fragmentShader.includes( 'RE_Direct_Foliage' ) );
} );

test( 'chaining keeps a pre-existing onBeforeCompile and its key', () => {
	const m = new THREE.MeshStandardMaterial();
	let called = 0;
	m.onBeforeCompile = ( s ) => { called ++; s.vertexShader += '\n//wind'; };
	m.customProgramCacheKey = () => 'wind1';
	foliageMaterial( m );
	const s = run( m );
	assert.equal( called, 1 );
	assert.ok( s.vertexShader.endsWith( '//wind' ) );
	assert.match( m.customProgramCacheKey(), /^wind1\|/ );
	// default key path: original onBeforeCompile source is kept in the key
	const d = new THREE.MeshStandardMaterial();
	d.onBeforeCompile = function myHook() {};
	wrapLighting( d );
	assert.ok( d.customProgramCacheKey().includes( 'myHook' ) );
} );

test( 'cache keys differ between patch sets', () => {
	const keys = [
		new THREE.MeshStandardMaterial(),
		backFaceNormalFix( new THREE.MeshStandardMaterial() ),
		backFaceNormalFix( new THREE.MeshStandardMaterial(), { mode: 'flip' } ),
		translucency( new THREE.MeshStandardMaterial() ),
		wrapLighting( new THREE.MeshStandardMaterial() ),
		foliageMaterial( new THREE.MeshStandardMaterial() ),
	].map( ( m ) => m.customProgramCacheKey() );
	assert.equal( new Set( keys ).size, keys.length );
	// same patches -> same key (program is shared)
	assert.equal( wrapLighting( new THREE.MeshStandardMaterial() ).customProgramCacheKey(), keys[ 4 ] );
} );

test( 'uniforms are shared objects for live tuning', () => {
	const m = translucency( new THREE.MeshStandardMaterial() );
	const s = run( m );
	m.userData.foliageUniforms.translucency.uTransStrength.value = 2;
	assert.equal( s.uniforms.uTransStrength.value, 2 );
} );

function cloud() {
	const g = new THREE.IcosahedronGeometry( 2, 3 ).toNonIndexed();
	const p = new THREE.PlaneGeometry( 1, 1 ); p.translate( 0, 3, 0 );
	return [ g, p ];
}

test( 'bendNormalsTowardCenter: unit length, amount 0 = unchanged, 1 = radial, deterministic', () => {
	for ( const g of cloud() ) {
		const before = g.getAttribute( 'normal' ).array.slice();
		bendNormalsTowardCenter( g.clone(), null, 0 );
		const a = bendNormalsTowardCenter( g.clone(), new THREE.Vector3(), 0.6 ).getAttribute( 'normal' ).array;
		const b = bendNormalsTowardCenter( g.clone(), new THREE.Vector3(), 0.6 ).getAttribute( 'normal' ).array;
		assert.deepEqual( a, b );
		for ( let i = 0; i < a.length; i += 3 ) assert.ok( Math.abs( Math.hypot( a[ i ], a[ i + 1 ], a[ i + 2 ] ) - 1 ) < 1e-5 );
		const z = bendNormalsTowardCenter( g.clone(), new THREE.Vector3(), 0 ).getAttribute( 'normal' ).array;
		for ( let i = 0; i < z.length; i ++ ) assert.ok( Math.abs( z[ i ] - before[ i ] ) < 1e-6 );
	}
	const p = new THREE.PlaneGeometry( 1, 1 ); p.translate( 0, 3, 0 );
	const r = bendNormalsTowardCenter( p, new THREE.Vector3(), 1 );
	const pos = r.getAttribute( 'position' ), n = r.getAttribute( 'normal' );
	for ( let i = 0; i < pos.count; i ++ ) {
		const d = new THREE.Vector3().fromBufferAttribute( pos, i ).normalize();
		assert.ok( d.distanceTo( new THREE.Vector3().fromBufferAttribute( n, i ) ) < 1e-5 );
	}
	// opposite normal edge case stays finite
	const q = new THREE.BufferGeometry();
	q.setAttribute( 'position', new THREE.Float32BufferAttribute( [ 0, 1, 0 ], 3 ) );
	q.setAttribute( 'normal', new THREE.Float32BufferAttribute( [ 0, - 1, 0 ], 3 ) );
	bendNormalsTowardCenter( q, new THREE.Vector3(), 0.5 );
	assert.ok( q.getAttribute( 'normal' ).array.every( Number.isFinite ) );
} );

test( 'bakeHeightAO: range, monotonic with height, multiplies existing color, deterministic', () => {
	const g = new THREE.CylinderGeometry( 1, 1, 4, 8, 16 );
	bakeHeightAO( g, { minAO: 0.3 } );
	const pos = g.getAttribute( 'position' ), c = g.getAttribute( 'color' );
	const pairs = [];
	for ( let i = 0; i < pos.count; i ++ ) {
		const v = c.getX( i );
		assert.ok( v >= 0.3 - 1e-6 && v <= 1 + 1e-6 );
		pairs.push( [ pos.getY( i ), v ] );
	}
	pairs.sort( ( a, b ) => a[ 0 ] - b[ 0 ] );
	for ( let i = 1; i < pairs.length; i ++ ) assert.ok( pairs[ i ][ 1 ] >= pairs[ i - 1 ][ 1 ] - 1e-7 );
	assert.ok( Math.abs( pairs[ 0 ][ 1 ] - 0.3 ) < 1e-6 && Math.abs( pairs.at( - 1 )[ 1 ] - 1 ) < 1e-6 );
	const again = bakeHeightAO( new THREE.CylinderGeometry( 1, 1, 4, 8, 16 ), { minAO: 0.3 } );
	assert.deepEqual( again.getAttribute( 'color' ).array, c.array );
	// existing RGBA color is multiplied, alpha untouched
	const h = new THREE.PlaneGeometry( 1, 1 );
	h.setAttribute( 'color', new THREE.Float32BufferAttribute( new Array( 16 ).fill( 0.5 ), 4 ) );
	bakeHeightAO( h, { minY: - 0.5, maxY: 0.5, minAO: 0 } );
	const hc = h.getAttribute( 'color' );
	for ( let i = 0; i < hc.count; i ++ ) {
		assert.equal( hc.getW( i ), 0.5 );
		assert.ok( Math.abs( hc.getX( i ) - 0.5 * ( h.getAttribute( 'position' ).getY( i ) + 0.5 ) ) < 1e-6 );
	}
} );
