# Open issues
1. GPU raw model has 27.527 m length, generic names Object_9..22. Uniform scale hypothesis .01 gives 31.00669 ×132.15558 ×275.27237 mm; plausible only, not verified. Do not certify or apply silently. Need reference evidence for actual product/units and edge connector/bracket geometry; no insertion pose yet.
2. Rear I/O repaired case still 7 audio/steel mesh pairs, 4 shield/steel, 2 potential standoff contacts. Audio intersection Y 308.94994..311.00090 mm, blocked sample Y310.04366. 8/64 audio group blocked. Shield_2 is entire flat 158.75×44.45 mm face of two triangles; may be opaque placeholder; examine actual triangles/rays before changing. Need separate repair variant + regression, not arbitrary panel cut or move board.
3. PCIe 7 covers, four center differences -3.3024mm; not proof bracket offset error. Need mating geometry, removable covers, insertion path. 
4. Mechanical approval false; no full solid containment, insertion path, cable-plug clearance, actual technical compatibility or manufacturer certification. Mesh intersections not all physical collisions.
5. Viewer controls tested alternative (19 movements), automatic repair isolation pass, no full repair interaction regression. Mobile pinch/rotate and runtime all controls not exhaustively tested.
6. Main index still points old Studio; preserve until explicit production integration; admin access control and full project persistence absent. 
7. Real VM/Windows/Hyper-V infrastructure not implemented. 

## V027.5.3 status
Reference-based preview exists; .01 still unverified. Separate per-audio-mesh shield/steel samples implemented, actual model output reviewed below. No automatic model repair yet. Source short link https://skfb.ly/pKosX could not be resolved during research; same-name Sketchfab listing is insufficient to identify exact asset or dimensions. PCI-SIG CEM is a standards reference, not a product-specific measurement. Next obtain evidence/actual geometry and only then create repair variant. Browser report received; full mechanical regression still incomplete.

## V027.5.3 browser checkpoint — 2026-12-11
User checklist 6/6 completed; actual UHEE-027.5.3-Pruefbericht.json reviewed. 30/30 engine self-tests, 5/5 interaction snapshots unchanged (3 alternative pan, 1 repair rotate, 1 repair pan), automatic isolation PASS, fault false, final displayedPose repair. Repaired mounting 9/9, orientation/contact PASS, rear gap 0, estimated underside clearance 5.7399948 mm. 13 surface intersection pairs persist (7 audio/steel, 4 shield/steel, 2 standoff-contact candidates); broader port group steel sampling Audio 8/64 blocked, rear shield-region steel grid 0/160. New five-point-per-audio-mesh test: alternative 15/30 steel blocked, 0/30 shield; repair 0/30 steel, 30/30 shield, all 30 hits Rear_IO_shield_2. Six mesh IDs Audio_jacks_2,4,5,6,7,8; Shield_2 is 158.75×44.45 mm planar two-triangle face. This is strong evidence for an obstructing shield placeholder, not a proof of complete plug access or absence of chassis-edge interference. GPU raw 3100.669×13215.558×27527.237 mm, 14 anonymous meshes; shape candidates at transverse ends Object_15,16,18 (not semantic identification). .01 would give 31.00669×132.15558×275.27237 mm; user reports preview and discard completed but JSON calibration.variants={} and calibration.history=[]; cannot verify factor from saved evidence. Investigate stale cached page vs event/history persistence before relying on it; preserve audit records through discard and add integration regression. No exact GPU product reference, no verified scale, no mating pose. approval=false.
Next proposed V027.5.4: (1) reproduce/fix calibration history retention with release identity, (2) hash-gated separate diagnostic variant for Shield_2 with actual measured port aperture geometry, not an arbitrary cut/remove-all or chassis movement; compare before/after rays, BVH, mounting 9/9 and isolation, (3) GPU mesh/feature measurement and credible reference or replacement model before calibrated placement. No code change authorized by test submission alone; await explicit go-ahead. Raw user report stays outside public repo.

## Current open after V027.5.4
Separate Shield_2 diagnostic apertures implemented; actual GLB regression pending, other ports and chassis edge collisions not resolved. GPU scale/product and bracket mating data remain unknown. Calibration journal now versioned and visible; actual persistence after discard pending. No approval.

## Current open after actual V027.5.4-r1 report
Calibration history confirmed fixed (evaluate/discard retained in export). Audio front-face apertures are confirmed by the nearest blocker shifting from Shield_2 to Shield_1, 0.4mm behind; all 30 remain blocked. 13/13 intersections unchanged; other groups each 64/64 shield blocked. Next inspect Shield_1 topology and paired face apertures with thickness-wall preservation, then individual port geometry. GPU remains unverified. No approval.

## Current open after implementation V027.5.5
Double-layer audio shield diagnostic implemented; actual topology guard and actual GLB rays/BVH pending. Other connector group samples remain unresolved until individual candidate geometry validated. GPU profile evidence only; scale/product unknown. No approval.

V027.5.5 actual report: 45/45 tests, 30→0 blocked audio depth samples, unchanged 13 BVH pairs, 9-point pose retained, GPU unverified. Next priority per user: one-click automatic diagnostic workflow, minimal default UI, full technical results in expert mode and JSON; see HANDOVER-LATEST. Await code approval.

## Current open after implementation V027.5.6
One-click real browser regression pending. Prior 13 BVH pairs, other port openings, GPU identity/scale/anchors remain unresolved; no mechanical approval. UI changes do not resolve these geometry issues. Export partial report on errors.

V027.5.6 actual browser: simple/automatic completed in 12.680s, 55/55 tests, final isolation PASS, nine mounting points retained, 30→0 audio depth blocked, 13 BVH pairs remain, other three port groups 64/64 shield blocked, GPU unverified. Next proposed V027.5.7: individual port geometry and residual intersection diagnostics; retain one-click UI. Await approval; docs-only checkpoint.

## Current open after V027.5.7
General repair and assembly are NOT implemented; only legacy hash-specific diagnostics. Standard registry, source verification, generic anchors, electrical/system constraints, durable database, multiple real new GLB trials remain. Other I/O openings, 13 BVH pairs and GPU verification remain deferred fixtures. Browser report pending. No approval.

V027.5.7 actual browser checkpoint 2026-12-12: 70/70, 7.911s, 9 catalog profiles/3 scans/36 unknown pair screens (29 no specific rule,7 missing facts), 0 verified anchors, new local import not tested. Previous 9/9 mounting and 30→0 sampled audio clearance retained,13 intersection pairs remain, GPU unverified. Next .5.8 declarative standard registry and provenance, await approval. See HANDOVER-LATEST.

V027.5.8-r1 implemented: 20 declarative rules, 11 linked public references, 95/95 JS tests, 36 current catalog pairs (31 unknown, 5 not-applicable). Provenance gate not independent source authentication; full norms, same-slot binding, configuration clearance, counts/current/pinout, generic anchors/repair and database still open. Simple UI preserved. Actual browser report pending; see HANDOVER-LATEST.

V027.5.8 actual browser verified 2026-12-12: 95/95, 14.083s, registry valid 20 rules/11 sources, 36 pairs (15 screened all missing facts,16 no-rule,5 no direct relation), 31 unknown/5 not-applicable. 42 total candidate anchors, zero verified, local import not tested. Nine mounting points and 30/30 sampled audio paths retained,13 BVH pairs remain. Next V027.5.9 generic anchor/interface evidence; correct CPU memory rule scope text (actual member list logic correct). Await code approval; docs-only. See HANDOVER-LATEST.
