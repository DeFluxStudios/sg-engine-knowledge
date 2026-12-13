// Entry point for the folder form `node --test image-to-model/code/tests/`.
// MIT, SmokinGames Dev. On Node 22 that form runs the folder as one module, which
// resolves to this file. It loads every *.test.mjs file next to it, in name order.
'use strict';
const { readdirSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  for (const f of readdirSync(__dirname).filter((n) => n.endsWith('.test.mjs')).sort()) await import(pathToFileURL(join(__dirname, f)).href);
})();
