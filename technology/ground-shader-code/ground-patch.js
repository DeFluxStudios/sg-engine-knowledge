// Ground material patch for three.js r186 (WebGLRenderer, MeshStandardMaterial / MeshPhysicalMaterial).
// Adds: wetness, a second "macro" sample of `map` to hide tiling, and snow by height and slope.
// License: MIT, SmokinGames Dev.
import { Color, Vector2 } from 'three';

const KEY = 'ground-patch-v1';

// Hook points. Each string must appear exactly as written in the r186 shader at compile time.
export const HOOKS = {
	vertexPars: '#include <common>',
	vertexMain: '#include <worldpos_vertex>',
	fragmentPars: '#include <map_pars_fragment>',
	fragmentAlbedo: '#include <map_fragment>',
	fragmentRoughness: '#include <roughnessmap_fragment>',
};

const VERT_PARS = /* glsl */`
varying vec3 vGroundWorldPos;
varying vec3 vGroundWorldNormal;`;

// transformedNormal is view space (defaultnormal_vertex). Multiplying a direction by viewMatrix
// from the left side applies the inverse (transpose) of its rotation, giving world space.
// worldpos_vertex only builds worldPosition under some defines, so we build our own copy.
const VERT_MAIN = /* glsl */`
	vec4 groundWorldPos = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		groundWorldPos = batchingMatrix * groundWorldPos;
	#endif
	#ifdef USE_INSTANCING
		groundWorldPos = instanceMatrix * groundWorldPos;
	#endif
	groundWorldPos = modelMatrix * groundWorldPos;
	vGroundWorldPos = groundWorldPos.xyz;
	vGroundWorldNormal = normalize( ( vec4( transformedNormal, 0.0 ) * viewMatrix ).xyz );`;

const FRAG_PARS = /* glsl */`
varying vec3 vGroundWorldPos;
varying vec3 vGroundWorldNormal;
uniform float groundWetness;
uniform float groundPatchStrength;
uniform float groundPatchScale;
uniform float groundPatchAngle;
uniform vec2 groundPatchOffset;
uniform float groundSnowStrength;
uniform float groundSnowAbove;
uniform float groundSnowBlend;
uniform float groundSnowSlope;
uniform vec3 groundSnowColor;`;

const FRAG_ALBEDO = /* glsl */`
	// ground-patch: macro variation (second sample of map)
	#ifdef USE_MAP
	if ( groundPatchStrength > 0.0 ) {
		float gpC = cos( groundPatchAngle );
		float gpS = sin( groundPatchAngle );
		vec2 groundMacroUv = mat2( gpC, gpS, - gpS, gpC ) * ( vMapUv * groundPatchScale ) + groundPatchOffset;
		vec4 groundMacro = texture2D( map, groundMacroUv );
		#ifdef DECODE_VIDEO_TEXTURE
			groundMacro = sRGBTransferEOTF( groundMacro );
		#endif
		// equals mix( base * firstSample, base * secondSample, strength )
		diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * groundMacro.rgb / max( sampledDiffuseColor.rgb, vec3( 1e-4 ) ), groundPatchStrength );
	}
	#endif
	// ground-patch: snow by height and slope
	float groundSnow = 0.0;
	if ( groundSnowStrength > 0.0 ) {
		float gsHeight = smoothstep( groundSnowAbove, groundSnowAbove + groundSnowBlend, vGroundWorldPos.y );
		float gsSlope = smoothstep( groundSnowSlope, min( groundSnowSlope + 0.1, 1.0 ), normalize( vGroundWorldNormal ).y );
		groundSnow = groundSnowStrength * gsHeight * gsSlope;
		diffuseColor.rgb = mix( diffuseColor.rgb, groundSnowColor, groundSnow );
	}
	// ground-patch: wetness darkens albedo (snow cancels it)
	float groundWet = groundWetness * ( 1.0 - groundSnow );
	diffuseColor.rgb *= mix( 1.0, 0.55, groundWet );`;

const FRAG_ROUGHNESS = /* glsl */`
	// ground-patch: wetness lowers roughness
	roughnessFactor = mix( roughnessFactor, min( roughnessFactor, 0.15 ), groundWet );`;

function insertAfter( src, hook, code, where ) {
	const i = src.indexOf( hook );
	if ( i < 0 ) throw new Error( `applyGroundPatch: "${hook}" not found in ${where}. The shader is not three r186 MeshStandard/Physical, or another patch removed it.` );
	if ( src.indexOf( hook, i + 1 ) >= 0 ) throw new Error( `applyGroundPatch: "${hook}" appears more than once in ${where}.` );
	const end = i + hook.length;
	return src.slice( 0, end ) + '\n' + code + src.slice( end );
}

/** Patch the shader object in place (exported for tests). */
export function patchShader( shader, uniforms ) {
	let v = shader.vertexShader, f = shader.fragmentShader;
	v = insertAfter( v, HOOKS.vertexPars, VERT_PARS, 'vertexShader' );
	v = insertAfter( v, HOOKS.vertexMain, VERT_MAIN, 'vertexShader' );
	f = insertAfter( f, HOOKS.fragmentPars, FRAG_PARS, 'fragmentShader' );
	f = insertAfter( f, HOOKS.fragmentAlbedo, FRAG_ALBEDO, 'fragmentShader' );
	f = insertAfter( f, HOOKS.fragmentRoughness, FRAG_ROUGHNESS, 'fragmentShader' );
	shader.vertexShader = v;
	shader.fragmentShader = f;
	Object.assign( shader.uniforms, uniforms );
	return shader;
}

/**
 * applyGroundPatch( material, opts ) -> { uniforms, dispose }
 * opts: wetness (0), patchStrength (0.35), patchScale (0.1), patchAngleDeg (37), patchOffset ([0.37,0.71]),
 *       snowStrength (0), snowAbove (50), snowBlend (5), snowSlope (0.75), snowColor (0xf2f5f8)
 * Call AFTER csm.setupMaterial(material): CSM overwrites onBeforeCompile instead of chaining.
 */
export function applyGroundPatch( material, opts = {} ) {
	if ( ! material || ! material.isMeshStandardMaterial ) throw new Error( 'applyGroundPatch: needs a MeshStandardMaterial or MeshPhysicalMaterial' );
	if ( material.userData[ KEY ] ) throw new Error( 'applyGroundPatch: material is already patched' );
	const o = { wetness: 0, patchStrength: 0.35, patchScale: 0.1, patchAngleDeg: 37, patchOffset: [ 0.37, 0.71 ],
		snowStrength: 0, snowAbove: 50, snowBlend: 5, snowSlope: 0.75, snowColor: 0xf2f5f8, ...opts };
	// Created once; the same objects go into every compiled program, so changing .value needs no recompile.
	const uniforms = {
		groundWetness: { value: o.wetness },
		groundPatchStrength: { value: o.patchStrength },
		groundPatchScale: { value: o.patchScale },
		groundPatchAngle: { value: o.patchAngleDeg * Math.PI / 180 },
		groundPatchOffset: { value: new Vector2( ...o.patchOffset ) },
		groundSnowStrength: { value: o.snowStrength },
		groundSnowAbove: { value: o.snowAbove },
		groundSnowBlend: { value: o.snowBlend },
		groundSnowSlope: { value: o.snowSlope },
		groundSnowColor: { value: new Color( o.snowColor ) },
	};
	const hadOwnOBC = Object.prototype.hasOwnProperty.call( material, 'onBeforeCompile' );
	const hadOwnKey = Object.prototype.hasOwnProperty.call( material, 'customProgramCacheKey' );
	const prevOBC = material.onBeforeCompile;
	const prevKey = material.customProgramCacheKey;
	material.onBeforeCompile = function ( shader, renderer ) {
		if ( prevOBC ) prevOBC.call( this, shader, renderer ); // earlier patch (e.g. CSM) first
		patchShader( shader, uniforms );
	};
	material.customProgramCacheKey = function () {
		return prevKey.call( this ) + '|' + KEY; // extend, never replace
	};
	material.userData[ KEY ] = true;
	material.needsUpdate = true;
	function dispose() {
		if ( hadOwnOBC ) material.onBeforeCompile = prevOBC; else delete material.onBeforeCompile;
		if ( hadOwnKey ) material.customProgramCacheKey = prevKey; else delete material.customProgramCacheKey;
		delete material.userData[ KEY ];
		material.needsUpdate = true;
	}
	return { uniforms, dispose };
}
