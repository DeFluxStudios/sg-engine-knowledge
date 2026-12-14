# Several layers, and licenses

## Stacking garments (shirt under jacket)
- Process in stacking order; layer k+1 binds (method C) or collides (method D) against layer k's posed surface, like Daz setting the collision item to the garment underneath (pants for a belt) [read 2 Nov, thinkdrawart.com].
- Gaps add up: each garment carries a thickness; the outer garment's gap is the sum below it.
- An outer garment hides inner-garment triangles it fully covers (method A per layer).
- Studio: a "Layer order" number per garment (default by kind: underwear 0, shirt 1, sweater 2, jacket 3), drag or type, no cap. Today our layers stack in list order (04).

## Licenses and patents
| Source | License | Use |
|---|---|---|
| Abdrashitov et al. 2023 paper | ACM paper | Implement from the text |
| rin-23/RobustSkinWeightsTransferCode | MIT, Copyright 2024 Rinat Abdrashitov [read 2 Nov, LICENSE] | May read; keep the notice if any code is reused |
| yamahigashi/MayaTransferInpaintWeights | MIT [read 2 Nov, GitHub license field and LICENSE file] | May read |
| sentfromspacevr/robust-weight-transfer (Blender add-on) | GPL-3.0 [read 2 Nov, LICENSE] | Study docs only, never copy |
| libigl | MPL-2.0 [read 2 Nov, LICENSE.MPL2] | We write our own |
| three-mesh-bvh | MIT, Copyright 2018 Garrett Johnson [read 2 Nov, LICENSE] | Can ship with its notice |
| MakeHuman | Code AGPL; bundled assets (base mesh, proxies, MHCLO clothes, textures) CC0 1.0 [read 2 Nov, LICENSE.md] | Code study only; CC0 assets usable |
| MB-Lab (archived) | Python code GPL-3.0; data files AGPL-3.0; models made with it AGPL-3.0 by default [read 2 Nov, license.txt] | Study only; do not use its meshes |
| Godot depth-adjustment shader | CC0 [read 2 Nov] | May use |
| Blender Shrinkwrap, Surface Deform, Mesh Deform | GPL | Study only |
| Roblox, Marvelous Designer, Character Creator, Daz, Second Life, VRoid | Closed products | Learn from public docs |
| Roblox patents US11615601B2 (granted 28 Mar 2023) and US12374067B2 (granted 29 Jul 2025), both "Layered clothing that conforms to an underlying body and/or clothing layer": map a garment's inner cage to the body cage, and the next garment's inner cage to the first one's outer cage | Active, expected to run to 2041 [read 2 Nov, summary; claims text not read] | Do not build cage-to-cage layering like this. Legal check before shipping cages |
| Roblox patent US12190427B2, "Hidden surface removal for layered clothing for an avatar body" (granted 7 Jan 2025) | Active, expected to 2042 [read 2 Nov, abstract] | Legal check before shipping auto-hiding (build step 2) |
| Linden Research (Second Life) patent US11145138B2, "Virtual reality presentation of layers of clothing on avatars" (granted 12 Oct 2021): fit a garment by scaling, edge stretching and simulation, collapse it onto the body and paint it as a texture inner layer, then add a second fitted garment on top | Active, expected to 2037 [read 2 Nov] | Corrected 2 Nov: earlier listed as a Roblox patent on shrinking inner layers. No plan step uses texture-collapsed inner layers; legal check if one ever does |
| Mean value, harmonic and Green coordinates; dual quaternions; position-based dynamics; Ericson | Papers and book | Implement from the text |
