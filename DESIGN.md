---
name: Nordic Housing Compass
colors:
  surface: '#fcf9f3'
  surface-dim: '#dcdad4'
  surface-bright: '#fcf9f3'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3ed'
  surface-container: '#f0eee8'
  surface-container-high: '#ebe8e2'
  surface-container-highest: '#e5e2dc'
  on-surface: '#1c1c18'
  on-surface-variant: '#414943'
  inverse-surface: '#31312d'
  inverse-on-surface: '#f3f0ea'
  outline: '#717973'
  outline-variant: '#c0c9c1'
  surface-tint: '#3a674f'
  primary: '#14422d'
  on-primary: '#ffffff'
  primary-container: '#2d5a43'
  on-primary-container: '#9fcfb2'
  inverse-primary: '#a1d1b4'
  secondary: '#536251'
  on-secondary: '#ffffff'
  secondary-container: '#d4e4ce'
  on-secondary-container: '#586755'
  tertiary: '#54330c'
  on-tertiary: '#ffffff'
  tertiary-container: '#6e4921'
  on-tertiary-container: '#eeba88'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#bceecf'
  primary-fixed-dim: '#a1d1b4'
  on-primary-fixed: '#002112'
  on-primary-fixed-variant: '#224f39'
  secondary-fixed: '#d7e7d1'
  secondary-fixed-dim: '#bbcbb6'
  on-secondary-fixed: '#111f11'
  on-secondary-fixed-variant: '#3c4b3a'
  tertiary-fixed: '#ffdcbd'
  tertiary-fixed-dim: '#f0bd8b'
  on-tertiary-fixed: '#2c1600'
  on-tertiary-fixed-variant: '#623f18'
  background: '#fcf9f3'
  on-background: '#1c1c18'
  surface-variant: '#e5e2dc'
typography:
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 34px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 30px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

Detta designsystem är utformat för att avmystifiera den svenska bostadsmarknaden för studenter, förstagångsköpare och nyanlända. Systemet balanserar institutionell tillförlitlighet med pedagogisk värme och skandinavisk hemtrevnad.

### Kärnvärden och tonalitet
- **Tryggt & Välkomnande:** Gränssnittet ska kännas som en hjälpsam vägledare snarare än en kommersiell marknadsplats.
- **Pedagogiskt & Transparent:** Komplexa regler (bostadsköer, depositioner, andrahandskontrakt) förklaras utan byråkratisk jargong eller dolda villkor. Källor och regelverk redovisas alltid öppet.
- **Objektivt & Icke-dömande:** Inga manipulerande statusindikatorer eller vilseledande färgkodning kring privatekonomi (t.ex. rött för dyr eller grönt för billig).

### Visuell stil
En modern tolkning av nordisk funktionalism blandad med mjuk minimalism:
- Matta ytor, generöst med andrum och subtila konturer i stället för tunga skuggor.
- Organiskt inspirerad geometri med mjukt rundade hörn som bjuder in till beröring.
- Tydliga informationshierarkier med dedikerade komponentmönster för källhänvisningar och flerspråksstöd.

## Colors

Färgpaletten är rotad i svensk natur: skogsgrönska, dämpad salvia, varmt trä och oblekt sandsten. Den är strikt utformad för att uppfylla WCAG 2.1 AA/AAA för textkontrast och undvika färgkodad stress.

### Rollfördelning och användning
- **Primär (#2D5A43 - Tallbarr / Skogsgrön):** Bärande identitetsfärg för primära knappar, aktiva navigationslägen och centrala rubriker. Säkerställer hög kontrast mot ljusa bakgrunder.
- **Sekundär (#8A9A86 - Salvia):** Dämpad accent för stödelement, aktiva filterchips och subtila framhävningar.
- **Tertiär (#D4A373 - Ljus Terrakotta / Björknäver):** Används selektivt som varm pedagogisk accent för tips, redigerbara markörer och källhänvisningsikoner.
- **Neutral yta & bakgrund (#F9F6F0 - Elfenbenssand):** Varm grundbas som minimerar ögontrötthet jämfört med rent vitt.
- **Text & Kontur (#1E2421 - Mörk Barrskugga):** Djup skiffergrå färg med en aning grönt för all löptext, vilket ger maximal läsbarhet utan den hårda kontrasten hos rent svart (#000000).

### Riktlinjer för ekonomisk neutralitet
- Förbjudet att använda signalrött eller signalgrönt för priser, hyresnivåer eller avgifter.
- All ekonomisk data, hyresbelopp och kötid presenteras uteslutande i neutral mörkgrå typografi (`#1E2421`), eventuellt med neutrala bakgrundstoner för jämförelse.

## Typography

Typografin använder **Plus Jakarta Sans** genomgående. Dess öppna teckenformer, distinkta x-höjd och moderna geometriska drag säkerställer hög läslighet även vid små storlekar på mobila skärmar.

### Typografiska regler
- **Rubriker:** Korta, beskrivande och formulerade som guidande frågor eller tydliga ämnesrubriker.
- **Läsbarhet:** Löpande pedagogisk text hålls inom 45–65 tecken per rad för optimal avkodning.
- **Flerspråkighet:** Typsnittet stöder fullständiga diakritiska tecken för svenska (å, ä, ö) samt utökad latin för stödjande språköversättningar.

## Layout & Spacing

Systemet är primärt utvecklat utifrån ett "mobile-first"-perspektiv och anpassat för enhandsinteraktion i kollektivtrafik och på språng.

### Grid och layoutmodell
- **Mobil vy (< 600px):** 4-kolumnigt flytande rutnät med 16px (`gutter`) mellan kolumner och 20px (`margin`) fast marginal mot skärmkanten.
- **Säkerhetszoner:** Alla centrala interaktiva ytor och primära åtgärdsknappar placeras inom skärmens nedre två tredjedelar ("tumzonen").
- **Komponentrytm:** 
  - `space-xs` (4px) används för avstånd mellan ikoner och text i etiketter.
  - `space-sm` (8px) används för vertikal separation mellan rubrik och ingress samt internt i kompakta kort.
  - `space-md` (16px) utgör standardavstånd mellan formulärfält, chip-rader och elementgrupper.
  - `space-lg` (24px) separerar olika pedagogiska sektioner och informationskort.

## Elevation & Depth

Designsystemet avstår från tunga, artificiella skuggor till förmån för mjuka tonala skikt och dämpade konturer som reflekterar nordiskt indirekt ljus.

### Skikt och hierarki
- **Basnivå (Canvas):** Bakgrunden `#F9F6F0` (Elfenbenssand) bildar den lugna, matta basen.
- **Kort och behållare (Surface Container):** Rena vita ytor (`#FFFFFF`) lyfter fram informationen mjukt mot sandbakgrunden.
- **Konturer och avgränsningar:** I stället för linjer med hög kontrast används en subtil, mjuk kontur (`rgba(45, 90, 67, 0.08)`) för att ge taktil struktur åt kort och inmatningsfält.
- **Flytande element (Modaler & språkreglage):** Lätt upphöjda element använder en mjukt diffuserad, tonad skugga: `0 8px 24px rgba(30, 36, 33, 0.06)`, vilket ger djup utan att störa den lugna helhetskänslan.

## Shapes

Formgivningen bygger på mjuka, ergonomiska kurvor som signalerar tillgänglighet och minskar visuell skärpa.

### Hörnradier och tillämpning
- **Standard (`0.5rem` / 8px):** Formulärfält, kryssrutor, källhänvisningsbrickor och kompakta informationsblock.
- **Större (`rounded-lg` - `1rem` / 16px):** Bostadskort, förklaringsrutor, bottenpaneler (bottom sheets) och modaler.
- **Pillerform:** Används konsekvent för språkbyteskontroller, kategori-chips och flytande åtgärdsknappar för att tydliggöra att elementen är direkt klickbara.

## Components

### Knappar (Buttons)
- **Primär:** Fylld med tallbarrsgrön (`#2D5A43`), vit text (`#FFFFFF`) i `label-lg`. Hörnradie 8px eller pillerform. Minsta träffyta är 48×48px för full godkänd mobil tillgänglighet.
- **Sekundär / Återställ:** Transparent bakgrund, 1.5px kontur i salviagrön (`#8A9A86`), text i `#2D5A43`.
- **Textåtgärd / Redigera:** Understruken text i `label-md` tillsammans med en diskret pennikon i björknäver/terrakotta (`#D4A373`).

### Pedagogiska Informationskort (Cards)
- Bakgrund i `#FFFFFF`, hörnradie 16px (`rounded-lg`), tunn kontur `rgba(45, 90, 67, 0.08)`.
- Delas upp vertikalt i: rubrikzon, innehåll/fakta och en obligatorisk bottenzon för källhänvisning.
- **Källhänvisningsbricka (Source Badge):** Diskret etikett längst ner på kortet (t.ex. "Källa: Hyresgästföreningen" eller "Lagrum: Jordabalken 12 kap.") med en liten bok- eller länkikon. Neutral grå bakgrund (`#F0EDE6`), text i `label-sm`.

### Språk- och Redigeringskontroller
- **Språkväxlare (Language Pill):** Fast förankrad eller lättåtkomlig pillerknapp med aktuell flagga/språkkod (t.ex. "SV | EN | AR"). Visar en ren bottenpanel vid klick med tillgängliga språk presenterade på respektive modersmål.
- **Frågeredigering ("Mina sökkriterier"):** Rader som visar användarens valda kriterier med en mjuk pennikon (`edit-inline`) till höger. Möjliggör direktjustering utan att behöva starta om hela sökprocessen.

### Chips & Filter
- Omarkerat: `#F0EDE6` bakgrund, `#1E2421` text.
- Markerat: `#2D5A43` bakgrund, `#FFFFFF` text. Inga kryssikoner behövs; tryckning avmarkerar.

### Inmatningsfält & Formulär (Inputs)
- Mjuk bakgrund `#FFFFFF`, 1.5px ram i dämpad salvia (`#8A9A86`).
- Fokusläge: Förstärkt ram i `#2D5A43` med en 3px yttre ring i `rgba(45, 90, 67, 0.15)`.
- Hjälptexter och förklaringar placeras alltid synligt ovanför eller direkt under fältet, aldrig enbart i flyktig platshållartext.

### Kryssrutor och Radioknappar
- Specialdesignade med minst 24×24px visuell storlek (48px klickyta).
- Markerad färg: `#2D5A43` med vit bock/punkt. Neutral avmarkerad ram i `#8A9A86`.
