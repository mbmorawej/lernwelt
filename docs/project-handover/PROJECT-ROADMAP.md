# Project roadmap

> مرجع وضعیت جاری و ادامهٔ پروژه [PROJECT-STATE.md](PROJECT-STATE.md) است. بخش‌های نسخه‌های قبلی تاریخچه‌اند.

- LF1 preserve real Cisco switch ports, monitor and tablet/stele, off/on audio, lesson navigation Fachrichtung → Kurs/AP1/AP2 → Lernfeld, Glass Dock, sources, Text lesen/Markieren/Notiz, XP/Level/Regeln, progress and responsive iPhone/Safari, modern animated landing. Previous features not all regression-tested.
- LF2 Hardware Campus: shared component library, PC-Konfigurator, Meine Projekte, Montage-Labor; real case/board/CPU/RAM/GPU/SSD/cooler/PSU with actual sizes, mounting, locks, screws, cables, rear ports, ventilation. Do not lose earlier lab or use artificial shrink-to-fit.
- V027.5.3 implemented: uniform scale reference variants, anonymous mesh shape candidates, separate rear obstruction samples; user browser report reviewed; 30/30 engine tests, 5/5 interaction checks. Digital passport evidence persisted in report, catalog migration still pending. Then validate GPU bracket/edge connector, correct actual aperture if justified with separate variant and repeat all affected tests. 
- Subsequent: verified anchors, standards registry, complete insertion path and solid interference, connector clearance, installation mechanics, cable routing/airflow, system diagnostics, persist project assembly state, integrate Studio and learner campus. Admin-only Studio needs real auth, not hidden link.
- Later POST/BIOS and monitor startup based on valid assembly, real Windows 11 / Windows Server lab and Hyper-V if infrastructure, licensing and nested virtualization allow. No real VM exists now.
- Release discipline: user approval, baseline commit, additive version, preserve prior files, tests, direct link, Pages status, Handover/Changelog/Issues/Tests updated. No repeated tests of unaffected features unless regression required.

- Proposed V027.5.4: calibration audit retention/release identity regression; evidence-bound rear shield aperture diagnostic variant and comparison; GPU feature/scale verification or replacement. Do not shift motherboard or cut chassis based on limited samples. Await explicit approval.

- V027.5.4-r1 implemented; next browser test and evidence review. Further geometry repairs require exact geometry and approval. GPU product reference/replacement and validated mating anchors remain before installation.

- V027.5.4-r1 browser report reviewed. Proposed V027.5.5 paired shield-face aperture geometry and depth-ordered obstruction diagnostics, then per-port shapes, GPU verified reference or replacement. Await explicit approval.

- V027.5.5-r1 implemented; validate actual two-face topology and ray results in browser, then review residual collisions and individually identified rear ports. GPU reference/replacement before placement. Await user approval for next code release.

V027.5.5 actual report: 45/45 tests, 30→0 blocked audio depth samples, unchanged 13 BVH pairs, 9-point pose retained, GPU unverified. Next priority per user: one-click automatic diagnostic workflow, minimal default UI, full technical results in expert mode and JSON; see HANDOVER-LATEST. Await code approval.

- V027.5.6 implemented as user-priority usability release. Next: one-click browser report review, then resume residual collision/individual rear I/O and GPU evidence; no more routine multi-step user checklists.

V027.5.6 actual browser: simple/automatic completed in 12.680s, 55/55 tests, final isolation PASS, nine mounting points retained, 30→0 audio depth blocked, 13 BVH pairs remain, other three port groups 64/64 shield blocked, GPU unverified. Next proposed V027.5.7: individual port geometry and residual intersection diagnostics; retain one-click UI. Await approval; docs-only checkpoint.

## Revised user-approved universal-engine priority
V027.5.7 foundation implemented; V027.5.8 standard registry and declarative compatibility, V027.5.9 generic anchors, V027.6.0 assembly, V027.6.1 collisions, V027.6.2 guarded repair, V027.6.3 persistent Hardware-Pass database, V027.6.4 diverse real-model regression, V028 teaching integration. Earlier rear-I/O-specific V027.5.7 proposal superseded, problems retained as regression fixtures. Keep Start/Export simple UI.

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
Check UHEE-027.6.1-Pruefbericht.json after Automatische Prüfung starten → Prüfbericht exportieren. Review properCrossings and incomplete pairs, plug clearance and mounting side. Retain all original assets. No automatic repair or mounting permission. Further source edits need explicit user authorization.


## V027.6.2-r1 · 2026-12-13
Review UHEE-027.6.2-Pruefbericht.json after Automatische Prüfung starten → Prüfbericht exportieren. Check open mesh topology, per-port byCase/byShield, truncation and contacts. Avoid assuming dimensions of actual plugs, watertight solids, confirmed fit or automatic repair. Further source changes need user authorization.


## V027.6.3-r1 · 2026-12-14
Next review UHEE-027.6.3-Pruefbericht.json from Automatische Prüfung starten → Prüfbericht exportieren. Check boundary evidence and individual shell pairs before any geometry fixes. No approval for physical assembly. No further source changes without explicit approval.


## V027.6.4-r1 · 2026-12-14
Review UHEE-027.6.4-Pruefbericht.json after Automatische Prüfung starten → Bauteile & Abdeckungen → Zurück → Prüfbericht exportieren. Require explicit approval before further source edits.


## V027.6.5-r1 · 2026-12-14
Next review UHEE-027.6.5-Pruefbericht.json after direct clicks, hiding and restoring parts. No further source edits without explicit approval.


## V027.6.6-r1 · 2026-12-14
Next review UHEE-027.6.6-Pruefbericht.json after Automatische Prüfung starten → Reparaturvariante – Diagnose → Kollisionen → pair → Prüfbericht exportieren. No further source edits without explicit approval.


## V027.6.7-r1 · 2026-12-14
Review V027.6.7 UI feedback and optional UHEE-027.6.7-Pruefbericht.json. No further source edits without explicit approval.


## V027.6.8-r1 · 2026-12-14
Stabilization and direct movement completed. Next: user acceptance per PROJECT-STATE. Preserve educational projects. Stage 3 awaits explicit confirmation.


## V027.6.9-r1 · 2026-12-14

Phase 3 implemented for active catalog consumers and workshop views. Next: user acceptance on two distinct devices. Keep training and engineering workflows distinct.


## V027.6.11-r1 · 2026-12-14

Completed local personal imports and three public examples. Next verify real account acceptance and assess existing topology shells for generic grouping before adding logic. Retain all legacy workflows.


## V027.6.12-r1 · 2026-12-14

Geometric review available; validate suggested groups before building manual acceptance or coupled motion.
