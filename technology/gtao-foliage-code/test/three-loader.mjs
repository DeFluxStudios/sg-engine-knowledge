// Maps 'three' and 'three/addons/*' to the folder in $THREE_DIR (an extracted three package), so the repo needs no node_modules.
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';
const dir = process.env.THREE_DIR;
if ( ! dir ) throw new Error( 'Set THREE_DIR to an extracted three@0.186.x package folder' );
register( 'data:text/javascript,' + encodeURIComponent( `
const base = ${JSON.stringify( pathToFileURL( dir ).href )};
export async function resolve(s, c, next) {
  if (s === 'three') return { url: base + '/build/three.module.js', shortCircuit: true };
  if (s.startsWith('three/addons/')) return { url: base + '/examples/jsm/' + s.slice(13), shortCircuit: true };
  return next(s, c);
}` ) );
