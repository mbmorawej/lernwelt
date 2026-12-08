# Hidden Navigation Items — LernWelt V017.7

Status: preview only, 2026-12-08. Original rail remains in the DOM, hidden by CSS; no feature implementation removed. The following entries are intentionally not included in the glass bottom dock. Future placement is undecided.

| Original German label | Existing target / control | Status |
|---|---|---|
| Praxis | data-rail-tab=practice | Hidden from main navigation |
| Quiz | data-rail-tab=quiz | Hidden from main navigation |
| Lernkarten | data-rail-tab=cards | Hidden from main navigation |
| Markierungen | data-rail-tab=highlights | Hidden from main navigation |
| Notizen | data-rail-tab=notes | Hidden from main navigation |
| Fehlertraining | data-rail-tab=review | Hidden from main navigation |
| Mehr | mobileMore | Hidden from main navigation |
| Fokusmodus | railFocus | Hidden from main navigation; existing focus controls retained |
| Hauptmenü ein-/ausklappen | railToggle | Hidden; obsolete for bottom dock |

## Visible dock
Dashboard, Lernen, Suche, Lernfortschritt (existing dashboard fields), Profil (existing profile/account button). Original lesson-level controls remain available. No additional hidden feature menu is introduced.

## Preview
`preview-v017-7-glass-navigation.html`. Production `index.html` remains V015.4. Visual alignment and browser interaction still require testing.
