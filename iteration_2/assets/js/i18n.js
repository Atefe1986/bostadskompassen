// Språk för hela prototypen. Ett enda språkval: SV / EN i sidhuvudet.
//
// Sidorna är skrivna på svenska. På engelska byts texten ut på plats (textnoder och några
// attribut) med hjälp av ordlistan nedan. Elementen ligger kvar, så understrukna ord, en öppen
// förklaringsruta och läsarens plats på sidan finns kvar när man byter språk.
//
// Hoppas över: [translate="no"] (t.ex. svensk originaltext), [data-lang-only] (text som bara
// finns på ett språk), textrutor och ikoner (Material Symbols är text, t.ex. "arrow_back").
//
// Valet sparas i sessionStorage, så att nästa skärm öppnas på samma språk.

(() => {
  const STORAGE_LANG = 'bk-lang';

  // Svensk text (mellanrum ihopslagna) → engelsk text.
  const EN = {
    // Sidtitlar
    'Bostadskompassen – Sökresultat': 'Bostadskompassen – Search results',
    'Bostadskompassen – Exempelvägen 12': 'Bostadskompassen – Exempelvägen 12',
    'Bostadskompassen – Föreningens ekonomi': 'Bostadskompassen – The association’s finances',
    'Bostadskompassen – Lån per m²': 'Bostadskompassen – Debt per m²',
    'Bostadskompassen – Din fråga': 'Bostadskompassen – Your question',
    'Bostadskompassen – Frågan är kopierad': 'Bostadskompassen – The question is copied',

    // Sidhuvud, steg och meny (alla skärmar)
    'Välj språk': 'Choose language',
    'Sökresultat': 'Search results',
    'Bostaden': 'The home',
    'Föreningens ekonomi': 'The association’s finances',
    'Lån per m²': 'Debt per m²',
    'Din fråga': 'Your question',
    'Klart': 'Done',
    'Tillbaka till sökresultaten': 'Back to the search results',
    'Tillbaka till Exempelvägen 12': 'Back to Exempelvägen 12',
    'Tillbaka till föreningens ekonomi': 'Back to the association’s finances',
    'Tillbaka till förklaringen av lån per m²': 'Back to the explanation of debt per m²',
    'Tillbaka till din fråga': 'Back to your question',
    'Steg inför visningen': 'Steps before the viewing',
    'Steg inför visningen – alla klara': 'Steps before the viewing – all done',
    '1 · Översikt': '1 · Overview',
    '2 · Förklaring': '2 · Explanation',
    '3 · Fråga': '3 · Question',
    'Huvudmeny': 'Main menu',
    'Sök': 'Search',
    'Sparade': 'Saved',
    'Om konceptet': 'About the concept',
    'Sparade ingår inte i prototypen ännu.': 'Saved is not part of the prototype yet.',
    'Om konceptet ingår inte i prototypen ännu.': 'About the concept is not part of the prototype yet.',

    // Återkommande märkningar
    'Prototyp · påhittade exempeluppgifter': 'Prototype · invented example data',
    'Källa: Föreningens årsredovisning 2025': 'Source: The association’s annual report 2025',
    'Källa: Allmän förklaring från Bostadskompassen': 'Source: General explanation from Bostadskompassen',
    'Redovisat för 2025': 'Reported for 2025',
    'Utgångspris': 'Asking price',
    'Månadsavgift': 'Monthly fee',
    '3 200 kr/mån': '3 200 kr/month',
    'Byggår': 'Year built',
    'Teststad centralt': 'Central Teststad',
    'Markera ett ord eller en kort fras och välj Förklara med AI.': 'Select a word or a short phrase and choose Explain with AI.',

    // Skärm 1: sökresultat
    'Hitta en bostadsrätt och förstå föreningen': 'Find a co-op flat and understand the association',
    'Se bostaden, förstå en del av föreningens ekonomi och gå därifrån med en fråga inför visningen.': 'See the home, understand part of the association’s finances and leave with a question for the viewing.',
    'Sök och filtrera': 'Search and filter',
    'Område, gata eller förening': 'Area, street or association',
    'Rensa sökningen': 'Clear the search',
    'Sökningen är låst till Teststad i prototypen.': 'The search is locked to Teststad in the prototype.',
    'Bostadsrätter': 'Co-op flats',
    'Minst 2 rum': 'At least 2 rooms',
    'Alla priser': 'All prices',
    'Fler filter': 'More filters',
    'Prisfiltret ingår inte i prototypen ännu.': 'The price filter is not part of the prototype yet.',
    'Fler filter kommer snart.': 'More filters are coming soon.',
    '1 bostad i Teststad': '1 home in Teststad',
    'Sorterat på relevans': 'Sorted by relevance',
    'Ljust vardagsrum med stora fönster och trägolv': 'Bright living room with large windows and a wooden floor',
    'Spara bostaden': 'Save the home',
    'Bostadsrätt · 2 rum · 54 m² · våning 3': 'Co-op flat · 2 rooms · 54 m² · floor 3',
    'Se bostaden och föreningen': 'See the home and the association',
    'Fakta, avgift och föreningens ekonomi': 'Facts, fee and the association’s finances',
    'Vad innebär det att köpa en bostadsrätt?': 'What does buying a co-op flat mean?',
    'Du köper rätten att bo i lägenheten och blir medlem i en bostadsrättsförening. Föreningens lån, underhåll och ekonomi kan påverka din månadsavgift.': 'You buy the right to live in the flat and become a member of a housing association. The association’s loans, maintenance and finances can affect your monthly fee.',

    // Skärm 2: bostaden
    'Vardagsrum med ekgolv, soffa och bokhylla': 'Living room with an oak floor, a sofa and a bookshelf',
    'Bostadsrätt': 'Co-op flat',
    'Bildgalleriet ingår inte i prototypen – det finns en exempelbild.': 'The photo gallery is not part of the prototype – there is one example photo.',
    'Bild 1 av 14': 'Photo 1 of 14',
    'Bostadsrätt · Teststad centralt': 'Co-op flat · Central Teststad',
    'Fakta om bostaden': 'Facts about the home',
    'Storlek': 'Size',
    '2 rum · 54 m²': '2 rooms · 54 m²',
    'Våning': 'Floor',
    '3 av 5 · hiss': '3 of 5 · lift',
    'Inför visningen': 'Before the viewing',
    'Exempel: årsredovisning 2025': 'Example: annual report 2025',
    'Förstå föreningens ekonomi': 'Understand the association’s finances',
    'Tre korta steg. Du väljer själv vad du gör med frågan.': 'Three short steps. You decide what to do with the question.',
    'Översikt över föreningens ekonomi': 'Overview of the association’s finances',
    'Vad lån per m² betyder – och inte visar': 'What debt per m² means – and does not show',
    'En fråga som du kan ändra och kopiera': 'A question you can edit and copy',
    'Se ekonomin i tre steg': 'See the finances in three steps',
    'Månadsavgiften och föreningen': 'The monthly fee and the association',
    'Månadsavgiften (3 200 kr) betalar du varje månad till föreningen. Föreningens kostnader, till exempel lån och underhåll, kan påverka hur stor avgiften blir.': 'You pay the monthly fee (3 200 kr) to the association every month. The association’s costs, such as loans and maintenance, can affect how high the fee is.',
    'Läs mer om att äga en bostadsrätt': 'Read more about owning a co-op flat',
    'När du köper en bostadsrätt köper du rätten att bo i lägenheten och blir medlem i föreningen. Föreningens lån betalas gemensamt av medlemmarna genom avgifterna. Hur stor del av kostnaderna en lägenhet bär brukar bero på lägenhetens andel i föreningen, som kallas andelstal.': 'When you buy a co-op flat, you buy the right to live in the flat and become a member of the association. The association’s loans are paid jointly by the members through the fees. How large a share of the costs a flat carries usually depends on the flat’s share in the association, called andelstal in Swedish.',
    'Om fastigheten': 'About the property',
    'Antal lägenheter': 'Number of flats',
    'Uppvärmning': 'Heating',
    'Fjärrvärme': 'District heating',
    'Tomt': 'Land',
    'Friköpt': 'Owned by the association',

    // Skärm 3: föreningens ekonomi
    'BRF Exempelgläntans ekonomi': 'BRF Exempelgläntan’s finances',
    'Några uppgifter som ofta finns i en förenings': 'Some details that are often found in an association’s',
    'årsredovisning': 'annual report',
    '. Vi förklarar vad de betyder – vi bedömer inte föreningen och ger inga ekonomiska råd.': '. We explain what they mean – we do not assess the association and give no financial advice.',
    'Underlag: årsredovisning 2025': 'Based on: annual report 2025',
    'Hela årsredovisningen kan du be mäklaren eller föreningen om.': 'You can ask the estate agent or the association for the full annual report.',
    'Prototyp · påhittat dokument': 'Prototype · invented document',
    'Föreningen i korthet': 'The association in brief',
    'Lägenheter': 'Flats',
    'Nyckeltal': 'Key figures',
    'i årsredovisningen': 'in the annual report',
    '1 av 4 förklarat': '1 of 4 explained',
    'Källa: påhittad årsredovisning': 'Source: invented annual report',
    'Förklara': 'Explain',
    'Nyckeltal som kommer snart': 'Key figures coming soon',
    'Sparande till underhåll': 'Savings for maintenance',
    'Räntekänslighet': 'Interest rate sensitivity',
    'Årsavgift per m²': 'Annual fee per m²',
    'Kommer snart': 'Coming soon',
    'Förklaringen av sparande till underhåll kommer snart.': 'The explanation of savings for maintenance is coming soon.',
    'Förklaringen av räntekänslighet kommer snart.': 'The explanation of interest rate sensitivity is coming soon.',
    'Förklaringen av årsavgift per m² kommer snart.': 'The explanation of annual fee per m² is coming soon.',
    'Förklaringar av fler nyckeltal kommer snart.': 'Explanations of more key figures are coming soon.',
    'Förklara lån per m²': 'Explain debt per m²',

    // Skärm 4: lån per m²
    'Vad betyder lån per m²?': 'What does debt per m² mean?',
    'Källa: påhittad årsredovisning 2025': 'Source: invented annual report 2025',
    'Med enkla ord': 'In plain words',
    'visar hur stora lån föreningen har i förhållande till husets totala': 'shows how much the housing association has borrowed in relation to the building’s total',
    'boyta': 'living area',
    '. Det är föreningens gemensamma lån – inte ditt eget': '. It is the association’s shared debt – not your own',
    'bolån': 'mortgage',
    'Så räknas det': 'How it is calculated',
    'Påhittade siffror': 'Invented figures',
    'Räkneexempel: föreningens lån, 12 000 000 kronor, delat med husets totala boyta, 2 400 kvadratmeter, blir 5 000 kronor per kvadratmeter.': 'Worked example: the association’s loans, 12 000 000 kronor, divided by the building’s total living area, 2 400 square metres, gives 5 000 kronor per square metre.',
    'Föreningens lån': 'The association’s loans',
    'Husets totala boyta': 'Building’s total living area',
    'lån per m²': 'debt per m²',
    'Siffrorna kommer från föreningens årsredovisning för 2025.': 'The figures come from the association’s annual report for 2025.',
    'Det här visar måttet inte': 'What this figure does not show',
    'Om föreningen planerar renoveringar som kan behöva nya lån.': 'Whether the association is planning renovations that may need new loans.',
    'Hur räntan på lånen kan ändras och vad det kan betyda för': 'How the interest rate on the loans can change and what that could mean for the',
    'avgiften': 'fee',
    'Hur mycket föreningen sparar till underhåll.': 'How much the association saves for maintenance.',
    'Om nivån passar just den här föreningen. Det beror bland annat på husets ålder och skick.': 'Whether the level suits this particular association. That depends partly on the building’s age and condition.',
    'Det här är en förklaring, inte en bedömning av föreningen och inget ekonomiskt råd. Därför är det bra att fråga en person.': 'This is an explanation, not an assessment of the association and not financial advice. That is why it is a good idea to ask a person.',
    'Få ett förslag på fråga': 'Get a suggested question',

    // Skärm 5: din fråga
    'Din fråga inför visningen': 'Your question for the viewing',
    'Ett förslag på fråga om det som lån per m² inte visar. Ändra gärna texten så att den låter som du.': 'A suggested question about what debt per m² does not show. Feel free to change the text so that it sounds like you.',
    'Vem kan du fråga?': 'Who can you ask?',
    'Mäklaren, till exempel på visningen': 'The estate agent, for example at the viewing',
    'Föreningens styrelse': 'The association’s board',
    'Förslag på fråga': 'Suggested question',
    'Skriv en fråga innan du kopierar.': 'Write a question before you copy.',
    'Du kan ändra texten fritt.': 'You can change the text freely.',
    'Återställ förslaget': 'Reset the suggestion',
    'Kopiera frågan': 'Copy the question',
    'Bostadskompassen skickar ingenting. Du klistrar in frågan där du vill.': 'Bostadskompassen sends nothing. You paste the question wherever you want.',

    // Skärm 6: kopierad
    'Frågan är kopierad': 'The question is copied',
    'Kopiera frågan själv': 'Copy the question yourself',
    'Klistra in den i ett meddelande till mäklaren eller föreningens styrelse. Ingenting har skickats.': 'Paste it into a message to the estate agent or the association’s board. Nothing has been sent.',
    'Webbläsaren tillät inte kopiering. Markera texten nedan och kopiera den, eller tryck på Kopiera igen.': 'The browser did not allow copying. Select the text below and copy it, or tap Copy again.',
    'Ändra frågan': 'Edit the question',
    'Kopiera igen': 'Copy again',
    'Vart vill du gå nu?': 'Where do you want to go now?',
    'Tillbaka till bostaden': 'Back to the home',
    'Till sökresultaten': 'To the search results',
    'Frågan finns bara kvar på den här enheten medan fliken är öppen. Bostadskompassen skickar ingenting.': 'The question is only kept on this device while the tab is open. Bostadskompassen sends nothing.',

    // Inloggning, Mina frågor, Konto, Om, nya delar av flödet
    'Hoppa till innehållet': 'Skip to content',
    'Bostadskompassen – Välkommen': 'Bostadskompassen – Welcome',
    'Bostadskompassen – Logga in': 'Bostadskompassen – Sign in',
    'Bostadskompassen – Mina frågor': 'Bostadskompassen – My questions',
    'Bostadskompassen – Sparade bostäder': 'Bostadskompassen – Saved homes',
    'Sparade bostäder': 'Saved homes',
    'Bostäder som du har sparat med bokmärket i sökresultatet. Dina frågor inför visningar finns i Mina frågor.': 'Homes that you have saved with the bookmark in the search results. Your questions for viewings are in My questions.',
    'Bostadskompassen sparar dina bostäder i den här webbläsaren på den här enheten, separat för varje profil. De finns inte på någon server och syns inte på andra enheter.': 'Bostadskompassen saves your homes in this browser on this device, separately for each profile. They are not on any server and do not show on other devices.',
    'Bostadskompassen – Konto': 'Bostadskompassen – Account',
    'Bostadskompassen – Om appen': 'Bostadskompassen – About the app',
    'Välkommen': 'Welcome',
    'Förstå bostadsrätten och föreningen innan visningen': 'Understand the co-op flat and the association before the viewing',
    'Bostadskompassen förklarar uppgifter om en bostad och dess förening med enkla ord, på svenska eller engelska. Spara frågor som du vill ställa till mäklaren.': 'Bostadskompassen explains details about a home and its housing association in plain words, in Swedish or English. Save questions you want to ask the estate agent.',
    'Det här kan du göra': 'What you can do',
    'Se bostaden och föreningens ekonomi': 'See the home and the association’s finances',
    'Få svåra ord förklarade': 'Get difficult words explained',
    'Spara frågor inför visningen': 'Save questions for the viewing',
    'Logga in för att spara dina frågor': 'Sign in to save your questions',
    'Fortsätt med e-post': 'Continue with email',
    'Fortsätt med BankID': 'Continue with BankID',
    'Testinloggning – inget mejl skickas och ingen riktig BankID-identifiering görs.': 'Test sign-in – no email is sent and no real BankID identification is made.',
    'Utforska utan att logga in': 'Explore without signing in',
    'Tillbaka till startsidan': 'Back to the start page',
    'Logga in': 'Sign in',
    'Förslag': 'Suggestions',
    'Stäng utan att ändra filtren': 'Close without changing the filters',
    'Alla avgifter': 'All fees',
    'Högst 3 000 kr/mån': 'Up to 3 000 kr/month',
    'Högst 4 000 kr/mån': 'Up to 4 000 kr/month',
    'Boarea': 'Living area',
    'Alla storlekar': 'All sizes',
    'Minst 40 m²': 'At least 40 m²',
    'Minst 60 m²': 'At least 60 m²',
    'Alla byggår': 'All years built',
    'Byggt 1980 eller senare': 'Built 1980 or later',
    'Byggt 2000 eller senare': 'Built 2000 or later',
    'Alla sorters uppvärmning': 'All types of heating',
    'Bergvärme': 'Ground-source heating',
    'Huset och tomten': 'The building and the land',
    'Hiss finns': 'Has a lift',
    'Friköpt tomt (inte tomträtt)': 'Land owned by the association (not leasehold)',
    'Rensa': 'Clear',
    'Visa bostäder': 'Show homes',
    'Logga in med e-post': 'Sign in with email',
    'E-postadress': 'Email address',
    'Adressen används bara för att hålla isär profiler i den här webbläsaren.': 'The address is only used to keep profiles apart in this browser.',
    'Få en kod': 'Get a code',
    'Testinloggning – inget mejl skickas. Koden visas på nästa steg.': 'Test sign-in – no email is sent. The code is shown in the next step.',
    'Din kod:': 'Your code:',
    'Kod': 'Code',
    'Ändra e-postadress': 'Change email address',
    'Logga in med BankID i stället': 'Sign in with BankID instead',
    'Logga in med BankID': 'Sign in with BankID',
    'Det här är inte BankID': 'This is not BankID',
    'Testinloggning – ingen riktig BankID-identifiering görs.': 'Test sign-in – no real BankID identification is made.',
    'Logga in med e-post i stället': 'Sign in with email instead',
    'Alla bostäder i Bostadskompassen är bostadsrätter, eftersom appen förklarar föreningens ekonomi. Därför visas samma bostäder när filtret är av.': 'All homes in Bostadskompassen are co-op flats, because the app explains the association’s finances. That is why the same homes show when the filter is off.',
    'Sök bland bostadsrätter till salu i Teststad.': 'Search among co-op flats for sale in Teststad.',
    'Filter': 'Filters',
    'Stabila BRF': 'Stable associations',
    'Högsta pris': 'Highest price',
    'Högst 2 500 000 kr': 'Up to 2 500 000 kr',
    'Högst 4 000 000 kr': 'Up to 4 000 000 kr',
    'visar föreningar med lån per m² under 6 000 kr i den senaste årsredovisningen. Ett enda nyckeltal visar inte hela bilden. Filtret är ingen bedömning av föreningen.': 'shows associations with debt per m² below 6,000 kr in the latest annual report. One key figure does not show the whole picture. The filter is not an assessment of the association.',
    'Mina frågor': 'My questions',
    'Konto': 'Account',
    'Om appen': 'About',
    'Årsredovisning 2025': 'Annual report 2025',
    'En fråga som du kan ändra, spara och kopiera': 'A question you can edit, save and copy',
    'Skapa en fråga om avgiften': 'Create a question about the fee',
    'Tryck på ett understruket ord och välj Förklara med AI.': 'Tap an underlined word and choose Explain with AI.',
    'Skapa en fråga om uppvärmning och tomt': 'Create a question about heating and land',
    'Underlag: Årsredovisning 2025': 'Based on: Annual report 2025',
    'Källa: Årsredovisning 2025': 'Source: Annual report 2025',
    'Gäller:': 'About:',
    'Frågan': 'The question',
    'Ämne': 'Topic',
    'Skriv en fråga innan du sparar eller kopierar.': 'Write a question before you save or copy it.',
    'Bostadskompassen skickar inte frågan till mäklaren. Du sparar eller kopierar den och frågar själv.': 'Bostadskompassen does not send the question to the estate agent. You save or copy it and ask yourself.',
    'Frågor som du har sparat inför visningar. Bostadskompassen skickar inte dina frågor till mäklaren. Du kopierar dem och frågar själv.': 'Questions you have saved for viewings. Bostadskompassen does not send your questions to the estate agent. You copy them and ask yourself.',
    'Bostadskompassen sparar dina frågor i den här webbläsaren på den här enheten, separat för varje profil. De finns inte på någon server och syns inte på andra enheter.': 'Bostadskompassen saves your questions in this browser on this device, separately for each profile. They are not on any server and are not shown on other devices.',
    'Testinloggning. Dina uppgifter sparas bara på den här enheten.': 'Test sign-in. Your data is only saved on this device.',
    'Om Bostadskompassen': 'About Bostadskompassen',
    'Bostadskompassen är en app för dig som ska köpa din första bostadsrätt. Den förklarar uppgifter om bostaden och föreningen med enkla ord, på svenska eller engelska, och hjälper dig att formulera frågor inför visningen.': 'Bostadskompassen is an app for people buying their first co-op flat. It explains details about the home and the association in plain words, in Swedish or English, and helps you put together questions for the viewing.',
    'Allt är påhittat': 'Everything is invented',
    'Bostäderna, föreningarna, bilderna, siffrorna och ”Påhittad årsredovisning 2025” är exempel som är gjorda för prototypen. De handlar inte om någon riktig bostad eller förening.': 'The homes, associations, photos, figures and the “Invented annual report 2025” are examples made for the prototype. They are not about any real home or association.',
    'Förklaringar, inte råd': 'Explanations, not advice',
    'Appen förklarar vad ett nyckeltal visar och vad det inte visar. Den bedömer inte föreningen och ger inga ekonomiska råd. Fråga mäklaren, föreningens styrelse eller en rådgivare när du ska fatta beslut.': 'The app explains what a key figure shows and what it does not show. It does not assess the association and gives no financial advice. Ask the estate agent, the association’s board or an adviser when you make decisions.',
    'Förklara med AI': 'Explain with AI',
    'Förklaringar av vanliga ord är förskrivna och granskade och märks ”Förskrivet svar · inte från AI”. Svar från AI märks ”Svar från AI · kan innehålla fel”.': 'Explanations of common words are pre-written and reviewed, and are labelled “Pre-written answer · not from AI”. Answers from AI are labelled “Answer from AI · may contain mistakes”.',
    'Inloggning och dina frågor': 'Sign-in and your questions',
    'Inloggningen är en testinloggning: inget mejl skickas och ingen riktig BankID-identifiering görs. Dina sparade frågor finns bara i den här webbläsaren, separat för varje profil. Bostadskompassen skickar aldrig frågor till mäklaren.': 'Sign-in is a test sign-in: no email is sent and no real BankID identification is made. Your saved questions are only in this browser, separately for each profile. Bostadskompassen never sends questions to the estate agent.',
    'Läs upp': 'Read aloud',
    'Knappen Läs upp använder webbläsarens egen talsyntes. Fungerar den inte i din webbläsare kan du använda enhetens skärmläsare.': 'The Read aloud button uses the browser’s own speech synthesis. If it does not work in your browser, you can use your device’s screen reader.',
    'Till startsidan': 'To the start page'
  };

  const ATTRS = ['aria-label', 'alt', 'title', 'placeholder', 'data-not-in-prototype'];
  const SKIP = '[translate="no"], [data-lang-only], script, style, textarea, .material-symbols-outlined, #term-pop, #toast, #counter, #copied-question, [data-bind], [data-dyn]';
  const key = s => s.replace(/\s+/g, ' ').trim();

  // Originalet (svenska) sparas första gången en nod eller ett attribut rörs.
  const svText = new WeakMap();
  const svAttrs = new WeakMap();
  let svTitle = null;

  function translateText(node, lang) {
    if (!svText.has(node)) svText.set(node, node.nodeValue);
    const sv = svText.get(node);
    if (lang === 'sv') { if (node.nodeValue !== sv) node.nodeValue = sv; return; }
    const en = EN[key(sv)];
    if (en === undefined) return;
    const [, lead, , trail] = sv.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const next = lead + en + trail;
    if (node.nodeValue !== next) node.nodeValue = next;
  }

  function translateAttrs(el, lang) {
    for (const name of ATTRS) {
      if (!el.hasAttribute(name)) continue;
      let saved = svAttrs.get(el);
      if (!saved) svAttrs.set(el, saved = {});
      if (!(name in saved)) saved[name] = el.getAttribute(name);
      const sv = saved[name];
      el.setAttribute(name, lang === 'sv' ? sv : (EN[key(sv)] ?? sv));
    }
  }

  function apply(lang, root = document.body) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeType === 1 && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    for (let n = walker.currentNode; n; n = walker.nextNode()) {
      if (n.nodeType === 3) { if (n.nodeValue.trim()) translateText(n, lang); }
      else translateAttrs(n, lang);
    }
    if (svTitle === null) svTitle = document.title;
    document.title = lang === 'sv' ? svTitle : (EN[key(svTitle)] ?? svTitle);
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-lang-only]').forEach(el => el.classList.toggle('hidden', el.dataset.langOnly !== lang));
  }

  // Svensk text som saknar engelsk översättning (för att testa prototypen).
  function missing() {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeType === 1 && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    for (let n = walker.currentNode; n; n = walker.nextNode()) {
      const vals = n.nodeType === 3 ? [svText.get(n) ?? n.nodeValue] : ATTRS.filter(a => n.hasAttribute(a)).map(a => svAttrs.get(n)?.[a] ?? n.getAttribute(a));
      for (const v of vals) if (/\p{L}/u.test(v) && EN[key(v)] === undefined) out.push(key(v));
    }
    return [...new Set(out)];
  }

  let stored = null;
  try { stored = sessionStorage.getItem(STORAGE_LANG) || localStorage.getItem(STORAGE_LANG); } catch { /* ingen lagring */ }
  window.bkI18n = {
    STORAGE_LANG,
    lang: stored === 'en' ? 'en' : 'sv',
    apply,
    missing
  };
})();
