# UHEE component contract v2 (027.5.7)

Category and interface standardId are extensible identifiers, not a closed enum. Existing catalog remains unchanged. components-v027-5-7.json is an additive migration snapshot, not yet the authoritative runtime source. Runtime creates v2 passports from the legacy catalog and new scans. The validation implementation is hardware/engine/universal-core-v027-5-7.js.

| Field | Meaning |
|---|---|
| schemaVersion, id, category, name | Stable profile identity; imported model ID derives from SHA-256 if available; declared category does not identify product |
| identity | Manufacturer, exact model, revision, quality; unknown by default |
| asset | Source path/name, decompressed GLB SHA-256, license/source/creator, originalPreserved |
| facts | Extensible map: value, quality (unknown/declared/measured/verified), source, scope |
| geometry | mm, coordinate frame, scale factor and quality/reference; measured mesh bounds do not establish physical size |
| interfaces | Extensible standardId, unique id, role (plug/socket/mount/surface/wireless/logical), quality, source; empty until established |
| anchorCandidates | Geometry-only findings; no verified mating direction |
| verifiedAnchors | Unique id, type, positionMm, normalized quaternion, quality, source; not populated automatically |
| evidence, variants | Evidence chain and independent variants; no original mutation |
| approval | unverified, all approval flags false in this release |

Provider API: register({id,kind,scope,supports(context),evaluate(context)}), evaluate(kind,context) returns explicit candidate/pass/fail/unknown/not-applicable states and approval=false. A missing provider means unknown, not compatibility. Existing model-specific case/shield procedures are legacy diagnostic adapters, still hash-gated; they do not become general repair algorithms by adopting v2. Next versions move compatibility rules into a source/version-bound standard registry, add mating and collision providers, then guarded repairs and durable database. Current comparisons are metadata screening only. No automatic manufacturer verification or approval.
