# Stitch: Bostadsklar BRF Guide Prototyp

**Live prototype (GitHub Pages):** https://atefe1986.github.io/bostadskompassen/ – opens `iteration_2/0_Start.html`. On GitHub Pages there is no server, so "Förklara med AI" always shows the pre-written answers.

Exported from Google Stitch on 2026-12-02.

| | |
|---|---|
| Project ID | `16508293204034730852` |
| Created / last updated | 2026-12-01 18:04 / 2026-12-02 16:21 (UTC) |
| Device | Mobile (390 px wide) |
| Visibility | **Public** (anyone with the link can view) |
| Owner | You (no other collaborators) |
| Contents | 3 designed screens, 1 prototype screen, 1 design system |

Sibling project: **Booli BRF Guide Prototyp** (`2214864389498823609`), made the same day, teal theme (#00a389), same font.

## Files in this folder

| File | What it is |
|---|---|
| `1_Start_och_Sokning.html` / `.png` | Screen 1 – Start & Sökning |
| `2_Bostadens_detaljsida.html` / `.png` | Screen 2 – Bostadens detaljsida |
| `3_Forsta_BRF_ekonomi_och_fraga.html` / `.png` | Screen 3 – Förstå BRF-ekonomi & fråga (also the prototype screen, identical HTML) |
| `DESIGN.md` | The full design system "Nordic Housing Compass" as stored in Stitch |

The PNGs are rendered locally from the HTML (390 px wide), not Stitch's own screenshots.

## Run the prototype locally

`iteration_1/` (three screens) and `iteration_2/` (six-screen clickable flow) are fully self-contained – no web access needed at runtime.

```
npm install      # once: Tailwind CLI, Plus Jakarta Sans, Material Symbols
npm run dev      # copies fonts, builds both app.css files, serves http://localhost:5173/ (opens iteration_2/0_Start.html)
```

- Styles: `src/input.css` + `tailwind.config.cjs` → `iteration_*/assets/css/app.css` (rebuild after changing classes).
- Fonts: `iteration_*/assets/fonts/` (copied from node_modules by `npm run vendor`).
- Images: `iteration_*/assets/img/` (downloaded once from Stitch's image host).
- Iteration 2 behaviour: shared code in `iteration_2/assets/js/app.js` (toasts, language switch, read aloud, property binding); see "Iteration 2 flow" below for the other scripts.
- Language: one control, **SV / EN in the header**, for the whole app (screen text, the explanation and the "Förklara med AI" popup). The choice is kept in sessionStorage for the next screen. Text is swapped in place from the dictionary in `iteration_2/assets/js/i18n.js`, so the scroll position and an open popup stay put. In English, the explanation on screen 4 is marked as a translation and has a "Visa svensk originaltext" link that shows the Swedish wording. Run `bkI18n.missing()` in the console to list Swedish text without a translation.
- Word help on screens 3 and 4 ("Förklara med AI"): `iteration_2/assets/js/term-help.js`.
  - **Shortcuts:** the dotted-underlined words (`data-term="…"`: lån per m², boyta, bolån, avgiften on screen 4; årsredovisning, nyckeltal on screen 3). Tap one (or Enter/Space), then "Förklara med AI". These always show a reviewed, pre-written answer.
  - **Any word or short phrase (max 8 words)** in the explanatory text blocks (`data-ask-ai`). Desktop: hovering a block shows "Markera ett ord för att fråga AI"; select text with the mouse, or right-click a word (a second right-click opens the browser's normal menu; outside these blocks the menu is never touched). Mobile: long-press to select; the action appears below the selection, clear of the phone's own menu.
  - The answer is for the exact selected text, in the language the screen shows, between the header and the bottom menu. Loading, error ("Försök igen") and too-long states are handled.
  - **Live AI is not connected.** The page calls `POST /api/explain` on `server.mjs`. Without a key the server answers `503 not_configured`, and the page shows a pre-written prototype answer (closest matching word, or an honest "no pre-written answer"), always labelled "förskrivet, inte från AI".
  - **To enable live answers:** copy `.env.local.example` to `.env.local`, set `ANTHROPIC_API_KEY`, and run `npm run dev:ai`. The key is read only by the server (never sent to the browser; dotfiles are never served). The server calls Claude Opus 5.5 (`claude-opus-5-5`, low effort, JSON output, refusal fallback on), limits selections to 80 characters / 8 words, accepts same-origin requests only, and rate-limits to 20 requests per minute. Live answers are labelled "Svar från AI · kan innehålla fel". This only works with the local Node server; a static host has no `/api/explain` and falls back to pre-written answers.
  - Demo screenshots (previous version, underlined words only): `iteration_2/ai_hjalp_demo/` (the first version is in `ai_hjalp_demo/version1/`).

### Iteration 2 flow

`0_Start.html` → `0_Logga_in.html` (or "Utforska utan att logga in") → `1_Sokresultat.html` → `2_Bostaden.html` → `3_Ekonomi.html` → `4_Lan_per_kvm.html` → `5_Fraga.html` → `6_Kopierad.html`, plus `7_Mina_fragor.html`, `8_Konto.html` and `9_Om.html` in the bottom menu (Sök · Mina frågor · Konto · Om appen).

- **All data is invented**: four fictional homes (`iteration_2/assets/js/data.js`) in real towns and areas (Majorna in Göteborg, Luthagen in Uppsala, Möllevången in Malmö, Ålidhem in Umeå), with made-up addresses, associations and figures. The search page has one short notice that the data is demo data and that no real listings are fetched; every annual-report source reads "Påhittad årsredovisning 2025". Unbuilt parts say "Kommer snart". Sign-in shows one short line, "Testinloggning". The property is carried between screens as `?p=<id>`. Bookmarks and questions saved with the earlier test homes (`RETIRED` in data.js) are shown marked as coming from an earlier demo version, never moved to a new home. `server.mjs` reads the same file, so live AI answers (if enabled) get the same invented figures.
- **Sign-in is a demo, in both ways** (`assets/js/login.js`). No mail is sent and no identity is checked:
  - *E-post (demo):* the address only names the profile; a 6-digit demo code is shown on screen.
  - *BankID (test):* the page says "Testinloggning – ingen riktig BankID-identifiering görs"; it signs in one test profile, shown as "BankID-användare".
  - Making them real needs a backend: an email sign-in provider or magic-link/SMTP service, and for BankID a relying-party agreement and certificate (directly with BankID via a bank, or through an identity broker), plus a server-side store for questions.
- **Storage stays in this browser** (`assets/js/store.js`). localStorage: `bk:v1:session` and one key per profile, `bk:v1:profile:<id>` (questions, saved homes, progress). sessionStorage: drafts, filters, the current property, flash messages. Profiles never see each other's questions; signing out keeps them for the next sign-in, and Konto has "Radera alla mina sparade frågor". Storage errors are shown to the user.
- **Questions** (`assets/js/question.js`, `assets/js/mina-fragor.js`): created from the property (fee, heating and land) or from screen 4, with an editable suggestion per topic. Saved questions have text, property, topic, date and a status the user sets (Att fråga / Frågat / Fått svar). Empty and duplicate questions are blocked. Copy has a manual fallback. Nothing is sent to the estate agent.
- **Search** (`assets/js/search.js`): free-text search, "Minst 2 rum", "Stabila BRF" (one stated rule on the invented figures: debt below 6 000 kr/m², not an assessment), a price menu, an empty state and "Fortsätt där du slutade". The search box suggests the town, areas, streets and associations as you type (arrow keys + Enter, or tap), with the number of homes each would show. "Fler filter" opens a sheet with monthly fee, living area, year built, heating, lift and owned land; changes apply on "Visa N bostäder", Esc or the close button cancels, and the active filters are listed under the chips.
- **Läs upp** on screens 2 and 4 uses the browser's speech synthesis (Swedish or English voice), with a stop button and a message if the browser cannot read aloud.
- **Word help** now also covers Fjärrvärme, Bergvärme, Friköpt and Tomträtt on screen 2, filled with the current property's invented figures.
- The pre-work version is kept in `iteration_2/versioner/E_fore_komplett_flode/`.
- The top-level `1_…/2_…/3_…html` files are the original Stitch exports and still load Tailwind, fonts and images from the web.

## Screen IDs

| Screen | Screen ID | Type | Size in Stitch |
|---|---|---|---|
| 1. Start & Sökning | `e4aec9912ac144f88e1089a2fb05f37d` | DESIGN | 780×2496 (2x) |
| 2. Bostadens detaljsida | `91bf8b54666242cdacd0584236c01189` | DESIGN | 780×3514 (2x) |
| 3. Förstå BRF-ekonomi & fråga | `764f03d64e5a4835a3a4fbc867a6f431` | DESIGN | 780×2786 (2x) |
| 3. Förstå BRF-ekonomi & fråga (prototype) | `bb3ceff0810c4e9689595b2928fef208` | PROTOTYPE_V2 | 390×884 |

Design system asset: `assets/a45ab068106847b6845a62641255be3e`

## Design system: "Nordic Housing Compass"

- **Purpose:** make the Swedish housing market easier to understand for students, first-time buyers and newcomers. Tone: safe and welcoming, educational and transparent, objective and non-judging.
- **Colours** (Swedish nature):
  - Primary: pine green #2D5A43 (token `primary` #14422d)
  - Secondary: sage #8A9A86
  - Tertiary: birch bark / terracotta #D4A373 – tips, edit markers, source icons
  - Background: ivory sand #F9F6F0; text: dark pine shadow #1E2421
- **Financial neutrality rule:** no signal red/green for prices or fees; all money figures in neutral dark grey.
- **Typography:** Plus Jakarta Sans throughout.
  - Headlines 32 / 26 (mobile) / 22 / 18 px
  - Body 17 / 15 / 13 px
  - Labels 14 / 12 / 11 px
- **Layout:** mobile-first, 4-column grid, 16 px gutter, 20 px margin. Primary buttons in the lower two-thirds ("thumb zone"). Spacing 4 / 8 / 16 / 24 / 32 px.
- **Shapes & depth:** radius 8 px default, 16 px for cards/sheets/modals, pills for chips and language toggles. No heavy shadows; outline `rgba(45,90,67,0.08)`, floating shadow `0 8px 24px rgba(30,36,33,0.06)`.
- **Components:** primary/secondary buttons (min 48×48 px), info cards that always end with a **source badge**, language pill (SV | EN | AR), editable "Mina sökkriterier" rows, chips without ✕, inputs with sage border and green focus ring, checkboxes ≥ 24 px.

## Screens (flow 1 → 2 → 3)

### 1. Start & Sökning
- Header: "Bostadskompassen", SV | EN toggle, profile icon.
- Heading: *"Hitta bostadsrätt och förstå föreningen"*.
- Search field "Teststad". Filter chips: Bostadsrätter (active), Alla priser, Minst 2 rum, more filters.
- "1 träff i Teststad" – one listing card:
  - BRF Exempelgläntan, Exempelvägen 12, 2 rum, 54 m²
  - Utgångspris 3 800 000 kr, månadsavgift 3 200 kr
  - Button "Se bostad och förening" (årsredovisning, stadgar, planritning)
  - Source badge: "Källa: Bolagsverket & Föreningen"
- Tip box: *"Vad innebär det att köpa bostadsrätt?"*
- Bottom nav: Sök, Sparade, Om konceptet.

### 2. Bostadens detaljsida
- Photo (1 av 14), "Bostadsrätt" tag.
- 2×2 key figures: price, monthly fee, 2 rum · 54 m², våning 3 av 5 (hiss finns).
- Explainer "Boendekostnad och föreningsansvar": split bar 35 % lägenhetsavgift / 65 % fastighetens gemensamma skötsel. Source: Lag (2018:222) & Bostadsrättslagen 7 kap. Expandable "Läs mer".
- Green CTA card "Förstå föreningens ekonomi" (tag Årsredovisning 2023) with checklist: lån per m², renoveringar, frågelista till mäklaren.
- "Om fastigheten": byggår 1964, 32 lägenheter, fjärrvärme, friköpt tomt. Source: Fastighetsregistret.
- "Frågor inför visningen?" – 5 frågor till mäklaren, "Visa lista".

### 3. Förstå BRF-ekonomi & fråga
- Heading "Föreningens ekonomi: BRF Exempelgläntan" + context line.
- Key figure **Lån per m² = 5 000 kr/m²**, "Redovisat för 2025". Neutral note: upcoming renovations and rate changes don't show in this figure. Source: påhittat exempel ur årsredovisning 2025.
- "Pedagogisk förklaring" with SV/EN toggle – the association's shared debt, not your mortgage. Machine-translation warning label.
- "Ställ en fråga inför visningen": editable question with character counter (105 tecken), "Kopiera fråga" → "Kopierad!".

### 3b. Prototype screen
Same HTML as screen 3, the clickable version (390×884). No screenshot in Stitch.

## Things to check

- **Dates disagree:** screen 2 says "Årsredovisning 2023", screen 3 says "Redovisat för 2025".
- **Law reference:** screen 2 cites "Bostadsrättslagen 7 kap."; the design system's example is "Jordabalken 12 kap." (the rental chapter, which doesn't apply to co-op ownership). Check which law is meant.
- **Links don't go anywhere:** buttons between screens point to `#`.
- **Arabic missing:** design system mentions AR, screens only have SV and EN.
- **Project is Public** in Stitch – set to Private if it shouldn't be visible.
