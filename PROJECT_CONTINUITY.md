# LernWelt 2.0

V001: standalone HTML/CSS/JS interactive homepage prototype. German UI, responsive layout, theme persistence, category filtering, animated isometric SVG. No backend, real courses, AI, or true 3D yet. GitHub Pages activation pending verification. Keep main stable after approval; use preview branches for future changes. Free-first infrastructure; no paid subscriptions without approval. Future languages DE/EN/FA/AR; private annotations; reviewed public content. Next: course catalog V002. React/Vite migration planned when complexity warrants it. Never commit secrets.


## V005 LF1 — 2026-12-04
- New independent preview: `preview-v005-lf1.html` (12 introductory lessons across five chapters; practice, one quiz per lesson, flashcards, local notes and progress). Earlier previews and index remain unchanged.
- Main reference: Westermann IT-Berufe Grundstufe LF1–5, 2nd ed. 2025, ISBN 978-3-14-220001-9, pp. 9–116. Workbook 2020, ISBN 978-3-14-220008-8, pp. 10–88, supplementary orientation only. Selected pages inspected; detailed full chapter review and comprehensive assessment pending.
- Legal checks: BBiG §11 (Textform), FIAusbV §24, BetrVG §§60–61. Do not copy or publish proprietary PDFs, illustrations, exercises or answer keys. Original materials only. Verify specific third-party licenses before reuse; CC BY 4.0 requires attribution, license link and indication of changes; third-party exclusions must be checked.
- Public Pages deployment not verified. Do not claim browser tests or live availability until checked. Next: review user feedback, expand LF1 in depth and validate every lesson against sources; integrate approved preview into stable navigation.


## Binding editorial workflow — user instruction 2026-12-04
For every LernWelt lesson (not merely each Lernfeld):
1. Use the newest supplied Westermann Schülerbuch for the applicable Lernfeld as the primary source. For LF1–5 this is the second edition (2025), ISBN 978-3-14-220001-9. Use the matching workbook as a secondary source for competencies and practice, clearly marking older editions.
2. Inspect the actual relevant pages; record edition, chapter and printed page range. Develop original German explanations, examples, diagrams, exercises and feedback. Do not copy proprietary book pages or reproduce exercise collections.
3. Cross-check each lesson against the corresponding content of IT-Lernapp (https://it-lernapp.de/), including subtopics and terminology, whenever accessible. Add relevant missing topics in independently written form, clearly labeled as supplements. Record a per-lesson comparison status: verified / partial / not accessible. Do not infer the contents of gated courses from marketing pages; if unavailable, request the relevant user-supplied course outline or screenshots. Never mark a comparison complete without inspecting the actual corresponding content.
4. Check coverage against official KMK curriculum and verify changing legal, technical and exam facts against authoritative current sources. Label corrections and supplementary material separately from the book-derived scope.
5. Verify licenses of any reused third-party material, including attribution, source, license and modifications for CC BY 4.0; no protected PDFs or private materials in the public repository.
6. Preserve prior previews and stable release until approval. V007 has 19 introductory LF1 lessons; full IT-Lernapp content comparison remains pending. This policy does not certify existing content as complete.


## V008 LF1 — review
- Preview `preview-v008-lf1.html`, commit e8fbfc45c34d1773e934df8bef7277c367d5f68e; 28 introductory lessons (4/5/11/4/4 across chapters 1.1–1.5), 28 practice tasks, 28 single-choice questions and 28 flashcards. Added error review using local storage. Previous previews and index unchanged.
- Reviewed additional primary textbook pages 69–93, 97–116 and selected workbook pages, supplemented gaps on management, digital transformation, business software, economics, market equilibrium, customers and team development. Lesson-specific IT-Lernapp comparison is still open because actual course content is not accessible; public learning-method descriptions alone cannot establish content coverage. Legal details, full depth and browser functional tests remain pending. No proprietary book pages copied.


## Versioning rule (user instruction)
- Keep V013 as the existing baseline for LF1. Increment only the revision suffix for iterative improvements within the same section: V013.1, V013.2, V013.3, etc. Display a decimal comma in the German UI (V013,1; V013,2); use a dot or hyphen in filenames for predictable URLs (e.g. preview-v013.1-lf1.html).
- Increase the main version by one only when beginning a new substantial section after the current section is completed and approved (e.g. V014 for LF2). Do not increase it for layout fixes, small features, corrections or additions within LF1.
- Preserve prior previews and stable files. Record changes in the continuity document. Existing V001–V013 files remain unchanged.
- Project communication is always Persian even if the user writes German; educational content and default UI remain German.


## V013,1 — authentication preparation
- Preview `preview-v013.1-lf1.html` preserves 28 lessons and guest local progress. Supabase client integration prepared for email/password signup, confirmation, login, reset and recovery, logout, optional Google OAuth, account-specific local progress, and explicit cloud backup/restore. Real operations disabled while config is empty. No automatic guest-data migration or cloud sync; account deletion, profile image and production privacy notice remain pending.
- `lernwelt-auth-config.js`: empty public project URL and publishable key, Google disabled; no secrets. `supabase/001_learning_progress.sql`: prepared per-user/course table, RLS, authenticated-only CRUD; not yet executed.
- Activation: connect Supabase, create independent LernWelt project on free tier if available (never reuse HamNava or authorize paid plan without approval), apply SQL, configure email confirmation and minimum password length >=12, Site URL and explicit redirect URL `https://mbmorawej.github.io/lernwelt/preview-v013.1-lf1.html`, custom SMTP for public users, optionally Google provider credentials, then fill public config with project URL and sb_publishable_ key only. Never commit service role/secret/SMTP credentials. Before public launch test confirmation, reset, two-user RLS isolation, guest/account separation, logout and restore, assess privacy/consent/deletion and dependency supply-chain security. No live backend or browser tests yet.
- Official Supabase references: https://supabase.com/docs/guides/auth/passwords and https://supabase.com/docs/guides/auth/auth-smtp . Default SMTP limited to preauthorized team emails and not production-ready.


## V013,4 — private text markers
- `preview-v013.4-lf1.html`: four-color selection-based markers in theory text, recoloring and partial erasing, sticky desktop toolbar and contextual mobile palette, Markierungen tab with all/current lesson and color filters, source passage navigation and deletion. Text offsets plus exact quote prevent painting at a changed passage. Guest and account local state remain separate. Marks included in existing LF1 cloud state; no SQL changes. Previous sync baseline normalized to include empty highlights. Use V013,4 on all devices: older previews do not preserve the new highlights property and can overwrite it. Keep prior previews unchanged; use V013,4 for future development.
- JavaScript syntax checked; six pure-logic cases passed (add, overlap recolor, partial erase, full erase, old-state migration, highlight persistence). All 28 lesson records unchanged. Browser selection, mobile gestures and actual cloud roundtrip remain untested. Add exact V013,4 URL to Supabase redirect allowlist for confirmation/recovery. HamNava untouched.


## Permanent learning and authentication URL (user instruction)
- `lernraum.html` is the permanent user-facing learning room URL, initially copied from V013,4 with fixed `redirectTo = "https://mbmorawej.github.io/lernwelt/lernraum.html"`. No change to course content, storage keys or existing version snapshots. Existing homepage index.html remains unchanged.
- Use this one fixed URL for email confirmation, password recovery and future OAuth in ALL subsequent releases and previews. Do not generate per-version redirect destinations. Supabase Site URL and exact Redirect URLs should both be set to the permanent URL once; old entries may be removed when outstanding old email links are no longer needed. No wildcard needed. Supabase settings require manual change due to connector permissions.
- Keep version numbers and snapshots for development/history. Update permanent lernraum.html after user approval of subsequent releases; never require a new redirect URL per version. Avoid using legacy versions for real study because older cloud clients may discard newer state fields. Stable file and JS parse verified in GitHub; live deployment and auth callback still need verification.


## V013,7 — illustrated dashboard / reading workspace (preview, not approved)
- User requested youthful, visually engaging icon-led layout, no separate Lernpfad sidebar. V013,7 follows V013,5 advanced search and V013,6 workspace preview; stable lernraum.html unchanged pending approval. Five illustrated chapter cards (original inline SVG), real completion ring, current lesson resume, quick links, responsive 3/2-column chapter grid; selecting a chapter opens its actual lessons. Dashboard default; narrow collapsible icon rail; fixed five-item mobile dock including More. Reading area has no second sidebar; focus mode retained. All 28 lesson records unchanged. Fixed authentication redirect to lernraum.html. No database changes.
- Design research: CSS Design Awards 2026 Why Zero (8.90), OceanX (8.06), 2025 Krämer Academy (7.92), Webby 2026 Little Language Lessons. Original implementation, not copying assets. Award listing descriptions/ratings accessible, full live visual inspection not completed.
- GitHub readback and JS parsing passed, unique HTML IDs/static element references checked; chapter counts {"1.1":4,"1.2":5,"1.3":11,"1.4":4,"1.5":4}. Real browser and mobile visual/interaction tests pending. Promote only after user approval. Next iterations within LF1 use V013,8 etc.


## V013,8 and V013,8.1 — lesson navigation and compact lesson studio
- V013,8 added reliable Dashboard navigation via brand, topbar icon, lesson back button; exits focus mode on return. V013,8.1 (preview-v013.8.1-lf1.html) follows user approval to modernize lesson presentation: 28 concise German summaries derived from the existing lesson records; memory card uses existing flashcard Q/A; full original theory in expandable Vertiefen section, with the original text root and text-offset marker model unchanged. Existing marks open details automatically; search/marker jumps also open details. Icon-only lesson activity controls and previous/next/done actions with accessible names and titles; estimated reading duration (180 words/min), actual lesson position and completion status; quick links to existing quiz/practice. No extra DB fields or changed auth URL. Summary is separate from original markable text. No original lesson data changed. GitHub readback, JS parse, summary count, fixed redirect and navigation wiring checked; live visual/interaction tests pending. Stable lernraum.html unchanged pending user approval. Existing snapshots retained; V013,8.1 is an explicitly proposed subrevision of the design phase.
