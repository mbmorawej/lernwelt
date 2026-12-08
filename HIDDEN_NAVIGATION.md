# Hidden Navigation Items

V017.7 – Glass Dock & Precise Screen Alignment (2026-12-08)

The original sidebar remains in the DOM with its handlers; it is visually hidden. No learning feature or saved data was deleted. This inventory is for future placement.

| Original item | Identifier | Status |
|---|---|---|
| Praxis | practice | Hidden from main navigation |
| Quiz | quiz | Hidden from main navigation |
| Lernkarten | cards | Hidden from main navigation |
| Markierungen | highlights | Hidden from main navigation |
| Notizen | notes | Hidden from main navigation |
| Fehlertraining | review | Hidden from main navigation |
| Fokusmodus | railFocus | Hidden from main navigation |
| Mehr | mobileMore | Hidden from main navigation |
| Hauptmenü ein-/ausklappen | railToggle | Obsolete sidebar control, retained |
| Lernmenü anzeigen | focusRestore | Hidden legacy sidebar restoration control |

## Visible dock
- Dashboard: existing returnToDashboard
- Lernen: existing openCatalog
- Suche: existing openSearch
- Lernfortschritt: dashboard XP progress section (xpProgress)
- Profil: existing profileBtn

Existing topbar, lesson controls and learning state are retained. The dock uses German accessibility labels without visible captions. Preview only; production index.html is unchanged.
