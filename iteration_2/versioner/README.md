# Två versioner av språkvalet (skärm 4, Lån per m²)

Sparade 2026-12-02 för att läggas in var för sig på Miro-tavlan.

| Mapp | Version |
|---|---|
| `A_fore_sprakval/` | **Före:** två språkval. SV / EN i sidhuvudet visar bara ett meddelande ("Hela appen på engelska ingår inte…"); "Svenska / English" i förklaringskortet byter förklaringens språk. |
| `B_efter_sprakval/` | **Efter:** ett språkval. SV / EN i sidhuvudet byter hela appen (skärmen, förklaringen, "Förklara med AI"-rutan) utan att läsaren tappar sin plats. På engelska: översättningsnotis och länken "Visa svensk originaltext". |

Båda är fristående kopior (egna `assets/`) och körs med samma server: `npm run dev`, öppna
`/iteration_2/versioner/A_fore_sprakval/4_Lan_per_kvm.html` eller `…/B_efter_sprakval/4_Lan_per_kvm.html`.
`iteration_2/` självt är den aktuella versionen (= B just nu) och kan ändras vidare; de här mapparna ska inte ändras.

## Skärmbilder för Miro (mobil 390 px, @2x)

`A_fore_sprakval/skarmbilder/`
- A1 – svenska, båda språkvalen syns
- A2 – EN i sidhuvudet: bara ett meddelande, inget byts
- A3 – "English" i kortet: kortet engelskt, sidhuvudet säger SV
- A4 – "Förklara med AI"-rutan på engelska via kortet

`B_efter_sprakval/skarmbilder/`
- B1 – svenska, ett språkval
- B2 – EN: hela skärmen engelsk, översättningsnotis och "Visa svensk originaltext"
- B3 – svensk originaltext utfälld
- B4 – rutan "Boyta" öppen på svenska
- B5 – samma ruta efter byte till EN ("Living area"), samma plats på sidan

Skärmbilderna tas om med `node scripts/screenshots-sprakval.mjs iteration_2/versioner` (servern måste köra på port 5174).

## C_efter_mikrocopy – efter vald mikrocopy (2026-12-03)

Hela flödet efter att de tre valda mikrocopy-texterna lagts in. Mappen är en körbar kopia av prototypen, sparad 2026-12-03 innan hjälptexten på skärm 3–4 byttes ut efter granskningen (se D).

- SV1–SV6 – skärm 1–6 på svenska, hela sidan, 390 px
- EN2, EN4, EN6 – skärm 2, 4 och 6 på engelska
- `rects.json` – var de tre texterna sitter i varje bild, i CSS-pixlar

Skärmbilderna tas om med `node scripts/screenshots-mikrocopy.mjs iteration_2/versioner/C_efter_mikrocopy` (servern måste köra på port 5174).

## D_efter_granskning – efter min granskning (2026-12-03)

Efter granskningen byttes hjälptexten på skärm 3 och 4 mot alternativ 3: ”Markera ett ord eller en kort fras och välj Förklara med AI. I prototypen är svaren förskrivna.” (EN: ”Select a word or a short phrase and choose Explain with AI. In the prototype, the answers are pre-written.”). Gränsen på åtta ord finns kvar som kontroll men nämns inte i hjälptexten. Skärm 2 och 6 är oförändrade. Versionen är den som ligger i `iteration_2/`. Mappen har bara skärmbilder.

- SV3, SV4, EN3, EN4 – skärm 3 och 4 på svenska och engelska, hela sidan, 390 px
- `rects.json` – var hjälptexten sitter i varje bild

Skärmbilderna tas om med `node scripts/screenshots-mikrocopy.mjs iteration_2/versioner/D_efter_granskning "sv:3_Ekonomi.html,sv:4_Lan_per_kvm.html,en:3_Ekonomi.html,en:4_Lan_per_kvm.html"` (servern måste köra på port 5174).

## E_fore_komplett_flode – före inloggning och Mina frågor (2026-12-08)

En körbar kopia av skärm 1–6 som de såg ut innan inloggning (demo), Mina frågor, Konto, Om appen, påhittade exempelbostäder och uppläsning lades till. Öppna `/iteration_2/versioner/E_fore_komplett_flode/1_Sokresultat.html`.
