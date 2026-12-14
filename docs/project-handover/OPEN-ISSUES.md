# Open issues

> مرجع وضعیت جاری و ادامهٔ پروژه [PROJECT-STATE.md](PROJECT-STATE.md) است. بخش‌های نسخه‌های قبلی تاریخچه‌اند.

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

V027.5.9-r1: generic static planar circular/rectangular contour and coaxial-pair evidence, separate name hints, no verified anchors; 114/114 tests, actual monitor Screen submesh six planar rectangles (not full GLB test), report wiring fixture passed. Full browser regression pending. Limits: no cross-mesh merging, physical scale, mating semantics, general assembly/repair or approval. Existing diagnostics and simple UI retained. Next proposed V027.6.0 generic rigid assembly solver; see HANDOVER-LATEST.

V027.5.9 actual browser 2026-12-12: 114/114,23.448s, 500 retained features each on board/case/GPU, all partial; 26/84,5/54,2/14 meshes entered respectively, last each partial, 58/49/12 skipped. Feature budget starves later meshes. Zero verified anchors. Prior diagnostics preserved (9/9 mount,30→0 sampled audio,13 BVH pairs). Proposed V027.5.9.1 coverage fix before V027.6.0 assembly, separate analysis/retention budgets and explicit coverage. Await approval; docs-only. See HANDOVER-LATEST.

## User visual defect report — 2026-12-12, V027.5.9
User reports CPU cooling fan and case airflow fans are not visible from the back until Röntgen enabled. Current page applyDisplay() only clones selected case materials (steel chassis, motherboard tray, PSU shroud, front bezel), opacity .19/depthWrite=false in xray; it does not explicitly change fan materials. Actual uploaded report case meshes confirm 3 front and 1 rear fan, independent blades/frame/hub/RGB, in original and repaired case. Front fan blade z spans ~205.9–225.2mm behind bezel z228–235mm; rear fan blade z -229.6 to -210.3mm behind rear steel z~-235mm. AABB evidence suggests possible occlusion by solid/incorrectly closed grille/chassis surfaces, not definitive; exact ray/triangle and materials/face-normal checks needed. CPU cooler is not separately mounted/scanned in this report (selected board/case only, GPU evidence separate), so CPU fan issue cannot be confirmed from this report. Could refer to another existing view/model. Do not blanket-enable DoubleSide, transparency or remove physical panels. Proposed V027.5.9.1 add visual diagnostic: inspect actual vent openings, material alpha/culling, normals, ray occlusion and model visibility from appropriate outside/inside angles, preserve real fan housing and blades; if source vent geometry incorrect, create independently justified diagnostic variant, keep originals and engineering coordinates immutable, no fake physical clearance. Include both normal and Röntgen regression and preserve simple UI. This is a reported defect, not yet fixed; no code edits without explicit approval.
V027.5.9.1: separate analysis/retention budgets, all eligible mesh traversal, grouped fair representatives, explicit triangle coverage, 135/135 tests. Fan ray diagnostics and isolated Lüfter-Sicht plus evidence-gated local backface correction; no physical vent modification. CPU cooler not separately mounted. Actual coverage and physical visibility pending browser report. See HANDOVER-LATEST.

V027.5.9.1 actual browser:135/135,20.359s,152/152 meshes and151849 triangles accounted,14155 detected/1500 retained,0 skipped,0 verified anchors. Fan exterior99/99 uncertain blocker hits,0 culling-only, front bezel mesh-7/rear steel mesh-42; material alpha unresolved, no physical fix proven. Isolation PASS incl2 clone material changes and7 pan checks. CPU cooler not scanned. Suggested next .5.9.2 material/vent diagnosis before .6.0, await approval. See HANDOVER-LATEST.

V027.5.9.1 full actual report:135/135 tests,20.359s,152/152 meshes and151849 accounted triangles,14155 detections/1500 retained, zero verified anchors. Fan outside99/99 uncertain material/texture blockers, zero culling-only; normal view unresolved, CPU cooler not tested. Generic name-independent visibility engine next before assembly; no code approval yet. See HANDOVER-LATEST.

V027.5.9.2-r1: name-independent visibility target/occluder ray sampling, geometry vs material/alpha evidence, bounded coverage and selected-target inspection on private display materials. 153/153 tests, extracted monitor Screen and tower side patches tested with substitute materials, not full GLB/browser. Old named fan display removed from active path; legacy repair retained as regression. Original source and production unchanged. Actual fan normal view unresolved until browser report. See HANDOVER-LATEST.


## V027.5.9.3-r1 · 2026-12-12
[Engineering Studio](https://mbmorawej.github.io/lernwelt/engineering-workflow-v027-5-9-3.html) · Authorized visibility refinement. Restore point c462cc25d2f3f05da096dded0c0910a7a3fc75d9. Prior version archived. Original GLBs, production index and registry unchanged.
Next request UHEE-027.5.9.3-Pruefbericht.json after Automatische Prüfung starten and Prüfbericht exportieren. Review coverage, blockers and material evidence before Generic Assembly Engine V027.6.0. Physical scale, anchors and 13 previous collision pairs unresolved. No assembly approval. No additional source changes without user authorization.


## V027.6.0-r2 · 2026-12-12
Keep the two nine-point hypotheses separate until mounting side, external I/O and alignment evidence distinguish them. Check nearestExternal against front bezel and rear steel. Local openings are sampled only. Request UHEE-027.6.0-Pruefbericht.json from Automatische Prüfung starten → Prüfbericht exportieren. No physical approval or further source edits without explicit authorization.


## V027.6.1-r1 · 2026-12-13
Side inference depends on mesh partitioning. Surface intersections and open port rays cannot establish physical fit. Check UHEE-027.6.1-Pruefbericht.json after Automatische Prüfung starten → Prüfbericht exportieren. Review properCrossings and incomplete pairs, plug clearance and mounting side. Retain all original assets. No automatic repair or mounting permission. Further source edits need explicit user authorization.


## V027.6.2-r1 · 2026-12-13
Review UHEE-027.6.2-Pruefbericht.json after Automatische Prüfung starten → Prüfbericht exportieren. Check open mesh topology, per-port byCase/byShield, truncation and contacts. Avoid assuming dimensions of actual plugs, watertight solids, confirmed fit or automatic repair. Further source changes need user authorization.


## V027.6.3-r1 · 2026-12-14
One nonmanifold case edge remains. Correlate duplicate shell-pair samples before reporting independent overlaps. Next review UHEE-027.6.3-Pruefbericht.json from Automatische Prüfung starten → Prüfbericht exportieren. Check boundary evidence and individual shell pairs before any geometry fixes. No approval for physical assembly. No further source changes without explicit approval.


## V027.6.4-r1 · 2026-12-14
Flatness cannot establish removability. Roles default to unknown. Browser-local definitions are unauthenticated. Skipped geometry and static endpoint tests limit coverage. No motion sweep, electrical validation or assembly clearance. Prior shield boundaries and five shell pairs remain unresolved.


## V027.6.5-r1 · 2026-12-14
Static meshes only. Local removable designation is a manual simulation, no authenticated approval. No swept motion or electrical verification. Existing repair 11 steel and 2 standoff surface hits remain. No front grille hit. Default shield WebGL scene not interactively retested on Pages.


## V027.6.6-r1 · 2026-12-14
Contact is a geometric hypothesis. No verification of threads, installed screws, clearance or physical scale. Samples are not correction distances. No general approval. Open shield boundaries remain.


## V027.6.7-r1 · 2026-12-14
Existing assembly solver still targets supported configurations. Single-device inspection accepts supported static GLBs. Imported labels may remain in original languages. Manual removal is a simulation. No mechanical approval or cuts.


## V027.6.8-r1 · 2026-12-14
No full mounting validation, cross-session pose storage or new catalog migration. A mesh with independent mesh descendants is not directly draggable to avoid moving children. No new behavior in the six-view software renderer. Existing education and authentication flows were preserved but not exhaustively replayed.


## V027.6.9-r1 · 2026-12-14

Shared visibility and selection are session-only. No automatic migration of private storage. Real hardware fit, physical touch devices and production thumbnails still need verification.


## V027.6.11-r1 · 2026-12-14

Device-local only, no server backup. Separate browser profiles are needed on shared devices. No real-session test. Expired sessions require Campus sign-in. Exact mechanical/electrical compatibility, automatic semantic grouping, matching and insertion order remain unverified. Pair checks still need two chosen parts.


## V027.6.12-r1 · 2026-12-14

Candidates depend on orientation and axis alignment. No group edits, semantic classification, mechanical fit or approval. Incomplete topology, degenerates, open regions and >512 closed shells stop suggestions.
