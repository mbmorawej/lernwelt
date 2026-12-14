# UHEE — Universal Hardware Engineering Engine

> مرجع وضعیت جاری و ادامهٔ پروژه [PROJECT-STATE.md](PROJECT-STATE.md) است. بخش‌های نسخه‌های قبلی تاریخچه‌اند.

Shared engine behind learner Hardware Campus and Engineering Studio, not standalone product. Catalog & passports → geometry → anchors → compatibility → rigid pose → collision & connector access → repair evidence → retest → approval gate → report. Unknown never approved. Real hardware electrical specifications independent of mesh. Versioned asset/source/license/hash/units and evidence; anchors positionMm/quaternion/type/gender/tolerance/allowed targets. glTF assumed metres, engineering mm, Y-up; actual physical scale must be evidenced.
Workflow left ten steps: Bauteilauswahl, Modellprüfung, Ankerpunkte, Kompatibilität, Positionierung, Mechanische Prüfung, Fehlerbehebung, Endprüfung, Freigabe, Prüfbericht. Single primary action, automatic sequence; user confirms repair. Viewer right, mobile responsive. Door/light/x-ray/collision/focus/camera views; pan drag, Shift move display part, Alt rotate, double click focus, reset. Canonical roots isolated; display clone transforms never used for collision; shared immutable geometry/material resources, private display materials only. Hide overlays when display moves. Snapshot checks before/after; lock on mismatch. 
## Files
Root engineering-workflow-v027-5-2.html current validated; engineering-studio-v027-4-1.html recommended entry. Old index uses engineering-studio-v027-4.html.
hardware/engine/: core-v027-4-1.js (passport/pair/build), geometry-v027-4-2.js (GLB/gzip/hash/static vertex bounds), anchors-v027-4-3.js (boundary circles), mounting-v027-4-4.js (components/hex standoffs/bores/rigid match), orientation-v027-4-5.js (planes/normal), placement-v027-4-6.js (orientation-constrained search), repair-v027-4-7.js (hash-gated case reflection and standoff shift), collision-audit-v027-5-1.js (BVH intersections/segments/port group rays/cover candidates), display-isolation-v027-5-2.js (clones/snapshot/GPU and rear summaries). Three.js r170 via esm.sh, GLTFLoader/OrbitControls, three-mesh-bvh 0.8.3.
hardware/connector-engine-v026-0.js existing connector types, voltage/current, occupation, anchors; position schema requires migration. hardware-preview-v025-6.js lazy previews/disposal. montage-projects-v026-3.html draft localStorage; hardware-lab-v027-3.html older educational lock/screw animations; workstation-v026-8.html rejected as authoritative geometry because shrink-to-fit. 
Catalog hardware/catalog/components-v027-4-1.json (prior v025-6 and v027-4), assets at repo root: board-atx atx-motherboard-optimized.glb CC0, case-open-atx open-mid-tower-pc-case.glb CC0 (InnerScene); CPU ryzen-7600x-fit.glb.gz, RAM ram-corsair-ddr5.glb.gz, GPU gpu-black.glb.gz, SSD ssd-wd-sn7100.glb.gz, cooler-wraith-stealth.glb.gz, cpu-cooler.glb, power_supply_-_basic.glb (CC-BY-4.0 per catalog; attribution/source in catalog, independent license audit pending). Other assets desktop-monitor-24-inch.glb, tower-workstation-pc.glb (closed case unsuitable). Preserve originals.

V027.5.3: calibration-v027-5-3.js: calibrateScale(report, references) with hash and 1–3 distinct axes, uniform mean factor and tolerance, no verification; geometryCandidates uses shape ratios, no semantic certification; inspectRearObstruction(T, assembly, validation) guarded rear -Z plane, separate steel/shield samples, temporary private material clones restored. Workflow engineering-workflow-v027-5-3.html stores calibration evidence in JSON and uses a separate display wrapper only. Original assembly and prior controls remain unchanged.

## V027.5.4-r1
precision-v027-5-4.js: hash/evidence-gated localized shield variant, independent clone with only new geometry privately owned, unchanged board pose; separate rear sample groups; append-only session calibration events; GPU AABB feature candidates. No approval. New workflow engineering-workflow-v027-5-4.html. Original source resources immutable.

## V027.5.5-r1
multilayer-v027-5-5.js extends precision module with verified-topology guard, two privately owned geometries, back-face triangulation and hole walls, depth-sorted sample rays, per-mesh connected triangle groups and GPU longest-axis vertex profiles. No source mutation, no certification; workflow engineering-workflow-v027-5-5.html.

V027.5.5 actual report: 45/45 tests, 30→0 blocked audio depth samples, unchanged 13 BVH pairs, 9-point pose retained, GPU unverified. Next priority per user: one-click automatic diagnostic workflow, minimal default UI, full technical results in expert mode and JSON; see HANDOVER-LATEST. Await code approval.

## V027.5.6-r1
smart-workflow-v027-5-6.js orchestration API: analyze → conditionally repair → conditionally shield → finalize, event log, partial outcomes, approval false; delegates to established engine modules. Page simple/expert UI share state and complete report, no separate engineering model or hidden data loss. 3D manipulations still isolated. Only exact-model diagnostic variants auto-tested, never automatic manufacturing approval.

V027.5.6 actual browser: simple/automatic completed in 12.680s, 55/55 tests, final isolation PASS, nine mounting points retained, 30→0 audio depth blocked, 13 BVH pairs remain, other three port groups 64/64 shield blocked, GPU unverified. Next proposed V027.5.7: individual port geometry and residual intersection diagnostics; retain one-click UI. Await approval; docs-only checkpoint.

## V027.5.7-r1
Universal core and component v2 contract: hardware/engine/universal-core-v027-5-7.js and hardware/catalog/COMPONENT-CONTRACT-V2.md. Open category/standard identifiers, provenance separated from physical verification, runtime migration from old catalog, additive v2 snapshot. Generic diagnostic provider registry; initial pair screening is still explicit category rules. Legacy hash-bound adapters are not universal repairs. Full database and declarative registry are future stages.

V027.5.7 actual browser checkpoint 2026-12-12: 70/70, 7.911s, 9 catalog profiles/3 scans/36 unknown pair screens (29 no specific rule,7 missing facts), 0 verified anchors, new local import not tested. Previous 9/9 mounting and 30→0 sampled audio clearance retained,13 intersection pairs remain, GPU unverified. Next .5.8 declarative standard registry and provenance, await approval. See HANDOVER-LATEST.

V027.5.8-r1 implemented: 20 declarative rules, 11 linked public references, 95/95 JS tests, 36 current catalog pairs (31 unknown, 5 not-applicable). Provenance gate not independent source authentication; full norms, same-slot binding, configuration clearance, counts/current/pinout, generic anchors/repair and database still open. Simple UI preserved. Actual browser report pending; see HANDOVER-LATEST.

V027.5.8 actual browser verified 2026-12-12: 95/95, 14.083s, registry valid 20 rules/11 sources, 36 pairs (15 screened all missing facts,16 no-rule,5 no direct relation), 31 unknown/5 not-applicable. 42 total candidate anchors, zero verified, local import not tested. Nine mounting points and 30/30 sampled audio paths retained,13 BVH pairs remain. Next V027.5.9 generic anchor/interface evidence; correct CPU memory rule scope text (actual member list logic correct). Await code approval; docs-only. See HANDOVER-LATEST.

V027.5.9-r1: generic static planar circular/rectangular contour and coaxial-pair evidence, separate name hints, no verified anchors; 114/114 tests, actual monitor Screen submesh six planar rectangles (not full GLB test), report wiring fixture passed. Full browser regression pending. Limits: no cross-mesh merging, physical scale, mating semantics, general assembly/repair or approval. Existing diagnostics and simple UI retained. Next proposed V027.6.0 generic rigid assembly solver; see HANDOVER-LATEST.

V027.5.9 actual browser 2026-12-12: 114/114,23.448s, 500 retained features each on board/case/GPU, all partial; 26/84,5/54,2/14 meshes entered respectively, last each partial, 58/49/12 skipped. Feature budget starves later meshes. Zero verified anchors. Prior diagnostics preserved (9/9 mount,30→0 sampled audio,13 BVH pairs). Proposed V027.5.9.1 coverage fix before V027.6.0 assembly, separate analysis/retention budgets and explicit coverage. Await approval; docs-only. See HANDOVER-LATEST.

V027.5.9.1: separate analysis/retention budgets, all eligible mesh traversal, grouped fair representatives, explicit triangle coverage, 135/135 tests. Fan ray diagnostics and isolated Lüfter-Sicht plus evidence-gated local backface correction; no physical vent modification. CPU cooler not separately mounted. Actual coverage and physical visibility pending browser report. See HANDOVER-LATEST.

V027.5.9.1 actual browser:135/135,20.359s,152/152 meshes and151849 triangles accounted,14155 detected/1500 retained,0 skipped,0 verified anchors. Fan exterior99/99 uncertain blocker hits,0 culling-only, front bezel mesh-7/rear steel mesh-42; material alpha unresolved, no physical fix proven. Isolation PASS incl2 clone material changes and7 pan checks. CPU cooler not scanned. Suggested next .5.9.2 material/vent diagnosis before .6.0, await approval. See HANDOVER-LATEST.

V027.5.9.1 full actual report:135/135 tests,20.359s,152/152 meshes and151849 accounted triangles,14155 detections/1500 retained, zero verified anchors. Fan outside99/99 uncertain material/texture blockers, zero culling-only; normal view unresolved, CPU cooler not tested. Generic name-independent visibility engine next before assembly; no code approval yet. See HANDOVER-LATEST.

V027.5.9.2-r1: name-independent visibility target/occluder ray sampling, geometry vs material/alpha evidence, bounded coverage and selected-target inspection on private display materials. 153/153 tests, extracted monitor Screen and tower side patches tested with substitute materials, not full GLB/browser. Old named fan display removed from active path; legacy repair retained as regression. Original source and production unchanged. Actual fan normal view unresolved until browser report. See HANDOVER-LATEST.


## V027.5.9.3-r1 · 2026-12-12
[Engineering Studio](https://mbmorawej.github.io/lernwelt/engineering-workflow-v027-5-9-3.html) · Authorized visibility refinement. Restore point c462cc25d2f3f05da096dded0c0910a7a3fc75d9. Prior version archived. Original GLBs, production index and registry unchanged.
World vertex covariance with Jacobi rotation selects a thin axis when minimum/second variance <0.20 and rank permits. Otherwise use the area normal. Both directions sampled, no inferred front. Reports include faceAxis, varianceRatio, axisMethod, opaque bypass and alpha request counters. Default grid 3×3 per side, explicit selected scan 9×9. Mesh names are labels only. No repair or approval based on occlusion.


## V027.6.0-r2 · 2026-12-12
Generic solver pairs coaxial circular rims, checks nine short geometric segments per bore, excludes blocked pairs and matches polygon seats via proper rigid frames independent of labels. It evaluates both axis signs, keeps four ranked poses and flags ties. Assembly evidence is universal.assemblyEngine. Per-model boreProbes in parts. Separate pose audits classify intersection samples relative to matched points within 4 model mm. Proximity never grants contact permission. Visibility sides include nearestExternal by mesh ID and sampled distance range in model mm. Prior specialized ATX placement and repair paths remain separate. Unknown pairs may return insufficient. No arbitrary connector support, physical scale verification, solid containment or insertion guarantee.


## V027.6.1-r1 · 2026-12-13
Contact evidence in universal.assemblyEngine.contact. Geometric heuristic uses paired rim depth, projected mesh-center votes (75%, at least three votes), support body bounds ending within 0.08 model mm of the seat plane, and full matching. No dependency on labels for this ranking. Existing ATX diagnostic and rear sample generators remain specialized. Preferred index zero-based, UI one-based. Restricted to retained candidates. Surface audit counts bilateral transverse triangle crossings above 0.01 model mm. A plane-local near-anchor pair can be a contact candidate even if truncated, always marked incomplete. No solid or mechanical certification. Rear results compare matching ray origins across face and depth tests.


## V027.6.2-r1 · 2026-12-13
collisionAudits.*.hits[].overlap and shieldEvidence.collisionAfter.hits[].overlap report oriented welded edge checks, 27 axial ray samples per eligible pair, longest common chord with world segment, and separationDepthMm only for verified axis-aligned box pairs. Surface-intersection prefilter excludes isolated containment. No general solid penetration measure. Contact BVH cap 20000, other pairs 1024, limited stored segments. ATX adapter shieldEvidence.clearance before/after compares assumed Ø3.5, 6, 8, 10 mm rear profiles (73 rays each, ±2 model mm). Panel and shield spans use two distinct ray hits and may include air. Expert Kollisionen uses red for crossings or overlap, amber for support candidates, purple for remaining evidence, cyan for sampled chord.


## V027.6.3-r1 · 2026-12-14
collisionAudits.*.topology and shieldEvidence.collisionAfter.topology. Exact world-coordinate shared edges within each side, adjacency parity, signed volume orientation, boundary and non-manifold counts. Closed orientable components rebuilt as temporary geometry for bounded BVH resampling. No gap filling, permanent edits or self-intersection proof. Results index original surface pairs. A shell chord may occur away from the contact. No general separation depth. shieldEvidence.openingStudy models virtual steel exclusions of radius 4.1 model mm around ports blocked by the case at 8 mm. Shield retained and tested separately. ATX-specific adapter only.


## V027.6.4-r1 · 2026-12-14
components-v027-6-4.js inventories static meshes. componentSurvey uses six orthographic depth buffers and up to three broad thin candidates per view. componentLab logs independent display and mounted states, local roles and before/after selected versus remaining surface contacts. No original mutation or training credit.


## V027.6.5-r1 · 2026-12-14
Display clone mesh selection via raycaster and shared dropdown. Inline state scoped to current view, cleared on view change. inlineInspection contains events and current rows. Original visibility samples and assembly audit remain separate.


## V027.6.6-r1 · 2026-12-14
hardware/engine/evidence-v027-6-6.js uses transformed bore endpoints and standoff tips with pose correspondences, planar bounds and zero-extent shell evidence. Positive chord takes priority, then proper crossing. contactEvidence keyed by pose. Mount tolerances in report scope, no names required for classification.


## V027.6.7-r1 · 2026-12-14
Simple mode uses the active inventory, current mesh state and pose evidence. Drawer, context actions and five bottom controls use shared operations. Camera frame uses bounding box projections and viewport aspect. Expert tools remain. قابلیت‌های جدید باید بین انواع دستگاه‌ها مشترک باشند. رفتار را با قابلیت‌ها، هندسه، ابعاد، ساختار و داده‌های معتبر تعیین کنید. وابستگی به نام دستگاه، نام فایل، شمارهٔ مش یا یک مدل خاص مجاز نیست. ابهام را «نیازمند بررسی» نشان دهید. کنترل دستی ویژگی‌های نامشخص باید از تشخیص خودکار تفکیک شود. مدل‌های اصلی، نسخه‌های پیشین و دسترسی به ابزار تخصصی حفظ شوند. در آزمون از مدل‌های متفاوت استفاده کنید. قواعد اختصاصی قدیمی به قابلیت‌های تازه تعمیم داده نشوند.


## V027.6.8-r1 · 2026-12-14
The active WebGL workshop uses one ray hit for pointer selection and manipulation. A camera-facing drag plane passes through the picked point. World deltas are converted to parent-local coordinates. Only display clones move. View-specific local transforms are kept by mesh path for this analysis, cleared on model reset or new analysis. Moving disables original contact overlays. The fallback stays separate.


## V027.6.9-r1 · 2026-12-14

Active readers use hardware/catalog/catalog.js with components-v027-4-1.json. Keep legacy IDs and historical snapshots. hardware/engine/component-session.js shares per-pose state across the workshop and six-view dialog, delegating operations to components-v027-6-4.js. Visual offsets do not change source geometry.


## V027.6.11-r1 · 2026-12-14

The shared loader merges the nine original profiles with hardware/catalog/examples.json. Gzip assets retain original GLB bytes. Personal imports validate standalone GLB v2 then call the same startSmart/run/scan/inspectComponentContract as manual component analysis. Existing topology computes connected shells. They are not automatically equivalent to physical parts. Authenticated non-anonymous Campus accounts may manage their own local models. Supabase verifies the user. IndexedDB keys are [owner, SHA256]. A repeat import replaces that account’s analysis. Local reports are separate from public catalog entries.


## V027.6.12-r1 · 2026-12-14

Single scan uses existing topology(build=true) once and disposes temporary shell geometry. group-proposals.js compares world bounding boxes along their shortest axes, footprint containment and relative gaps. Multiple hosts are flagged. Region numbers in UI are one-based; JSON indices are zero-based.
