// Ordhjälp "Förklara med AI" på skärm 3 (översikt) och skärm 4 (lån per m²).
//
// Två sätt att fråga:
//  1. Genvägar: de understrukna orden ([data-term="nyckel"]). Tryck/klicka, eller Enter/Mellanslag.
//     De har alltid ett granskat, förskrivet svar (ingen nätverksfråga).
//  2. Fritt: markera valfritt ord eller kort uttryck (högst 8 ord) i ett förklarande textblock
//     ([data-ask-ai]). Dator: markera med musen, eller högerklicka på ett ord. Mobil: håll fingret
//     på ett ord. Då visas knappen "Förklara med AI" vid markeringen.
//
// Svar på fria markeringar:
//  - Sidan frågar servern (POST /api/explain). Bara servern har API-nyckeln, aldrig webbläsaren.
//  - Utan nyckel svarar servern 503 not_configured. Då visas ett förskrivet prototypsvar om ett
//    sådant finns för ordet, annars ett ärligt "inget förskrivet svar". Det märks alltid
//    "förskrivet, inte från AI".
//  - Laddning, felmeddelande och "Försök igen" visas när en riktig fråga går iväg.
//
// Alla siffror på skärmarna är påhittade exempel. Inga råd, inga bedömningar av föreningen.

(() => {
  const SCREEN = document.body.dataset.termScreen; // 'overview' | 'explain'
  if (!SCREEN) return;

  // ---------- Förskrivna svar ----------
  // TERMS: de understrukna genvägarna. GLOSSARY: fler ord ur texterna, för fria markeringar.
  // aliases används för att matcha en markering (svenska och engelska, gemener).
  const TERMS = {
    'lan-per-kvm': {
      title: { sv: 'Lån per m²', en: 'Debt per m²' },
      svTerm: 'lån per m²',
      aliases: ['lån per m²', 'lån per m2', 'lån per kvadratmeter', 'måttet', 'debt per square metre', 'debt per square meter', 'debt per m²'],
      general: {
        sv: 'Föreningens samlade lån delat med husets totala boyta. Måttet visar hur mycket föreningen har lånat i förhållande till hur stort huset är. Det handlar om föreningens lån, inte ditt eget bolån.',
        en: 'The association’s total loans divided by the building’s total living area. It shows how much the association has borrowed compared with the size of the building. It is about the association’s loans, not your own mortgage.'
      },
      context: {
        explain: {
          sv: 'Överst på skärmen står {debt} för {brf}. Rutan ”Så räknas det” visar uträkningen {loans} ÷ {area}.',
          en: 'At the top of the screen, {brf} is shown with {debt}. The “How it is calculated” box shows the calculation {loans} ÷ {area}.'
        }
      }
    },
    'boyta': {
      title: { sv: 'Boyta', en: 'Living area' },
      svTerm: 'boyta',
      aliases: ['boyta', 'husets totala boyta', 'living area', 'total living area'],
      general: {
        sv: 'Den del av huset som är bostäder, räknad i kvadratmeter. Ytor som butiker eller kontor räknas ofta för sig. Husets totala boyta är alla lägenheters yta tillsammans.',
        en: 'The part of the building used as homes, measured in square metres. Spaces such as shops or offices are often counted separately. The building’s total living area is the area of all the flats added together.'
      },
      context: {
        explain: {
          sv: 'Här används boytan för att räkna ut lån per m². I räkneexemplet är husets totala boyta {area}.',
          en: 'Here the living area is used to work out debt per m². In the worked example, the building’s total living area is {area}.'
        }
      }
    },
    'bolan': {
      title: { sv: 'Bolån', en: 'Mortgage' },
      svTerm: 'bolån',
      aliases: ['bolån', 'mortgage'],
      general: {
        sv: 'Ett lån som du själv tar, oftast hos en bank, för att kunna köpa bostaden. Du betalar ränta och amortering på det själv. Det är skilt från föreningens gemensamma lån.',
        en: 'A loan you take out yourself, usually from a bank, to be able to buy the home. You pay the interest and repayments on it yourself. It is separate from the association’s shared loans.'
      },
      context: {
        explain: {
          sv: 'Texten skiljer på två sorters lån. Lån per m² handlar om föreningens gemensamma lån. Ditt eget bolån syns inte på den här skärmen.',
          en: 'The text separates two kinds of loan. Debt per m² is about the association’s shared loans. Your own mortgage is not shown on this screen.'
        }
      }
    },
    'manadsavgift': {
      title: { sv: 'Avgift', en: 'Monthly fee' },
      svTerm: 'avgift, månadsavgift',
      aliases: ['avgift', 'avgiften', 'månadsavgift', 'monthly fee', 'fee'],
      general: {
        sv: 'Avgiften, eller månadsavgiften, är det du som medlem betalar till föreningen varje månad. Avgifterna är föreningens största inkomst och går till kostnader som räntor, drift och underhåll.',
        en: 'The fee, or monthly fee, is what you as a member pay the association every month. The fees are the association’s main income and pay for costs such as interest, running costs and maintenance.'
      },
      context: {
        explain: {
          sv: 'Raden säger att räntan på föreningens lån kan påverka avgiften. Den här skärmen visar inte hur mycket avgiften kan ändras.',
          en: 'The line says that the interest on the association’s loans can affect the fee. This screen does not show how much the fee could change.'
        }
      }
    },
    'arsredovisning': {
      title: { sv: 'Årsredovisning', en: 'Annual report' },
      svTerm: 'årsredovisning',
      aliases: ['årsredovisning', 'annual report'],
      general: {
        sv: 'En rapport som föreningen tar fram varje år om sin ekonomi, till exempel intäkter, kostnader och lån. Du kan be mäklaren eller föreningen om den.',
        en: 'A report the association produces every year about its finances, such as income, costs and loans. You can ask the estate agent or the association for it.'
      },
      context: {
        overview: {
          sv: 'Uppgifterna på den här skärmen kommer från en påhittad årsredovisning för 2025 för {brf}.',
          en: 'The figures on this screen come from a fictional 2025 annual report for {brf}.'
        }
      }
    },
    'nyckeltal': {
      title: { sv: 'Nyckeltal', en: 'Key figure' },
      svTerm: 'nyckeltal',
      aliases: ['nyckeltal', 'key figure', 'key figures'],
      general: {
        sv: 'Ett tal som sammanfattar en del av ekonomin och gör det lättare att jämföra. Ett nyckeltal ensamt ger inte hela bilden.',
        en: 'A number that sums up one part of the finances and makes comparison easier. One key figure on its own does not give the full picture.'
      },
      context: {
        overview: {
          sv: 'Under rubriken listas fyra nyckeltal. Än så länge finns en förklaring för lån per m². Förklaringar av de andra tre kommer snart.',
          en: 'Four key figures are listed under the heading. So far there is an explanation for debt per m². Explanations of the other three are coming soon.'
        }
      }
    },
    // Skärm 2 (bostaden): uppvärmning och tomt. Vilket ord som visas beror på bostaden.
    'fjarrvarme': {
      title: { sv: 'Fjärrvärme', en: 'District heating' },
      svTerm: 'fjärrvärme',
      aliases: ['fjärrvärme', 'district heating'],
      general: {
        sv: 'Ett vanligt sätt att värma upp hus i Sverige. Varmt vatten från ett värmeverk leds i rör under marken till husen i området. Föreningen köper värmen, och kostnaden betalas oftast genom månadsavgiften.',
        en: 'A common way to heat buildings in Sweden. Hot water from a heating plant is piped underground to the buildings in the area. The association buys the heat, and the cost is usually paid through the monthly fee.'
      },
      context: {
        property: {
          sv: 'Här står att {brf} har fjärrvärme. Vad värmen kostar föreningen kan du fråga mäklaren eller styrelsen om.',
          en: 'It says here that {brf} has district heating. You can ask the estate agent or the board what heating costs the association.'
        }
      }
    },
    'bergvarme': {
      title: { sv: 'Bergvärme', en: 'Ground-source heating' },
      svTerm: 'bergvärme',
      aliases: ['bergvärme', 'ground-source heating', 'ground source heating'],
      general: {
        sv: 'Ett sätt att värma upp huset med värme från berggrunden. En värmepump hämtar värmen genom ett djupt borrhål. Pumpen går på el och behöver skötas och så småningom bytas.',
        en: 'A way to heat the building with warmth from the bedrock. A heat pump collects the heat through a deep borehole. The pump runs on electricity and needs maintenance and, in time, replacing.'
      },
      context: {
        property: {
          sv: 'Här står att {brf} har bergvärme. Hur gammal värmepumpen är kan du fråga mäklaren eller styrelsen om.',
          en: 'It says here that {brf} has ground-source heating. You can ask the estate agent or the board how old the heat pump is.'
        }
      }
    },
    'frikopt': {
      title: { sv: 'Friköpt tomt', en: 'Land owned by the association' },
      svTerm: 'friköpt',
      aliases: ['friköpt', 'friköpt tomt', 'owned by the association'],
      general: {
        sv: 'Föreningen äger själv marken som huset står på. Då betalar föreningen ingen årlig avgift för att få använda marken.',
        en: 'The association owns the land the building stands on. That means the association pays no yearly charge to use the land.'
      },
      context: {
        property: {
          sv: 'Här står att tomten för {brf} är friköpt.',
          en: 'It says here that the land for {brf} is owned by the association.'
        }
      }
    },
    'tomtratt': {
      title: { sv: 'Tomträtt', en: 'Leasehold (tomträtt)' },
      svTerm: 'tomträtt',
      aliases: ['tomträtt', 'leasehold', 'leasehold (tomträtt)', 'tomträttsavgäld'],
      general: {
        sv: 'Någon annan, oftast kommunen, äger marken. Föreningen betalar en årlig avgift, tomträttsavgäld, för att få använda den. Avgälden räknas om med jämna mellanrum, ofta vart tionde eller tjugonde år, och kan då bli högre.',
        en: 'Someone else, usually the municipality, owns the land. The association pays a yearly charge, called tomträttsavgäld, to use it. The charge is reviewed at set intervals, often every ten or twenty years, and may then go up.'
      },
      context: {
        property: {
          sv: 'Här står att {brf} har tomträtt. När avgälden räknas om nästa gång kan du fråga mäklaren eller styrelsen om.',
          en: 'It says here that {brf} has a leasehold. You can ask the estate agent or the board when the charge is next reviewed.'
        }
      }
    }
  };

  const GLOSSARY = {
    'forening': {
      title: { sv: 'Bostadsrättsförening (BRF)', en: 'Housing association (BRF)' },
      svTerm: 'bostadsrättsförening, förening',
      aliases: ['bostadsrättsförening', 'förening', 'föreningen', 'föreningens', 'brf', 'housing association', 'association'],
      general: {
        sv: 'En bostadsrättsförening, BRF, äger huset. När du köper en bostadsrätt blir du medlem och får rätt att bo i en lägenhet. Medlemmarna delar på husets kostnader och lån.',
        en: 'A housing association, BRF, owns the building. When you buy a co-op flat you become a member and get the right to live in one flat. The members share the building’s costs and loans.'
      },
      context: {
        overview: { sv: '{brf} är föreningen som äger huset där bostaden ligger.', en: '{brf} is the association that owns the building the home is in.' },
        explain: { sv: '{brf} är föreningen som äger huset där bostaden ligger.', en: '{brf} is the association that owns the building the home is in.' }
      }
    },
    'lan': {
      title: { sv: 'Föreningens lån', en: 'The association’s loans' },
      svTerm: 'lån',
      aliases: ['lån', 'gemensamma lån', 'föreningens lån', 'loan', 'loans', 'debt', 'shared debt', 'borrowed'],
      general: {
        sv: 'Pengar som föreningen har lånat, oftast av en bank, till exempel för att bygga eller renovera huset. Räntor och amorteringar betalas med medlemmarnas avgifter.',
        en: 'Money the association has borrowed, usually from a bank, for example to build or renovate the building. Interest and repayments are paid with the members’ fees.'
      },
      context: {
        explain: { sv: 'I räkneexemplet är föreningens lån {loans}.', en: 'In the worked example, the association’s loans are {loans}.' },
        overview: { sv: 'Lån per m² på den här skärmen bygger på föreningens lån.', en: 'Debt per m² on this screen is based on the association’s loans.' }
      }
    },
    'renovering': {
      title: { sv: 'Renovering', en: 'Renovation' },
      svTerm: 'renovering',
      aliases: ['renovering', 'renoveringar', 'renovera', 'renovation', 'renovations', 'renovate'],
      general: {
        sv: 'Större arbeten som lagar eller byter ut delar av huset, till exempel rör, tak eller fönster. Stora renoveringar kan betalas med sparade pengar eller med nya lån.',
        en: 'Major work that repairs or replaces parts of the building, such as pipes, the roof or windows. Large renovations can be paid for with savings or with new loans.'
      },
      context: {
        explain: { sv: 'Skärmen påpekar att lån per m² inte visar om föreningen planerar renoveringar. Det kan du fråga mäklaren eller föreningen om.', en: 'The screen points out that debt per m² does not show whether the association is planning renovations. You can ask the estate agent or the association about that.' }
      }
    },
    'ranta': {
      title: { sv: 'Ränta', en: 'Interest rate' },
      svTerm: 'ränta',
      aliases: ['ränta', 'räntan', 'räntor', 'interest', 'interest rate', 'interest rates'],
      general: {
        sv: 'Det föreningen betalar banken för att få låna pengar. Om räntan går upp blir lånen dyrare för föreningen.',
        en: 'What the association pays the bank to borrow money. If the interest rate goes up, the loans cost the association more.'
      },
      context: {
        explain: { sv: 'Raden säger att räntan på föreningens lån kan ändras och påverka avgiften. Skärmen visar inte hur mycket.', en: 'The line says that the interest on the association’s loans can change and affect the fee. The screen does not show by how much.' }
      }
    },
    'underhall': {
      title: { sv: 'Underhåll', en: 'Maintenance' },
      svTerm: 'underhåll',
      aliases: ['underhåll', 'sparar till underhåll', 'sparande till underhåll', 'maintenance'],
      general: {
        sv: 'Arbete som behövs för att hålla huset i gott skick över tid, som att måla om eller byta slitna delar. Många föreningar sparar pengar varje år till framtida underhåll.',
        en: 'Work needed to keep the building in good condition over time, such as repainting or replacing worn parts. Many associations save money every year for future maintenance.'
      },
      context: {
        explain: { sv: 'Lån per m² visar inte hur mycket föreningen sparar till underhåll. Det kan du fråga mäklaren eller styrelsen om.', en: 'Debt per m² does not show how much the association saves for maintenance. You can ask the estate agent or the board about it.' },
        overview: { sv: 'Sparande till underhåll finns i listan. Förklaringen kommer snart.', en: 'Savings for maintenance are in the list. The explanation is coming soon.' }
      }
    },
    'skick': {
      title: { sv: 'Husets skick', en: 'The building’s condition' },
      svTerm: 'skick',
      aliases: ['skick', 'ålder och skick', 'husets ålder', 'husets ålder och skick', 'condition', 'age and condition'],
      general: {
        sv: 'Hur bra huset mår: om delar är nya eller slitna och om något behöver lagas snart.',
        en: 'How well the building is doing: whether parts are new or worn, and whether something needs repairing soon.'
      },
      context: {
        explain: { sv: 'Skärmen säger att om lånenivån passar föreningen beror bland annat på husets ålder och skick. Appen bedömer inte det.', en: 'The screen says that whether the debt level suits the association depends partly on the building’s age and condition. The app does not judge that.' }
      }
    },
    'radgivning': {
      title: { sv: 'Ekonomisk rådgivning', en: 'Financial advice' },
      svTerm: 'ekonomisk rådgivning',
      aliases: ['ekonomiska råd', 'ekonomiskt råd', 'ekonomisk rådgivning', 'rådgivning', 'financial advice', 'advice'],
      general: {
        sv: 'Personliga råd om vad du bör göra med dina pengar, till exempel om du ska köpa en viss bostad. Appen ger inga sådana råd. Den förklarar bara ord och siffror.',
        en: 'Personal advice on what you should do with your money, for example whether to buy a particular home. The app gives no such advice. It only explains words and figures.'
      }
    },
    'bedomning': {
      title: { sv: 'Bedömning', en: 'Assessment' },
      svTerm: 'bedömning',
      aliases: ['bedömning', 'bedömer', 'bedöma', 'assessment', 'assess', 'judge'],
      general: {
        sv: 'Att avgöra om något är bra eller dåligt. Appen bedömer inte föreningen, den förklarar vad uppgifterna betyder.',
        en: 'Deciding whether something is good or bad. The app does not assess the association; it explains what the figures mean.'
      }
    },
    'maklare': {
      title: { sv: 'Mäklare', en: 'Estate agent' },
      svTerm: 'mäklare',
      aliases: ['mäklare', 'mäklaren', 'fastighetsmäklare', 'estate agent'],
      general: {
        sv: 'Fastighetsmäklaren säljer bostaden åt säljaren. Mäklaren kan ofta ge dig föreningens årsredovisning och svara på frågor om huset.',
        en: 'The estate agent sells the home on behalf of the seller. The agent can often give you the association’s annual report and answer questions about the building.'
      }
    },
    'forhallande': {
      title: { sv: 'I förhållande till', en: 'In relation to' },
      svTerm: 'i förhållande till',
      aliases: ['i förhållande till', 'förhållande', 'in relation to', 'compared with'],
      general: {
        sv: 'Jämfört med. Man ställer två saker mot varandra för att kunna jämföra dem.',
        en: 'Compared with. Two things are set against each other so they can be compared.'
      },
      context: {
        explain: { sv: 'Här jämförs föreningens lån med husets totala boyta. Därför räknas lånen om till kronor per kvadratmeter.', en: 'Here the association’s loans are compared with the building’s total living area. That is why the loans are converted into kronor per square metre.' }
      }
    }
  };

  const ENTRIES = { ...TERMS, ...GLOSSARY };

  const UI = {
    sv: {
      action: 'Förklara med AI',
      badge: 'Förskrivet svar · inte från AI',
      noMatchBadge: 'Inget förskrivet svar',
      aiBadge: 'Svar från AI · kan innehålla fel',
      general: 'Vad betyder det?',
      context: 'På den här skärmen',
      advice: 'Ingen ekonomisk rådgivning.',
      aiFooter: 'Ingen ekonomisk rådgivning.',
      close: 'Stäng förklaringen',
      dialog: 'Förklaring',
      svTerm: '',
      nearest: 'Närmaste förskrivna svar:',
      noMatch: 'Det finns inget förskrivet svar för just de här orden, och svar från AI är inte tillgängliga just nu.',
      noMatchTip: 'Prova ett understruket ord eller ett enstaka ord. Du kan också fråga mäklaren eller föreningen.',
      hoverHint: 'Markera ett ord för att fråga AI',
      ctxHint: 'Högerklicka igen för webbläsarens meny',
      tooLong: 'Markera högst 8 ord för att fråga',
      loading: 'Hämtar förklaring …',
      errorTitle: 'Förklaringen kunde inte hämtas',
      retry: 'Försök igen',
      errors: {
        network: 'Ingen kontakt med servern. Kontrollera anslutningen och försök igen.',
        timeout: 'Svaret dröjde för länge. Försök igen.',
        rate_limited: 'Många frågor på kort tid. Vänta en minut och försök igen.',
        refused: 'AI-tjänsten kunde inte svara på just den här markeringen. Prova ett annat ord.',
        bad_request: 'Markeringen kunde inte skickas. Markera ett kortare ord eller uttryck.',
        default: 'AI-tjänsten svarade inte som den skulle. Försök igen om en stund.'
      }
    },
    en: {
      action: 'Explain with AI',
      badge: 'Pre-written answer · not from AI',
      noMatchBadge: 'No pre-written answer',
      aiBadge: 'Answer from AI · may contain mistakes',
      general: 'What does it mean?',
      context: 'On this screen',
      advice: 'Not financial advice.',
      aiFooter: 'Not financial advice.',
      close: 'Close explanation',
      dialog: 'Explanation',
      svTerm: 'Swedish term:',
      nearest: 'Closest pre-written answer:',
      noMatch: 'There is no pre-written answer for these exact words, and answers from AI are not available right now.',
      noMatchTip: 'Try an underlined word or a single word. You can also ask the estate agent or the association.',
      hoverHint: 'Select a word to ask AI',
      ctxHint: 'Right-click again for the browser menu',
      tooLong: 'Select at most 8 words to ask',
      loading: 'Getting the explanation …',
      errorTitle: 'The explanation could not be loaded',
      retry: 'Try again',
      errors: {
        network: 'No connection to the server. Check your connection and try again.',
        timeout: 'The answer took too long. Try again.',
        rate_limited: 'Many questions in a short time. Wait a minute and try again.',
        refused: 'The AI service could not answer this selection. Try another word.',
        bad_request: 'The selection could not be sent. Select a shorter word or phrase.',
        default: 'The AI service did not respond as expected. Try again in a moment.'
      }
    }
  };

  // Kontext med den aktuella bostadens påhittade siffror ({brf}, {debt}, {loans}, {area}).
  function fillCtx(s) {
    const p = window.bk && window.bk.property;
    if (!s || !p) return s;
    const f = window.bkData.fmt;
    return s.replace(/{brf}/g, p.brf).replace(/{debt}/g, f.perSqm(p.debtPerSqm))
      .replace(/{loans}/g, f.kr(p.loans)).replace(/{area}/g, f.sqm(p.totalArea));
  }

  const MAX_CHARS = 80, MAX_WORDS = 8;

  // Språket skärmen visar just nu: ett enda val, SV / EN i sidhuvudet (i18n.js sätter <html lang>).
  const currentLang = () => (document.documentElement.lang === 'en' ? 'en' : 'sv');

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Håll ihop siffror och enheter ("2 400 m²", "12 000 000 kr") så att de inte bryts över två rader.
  const nb = s => s.replace(/(\d) (?=\d{3}\b|kr\b|m²)/g, '$1 ').replace(/ per m²/g, ' per m²');
  const clean = s => s.replace(/\s+/g, ' ').trim();
  const quote = (text, lang) => lang === 'en' ? `“${text}”` : `”${text}”`;

  // ---------- Matcha en markering mot de förskrivna svaren ----------
  const norm = s => s.normalize('NFC').toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ')
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}²]+$/gu, '').trim();
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Bästa träff: exakt ord (även böjt, t.ex. "boytan"), annars ett känt ord inuti markeringen,
  // annars ett känt uttryck som innehåller markeringen. exact=false betyder "närmaste svar".
  function findEntry(text) {
    const sel = norm(text);
    if (!sel) return null;
    let best = null;
    for (const [key, entry] of Object.entries(ENTRIES)) {
      for (const raw of entry.aliases) {
        const alias = norm(raw);
        let score = 0;
        if (sel === alias) score = 2000 + alias.length;
        else if (new RegExp(`(^|[^\\p{L}])${reEsc(alias)}\\p{L}{0,3}($|[^\\p{L}])`, 'u').test(sel)) {
          score = alias.length + (sel.length <= alias.length + 3 ? 1000 : 0);
        } else if (sel.length >= 4 && new RegExp(`(^|[^\\p{L}])${reEsc(sel)}($|[^\\p{L}])`, 'u').test(alias)) {
          score = sel.length - 0.5;
        }
        if (score > (best ? best.score : 0)) best = { key, score, exact: score >= 1000 };
      }
    }
    return best;
  }

  // ---------- Popover ----------
  const pop = document.createElement('div');
  pop.id = 'term-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-modal', 'false');
  // overflow-anchor:none – webbläsarens "scroll anchoring" ska inte välja popovern som ankare.
  pop.className = 'absolute z-50 [overflow-anchor:none]';

  // state.kind: 'term' (understruket ord) | 'selection' (fri markering)
  // state.mode: 'action' | 'too-long' | 'loading' | 'answer' | 'error'
  let state = null;
  let reqSeq = 0;
  // 'unknown' tills servern har svarat en gång; 'off' = ingen AI-tjänst, 'on' = AI-tjänst finns.
  let live = location.protocol === 'file:' ? 'off' : 'unknown';

  const bounds = () => ({
    top: document.querySelector('header').getBoundingClientRect().bottom + 8,
    bottom: document.querySelector('body > div > nav').getBoundingClientRect().top - 8,
    main: document.querySelector('main').getBoundingClientRect()
  });

  const anchorRect = () => {
    if (state.range) {
      const r = state.range.getBoundingClientRect();
      if (r.width || r.height) return r;
    }
    return (state.el || state.block).getBoundingClientRect();
  };

  function scrollPage(by) {
    const before = window.scrollY;
    window.scrollBy({ top: by, behavior: 'instant' });
    const moved = window.scrollY - before;
    if (moved) state.autoScroll = { by: (state.autoScroll?.by || 0) + moved, at: window.scrollY };
  }

  // Placera under ordet, annars ovanför – aldrig över ordet och aldrig utanför skärmen.
  function place() {
    if (!state) return;
    // På mobil ligger telefonens egen markeringsmeny ovanför och handtagen precis under markeringen.
    const gap = state.touch ? 30 : 8, edge = 12;
    let b = bounds();
    const minLeft = b.main.left + edge, maxRight = b.main.right - edge;
    const card = pop.querySelector('[data-card]');
    const wide = !['action', 'too-long'].includes(state.mode);

    // Flytta in till vänster först, sedan bredd: annars sticker den tillfälligt ut till höger
    // och mobilens visningsyta justerar scrollen.
    pop.style.left = minLeft + window.scrollX + 'px';
    // Mät från överkanten av det synliga området: en gammal position längre ner kan annars göra
    // sidan tillfälligt längre, och när den krymper igen hoppar scrollen.
    pop.style.top = window.scrollY + 'px';
    pop.style.width = wide ? Math.min(340, maxRight - minLeft) + 'px' : '';
    if (card) card.style.maxHeight = '';
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;

    let r = anchorRect();
    let below = b.bottom - (r.bottom + gap);
    let above = (r.top - gap) - b.top;
    let side, limit = null;

    if (h <= below) side = 'below';
    else if (h <= above) side = 'above';
    else {
      // Får inte plats hel på någon sida. Räcker den större sidan till en bekväm ruta,
      // krymp rutan och låt texten i den scrolla. Annars: scrolla sidan så att ordet hamnar
      // precis under sidhuvudet, och lägg rutan under.
      const comfy = Math.min(h, 300);
      if (Math.max(below, above) < comfy) {
        scrollPage(r.top - b.top - 8);
        b = bounds();
        r = anchorRect();
        below = b.bottom - (r.bottom + gap);
        above = (r.top - gap) - b.top;
      }
      side = below >= above ? 'below' : 'above';
      limit = Math.max(120, side === 'below' ? below : above);
    }

    if (limit && card) card.style.maxHeight = limit + 'px';
    const hh = pop.offsetHeight;
    const top = side === 'below' ? r.bottom + gap : r.top - gap - hh;

    let left = r.left + r.width / 2 - w / 2;
    left = Math.max(minLeft, Math.min(left, maxRight - w));
    pop.style.left = left + window.scrollX + 'px';
    pop.style.top = top + window.scrollY + 'px';
  }

  // Lägg rutan direkt efter textblocket, så att tabbordningen blir naturlig.
  function mount(block) {
    if (pop.previousElementSibling !== block) block.insertAdjacentElement('afterend', pop);
  }

  // Markerad text som förklaras: visas med en ljusgrön markering även när webbläsarens
  // egen markering försvinner (CSS Custom Highlight API där den finns).
  const canHighlight = !!(window.CSS && CSS.highlights && window.Highlight);
  function setHighlight(range) {
    if (!canHighlight) return;
    if (range) CSS.highlights.set('ask-ai', new Highlight(range));
    else CSS.highlights.delete('ask-ai');
  }

  // ---------- Rendering ----------
  function actionButton(t) {
    return `<button type="button" data-ask aria-label="${esc(t.action)}${state.kind === 'selection' ? ': ' + esc(state.text) : ''}" class="inline-flex items-center gap-1.5 h-11 pl-3.5 pr-4 rounded-full bg-ink text-white text-label-lg shadow-[0_8px_24px_rgba(30,36,33,0.18)] hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
        <span class="material-symbols-outlined text-[18px] text-brand-mint" aria-hidden="true">auto_awesome</span>${esc(t.action)}
      </button>`;
  }

  function renderAction() {
    const t = UI[state.lang];
    pop.setAttribute('aria-label', `${t.dialog}: ${state.kind === 'term' ? TERMS[state.key].title[state.lang] : state.text}`);
    pop.removeAttribute('aria-labelledby');
    if (state.mode === 'too-long') {
      pop.innerHTML = `<p role="status" class="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white border border-line text-label text-muted shadow-[0_8px_24px_rgba(30,36,33,0.12)]">
          <span class="material-symbols-outlined text-[16px] text-birch-ink" aria-hidden="true">info</span>${esc(t.tooLong)}</p>`;
      return;
    }
    pop.innerHTML = `<div class="flex flex-col items-center gap-1.5">${actionButton(t)}${state.ctx
      ? `<span class="text-label-sm text-muted bg-white/95 border border-line rounded-full px-2.5 py-0.5">${esc(t.ctxHint)}</span>` : ''}</div>`;
    const btn = pop.querySelector('[data-ask]');
    // Musklick på knappen får inte ta bort markeringen innan klicket hinner fram.
    btn.addEventListener('mousedown', e => e.preventDefault());
    btn.addEventListener('click', openAnswer);
  }

  function header(t, badge, badgeTone, title, extra = '') {
    const tone = badgeTone === 'ai' ? 'text-brand bg-sage-soft' : 'text-birch-ink bg-birch-soft';
    const icon = badgeTone === 'ai' ? 'auto_awesome' : 'menu_book';
    return `<div class="px-4 pt-3 flex flex-col gap-1.5 shrink-0">
        <div class="flex items-start justify-between gap-2">
          ${badge ? `<span class="mt-2 inline-flex items-center gap-1 text-label-sm ${tone} px-2 py-0.5 rounded-full"><span class="material-symbols-outlined text-[13px]" aria-hidden="true">${icon}</span>${esc(badge)}</span>` : '<span></span>'}
          <button type="button" data-close aria-label="${esc(t.close)}" class="-mr-2 w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-muted hover:bg-badge focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
            <span class="material-symbols-outlined text-[22px]" aria-hidden="true">close</span>
          </button>
        </div>
        <h2 id="term-pop-title" tabindex="-1" class="text-h3 text-ink outline-none -mt-1 break-words">${esc(title)}</h2>
        ${extra}
      </div>`;
  }

  function sections(t, general, context) {
    return `<div>
          <p class="text-label-sm font-semibold text-brand">${t.general}</p>
          <p class="text-body text-ink mt-1">${nb(esc(general))}</p>
        </div>
        ${context ? `<div class="bg-sand rounded p-2.5">
          <p class="inline-flex items-center gap-1 text-label-sm font-semibold text-birch-ink"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">apartment</span>${t.context}</p>
          <p class="text-body-sm text-ink mt-1">${nb(esc(context))}</p>
        </div>` : ''}`;
  }

  const card = (inner, footer, busy = false) =>
    `<div data-card ${busy ? 'aria-busy="true"' : ''} class="bg-white border border-line rounded-lg flex flex-col overflow-hidden shadow-[0_8px_24px_rgba(30,36,33,0.14)]">
      ${inner}
      ${footer ? `<p class="px-4 py-2.5 border-t border-line text-label-sm text-muted shrink-0">${esc(footer)}</p>` : ''}
    </div>`;

  const body = html => `<div data-body class="px-4 pt-2.5 pb-3 flex flex-col gap-2.5 min-h-0 overflow-y-auto overscroll-contain">${html}</div>`;

  function svTermLine(t, entry) {
    return state.lang === 'en' && entry ? `<p class="text-label-sm text-muted -mt-1">${t.svTerm} <span lang="sv" class="font-semibold text-ink">${esc(entry.svTerm)}</span></p>` : '';
  }

  function renderCard() {
    const { lang, mode } = state;
    const t = UI[lang];
    pop.removeAttribute('aria-label');
    pop.setAttribute('aria-labelledby', 'term-pop-title');
    // Först vänster, sedan bredd (se place()).
    const b = bounds();
    pop.style.left = b.main.left + 12 + window.scrollX + 'px';
    pop.style.width = Math.min(340, b.main.width - 24) + 'px';

    let html;
    if (state.kind === 'term') {
      const entry = TERMS[state.key];
      html = card(header(t, t.badge, 'pre', entry.title[lang], svTermLine(t, entry)) +
        body(sections(t, entry.general[lang], fillCtx(entry.context?.[SCREEN]?.[lang]))), t.advice);
    } else if (mode === 'loading') {
      html = card(header(t, '', '', quote(state.text, lang)) + body(`
          <p role="status" class="inline-flex items-center gap-2 text-body-sm text-muted">
            <span class="material-symbols-outlined text-[18px] text-brand animate-spin" aria-hidden="true">progress_activity</span>${esc(t.loading)}</p>
          <div class="flex flex-col gap-2" aria-hidden="true">
            <span class="h-3 rounded bg-badge animate-pulse"></span>
            <span class="h-3 w-11/12 rounded bg-badge animate-pulse"></span>
            <span class="h-3 w-2/3 rounded bg-badge animate-pulse"></span>
          </div>`), '', true);
    } else if (mode === 'error') {
      html = card(header(t, '', '', t.errorTitle, `<p class="text-label-sm text-muted -mt-1">${esc(quote(state.text, lang))}</p>`) + body(`
          <p role="alert" class="inline-flex items-start gap-2 text-body text-ink">
            <span class="material-symbols-outlined text-[20px] text-birch-ink shrink-0" aria-hidden="true">error</span>${esc(t.errors[state.error] || t.errors.default)}</p>
          <button type="button" data-retry class="self-start inline-flex items-center gap-1.5 h-11 px-4 rounded bg-brand hover:bg-brand-dark text-white text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>${esc(t.retry)}</button>`), '');
    } else if (state.ai) {
      const a = state.ai;
      html = card(header(t, t.aiBadge, 'ai', a.title || quote(state.text, lang)) +
        body(sections(t, a.general, a.context)), t.aiFooter);
    } else {
      // Förskrivet prototypsvar (ingen AI-tjänst kopplad).
      const m = state.match;
      const entry = m && ENTRIES[m.key];
      if (entry) {
        const nearest = m.exact ? '' : `<p class="text-label-sm text-muted -mt-1">${t.nearest} <span class="font-semibold text-ink">${esc(entry.title[lang])}</span></p>`;
        html = card(header(t, t.badge, 'pre', quote(state.text, lang), nearest + svTermLine(t, entry)) +
          body(sections(t, entry.general[lang], fillCtx(entry.context?.[SCREEN]?.[lang]))), t.advice);
      } else {
        html = card(header(t, t.noMatchBadge, 'pre', quote(state.text, lang)) + body(`
            <p class="text-body text-ink">${esc(t.noMatch)}</p>
            <p class="text-body-sm text-muted">${esc(t.noMatchTip)}</p>`), t.advice);
      }
    }
    pop.innerHTML = html;
    pop.querySelector('[data-close]').addEventListener('click', () => close(true));
    pop.querySelector('[data-retry]')?.addEventListener('click', () => requestExplanation(true));
  }

  // ---------- Öppna / stäng ----------
  function openTermAction(el, { focus = false } = {}) {
    closeQuietly();
    const key = el.dataset.term;
    if (!TERMS[key]) return;
    state = { kind: 'term', mode: 'action', el, key, lang: currentLang() };
    el.setAttribute('aria-expanded', 'false');
    pop.setAttribute('lang', state.lang);
    renderAction();
    mount(el.closest('li, p, h2') || el.parentElement);
    place();
    if (focus) pop.querySelector('[data-ask]').focus({ preventScroll: true });
  }

  function openSelectionAction(range, block, text, { touch = false, ctx = false, focus = false } = {}) {
    closeQuietly();
    const tooLong = text.length > MAX_CHARS || text.split(' ').length > MAX_WORDS;
    state = { kind: 'selection', mode: tooLong ? 'too-long' : 'action', range, block, text, touch, ctx, lang: currentLang() };
    pop.setAttribute('lang', state.lang);
    renderAction();
    mount(block);
    place();
    if (focus && !tooLong) pop.querySelector('[data-ask]').focus({ preventScroll: true });
  }

  function openAnswer() {
    if (!state) return;
    if (state.kind === 'term') {
      state.mode = 'answer';
      state.el.setAttribute('aria-expanded', 'true');
      renderCard();
      place();
      pop.querySelector('#term-pop-title').focus({ preventScroll: true });
      return;
    }
    // Fri markering: släpp webbläsarens markering (och mobilens markeringsmeny) men visa
    // fortfarande vilka ord som förklaras.
    setHighlight(state.range);
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) sel.removeAllRanges();
    requestExplanation(true);
  }

  // Texten runt markeringen, utan ikonnamn (Material Symbols är text, t.ex. "savings").
  function blockText(block) {
    const copy = block.cloneNode(true);
    copy.querySelectorAll('.material-symbols-outlined, [aria-hidden="true"]').forEach(n => n.remove());
    return clean(copy.textContent).slice(0, 600);
  }

  function showPrewritten(s) {
    s.mode = 'answer';
    s.ai = null;
    s.match = findEntry(s.text);
  }

  async function requestExplanation(moveFocus) {
    const s = state;
    if (!s || s.kind !== 'selection') return;
    const id = ++reqSeq;
    s.req = id;
    s.mode = 'loading';
    s.error = null;
    rerender(moveFocus);

    if (live === 'off') {
      showPrewritten(s);
      return rerender(moveFocus);
    }

    const ctrl = new AbortController();
    s.abort = ctrl;
    const timer = setTimeout(() => ctrl.abort(), 25000);
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: s.text, lang: s.lang, screen: SCREEN, property: window.bk?.property?.id, context: blockText(s.block) }),
        signal: ctrl.signal
      });
      const data = await res.json().catch(() => ({}));
      if (state !== s || s.req !== id) return;
      // Ingen AI-tjänst: servern saknar nyckel (503 not_configured), eller sidan körs utan
      // prototypens server (404/405). Visa förskrivet svar och fråga inte igen den här gången.
      if ((res.status === 503 && data.error === 'not_configured') || res.status === 404 || res.status === 405) {
        live = 'off';
        showPrewritten(s);
      } else if (res.ok && data.source === 'ai') {
        live = 'on';
        s.mode = 'answer';
        s.ai = data;
      } else {
        s.mode = 'error';
        s.error = data.error || 'default';
      }
    } catch (err) {
      if (state !== s || s.req !== id) return;
      s.mode = 'error';
      s.error = err.name === 'AbortError' ? 'timeout' : 'network';
    } finally {
      clearTimeout(timer);
    }
    rerender(moveFocus);
  }

  // Rita om och behåll fokus i rutan (rubriken, eller "Försök igen" vid fel).
  function rerender(moveFocus) {
    if (!state) return;
    const hadFocus = moveFocus || pop.contains(document.activeElement);
    renderCard();
    place();
    if (hadFocus) (pop.querySelector('[data-retry]') || pop.querySelector('#term-pop-title')).focus({ preventScroll: true });
  }

  // Stäng utan att flytta något (t.ex. när ett annat ord trycks eller man trycker utanför).
  function closeQuietly() {
    if (state) {
      state.el?.removeAttribute('aria-expanded');
      state.abort?.abort();
    }
    state = null;
    setHighlight(null);
    pop.remove();
  }

  // Stäng och fortsätt läsa på samma ställe: fokus tillbaka till ordet.
  function close(restoreFocus) {
    if (!state) return;
    const { el, autoScroll } = state;
    closeQuietly();
    // Om rutan fick sidan att flytta sig, och läsaren inte har scrollat själv, flytta tillbaka.
    if (autoScroll && Math.abs(window.scrollY - autoScroll.at) < 2) window.scrollBy({ top: -autoScroll.by, behavior: 'instant' });
    if (restoreFocus && el) el.focus({ preventScroll: true });
  }

  // ---------- Understrukna ord (genvägar) ----------
  const hasSelection = () => { const s = window.getSelection(); return !!(s && !s.isCollapsed && s.toString().trim()); };

  document.querySelectorAll('[data-term]').forEach(el => {
    el.setAttribute('aria-haspopup', 'dialog');
    el.addEventListener('click', () => {
      if (hasSelection()) return; // markerat text – då gäller markeringen
      if (state && state.el === el) return; // redan öppen för det här ordet
      openTermAction(el);
    });
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTermAction(el, { focus: true }); }
    });
  });

  // ---------- Fri markering ----------
  const blocks = [...document.querySelectorAll('[data-ask-ai]')];
  const elementOf = node => (node.nodeType === 1 ? node : node.parentElement);
  function blockFor(range) {
    const a = elementOf(range.startContainer)?.closest('[data-ask-ai]');
    const b = elementOf(range.endContainer)?.closest('[data-ask-ai]');
    return a && a === b ? a : null;
  }

  let selTimer = null, pointerDown = false, lastPointer = 'mouse', downInPop = false;

  function checkSelection() {
    if (pointerDown && lastPointer === 'mouse') return; // musen drar fortfarande
    const sel = window.getSelection();
    const text = sel && sel.rangeCount ? clean(sel.toString()) : '';
    if (!text) {
      // Markeringen togs bort: stäng en knapp som hörde till den (men inte ett öppet svar).
      if (state && state.kind === 'selection' && ['action', 'too-long'].includes(state.mode) && !downInPop) closeQuietly();
      return;
    }
    const range = sel.getRangeAt(0);
    const block = blockFor(range);
    if (!block) return;
    if (state && state.kind === 'selection' && state.text === text && state.block === block) return;
    openSelectionAction(range.cloneRange(), block, text, { touch: lastPointer !== 'mouse' });
  }

  const scheduleCheck = ms => { clearTimeout(selTimer); selTimer = setTimeout(checkSelection, ms); };
  // Mobil: vänta tills fingret har släppt och handtagen står still.
  document.addEventListener('selectionchange', () => scheduleCheck(lastPointer === 'mouse' ? 150 : 450));
  document.addEventListener('pointerup', () => {
    pointerDown = false;
    if (lastPointer === 'mouse') scheduleCheck(10);
  });

  // Högerklick på ett ord i ett textblock: markera ordet och visa samma knapp.
  // Ett andra högerklick ger webbläsarens vanliga meny. Utanför textblocken rörs menyn aldrig.
  function wordRangeAt(x, y, block) {
    let node = null, offset = 0;
    if (document.caretPositionFromPoint) {
      const p = document.caretPositionFromPoint(x, y);
      if (p) { node = p.offsetNode; offset = p.offset; }
    } else if (document.caretRangeFromPoint) {
      const r = document.caretRangeFromPoint(x, y);
      if (r) { node = r.startContainer; offset = r.startOffset; }
    }
    if (!node || node.nodeType !== 3 || !block.contains(node)) return null;
    const seg = new Intl.Segmenter(currentLang(), { granularity: 'word' });
    for (const s of seg.segment(node.data)) {
      if (!s.isWordLike || offset < s.index || offset > s.index + s.segment.length) continue;
      const range = document.createRange();
      range.setStart(node, s.index);
      range.setEnd(node, s.index + s.segment.length);
      const r = range.getBoundingClientRect();
      if (x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2) return range;
    }
    return null;
  }

  document.addEventListener('contextmenu', e => {
    if (state && state.kind === 'selection' && state.ctx && state.mode === 'action') {
      closeQuietly(); // andra högerklicket: låt webbläsarens meny öppnas
      return;
    }
    const block = e.target.closest?.('[data-ask-ai]');
    if (!block) return;
    // Mobilens långtryck ska ge telefonens egen markering, inte den här menyn.
    const type = e.pointerType || lastPointer;
    if (type === 'touch' || type === 'pen') return;
    const keyboard = e.button !== 2 && e.clientX === 0 && e.clientY === 0;
    const sel = window.getSelection();
    let range = null;
    if (sel.rangeCount && !sel.isCollapsed && blockFor(sel.getRangeAt(0)) === block) {
      range = sel.getRangeAt(0).cloneRange();
    } else if (!keyboard) {
      range = wordRangeAt(e.clientX, e.clientY, block);
      if (range) { sel.removeAllRanges(); sel.addRange(range); range = range.cloneRange(); }
    }
    const text = range ? clean(range.toString()) : '';
    if (!text) return; // inget ord under pekaren: vanlig meny
    e.preventDefault();
    clearTimeout(selTimer);
    openSelectionAction(range, block, text, { ctx: true, focus: keyboard });
  });

  // ---------- Diskret tips när musen är över ett textblock (bara dator) ----------
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const hint = document.createElement('div');
  hint.setAttribute('aria-hidden', 'true');
  hint.className = 'absolute z-40 pointer-events-none inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ink/90 text-white text-label-sm shadow-[0_4px_12px_rgba(30,36,33,0.16)] whitespace-nowrap transition-opacity duration-150 opacity-0';
  let hintTimer = null, hintBlock = null;

  function moveHint(e) {
    const main = document.querySelector('main').getBoundingClientRect();
    const w = hint.offsetWidth;
    const x = Math.min(e.clientX + 14, main.right - 8 - w);
    hint.style.left = x + window.scrollX + 'px';
    hint.style.top = e.clientY + 22 + window.scrollY + 'px';
  }
  function showHint(e) {
    if (state || hasSelection() || pointerDown) return;
    hint.innerHTML = `<span class="material-symbols-outlined text-[14px] text-brand-mint" aria-hidden="true">auto_awesome</span>${esc(UI[currentLang()].hoverHint)}`;
    if (!hint.isConnected) document.body.appendChild(hint);
    moveHint(e);
    hint.classList.remove('opacity-0');
  }
  function hideHint() {
    clearTimeout(hintTimer);
    hintBlock = null;
    hint.classList.add('opacity-0');
  }

  blocks.forEach(block => {
    block.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || !canHover.matches) return;
      hintBlock = block;
      clearTimeout(hintTimer);
      hintTimer = setTimeout(() => { if (hintBlock === block) showHint(e); }, 300);
    });
    block.addEventListener('pointermove', e => {
      if (hintBlock !== block) return;
      if (!hint.classList.contains('opacity-0')) moveHint(e);
      else { clearTimeout(hintTimer); hintTimer = setTimeout(() => { if (hintBlock === block) showHint(e); }, 300); }
    });
    block.addEventListener('pointerleave', hideHint);
  });

  // ---------- Byte av språk i sidhuvudet ----------
  // Rutan stannar öppen och visas på det nya språket, vid samma ord. Texten på skärmen byts på
  // plats (i18n.js), så ett understruket ord är samma element som förut.
  document.addEventListener('bk:langchange', () => {
    hideHint();
    if (!state) return;
    const lang = currentLang();
    if (state.lang === lang) return;
    state.lang = lang;
    pop.setAttribute('lang', lang);

    if (state.kind === 'term') {
      if (state.mode === 'answer') renderCard(); else renderAction();
      return place();
    }

    // Fri markering. Var texten översatt finns de markerade orden inte kvar: förankra rutan
    // i textblocket i stället. (Svensk originaltext översätts inte, där står markeringen kvar.)
    const intact = state.range && clean(state.range.toString()) === state.text;
    if (!intact) {
      state.range = null;
      setHighlight(null);
      // En knapp för en markering som inte längre finns hjälper ingen.
      if (['action', 'too-long'].includes(state.mode)) return closeQuietly();
    }
    if (['action', 'too-long'].includes(state.mode)) { renderAction(); return place(); }
    // Förskrivna svar finns på båda språken. Svar från AI hämtas på nytt på det nya språket.
    if (state.mode === 'answer' && !state.ai) { renderCard(); return place(); }
    state.abort?.abort();
    requestExplanation(false);
  });

  // ---------- Stäng: Esc, tryck utanför ----------
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && state) { e.preventDefault(); close(true); }
  });
  document.addEventListener('pointerdown', e => {
    pointerDown = true;
    lastPointer = e.pointerType || 'mouse';
    downInPop = pop.contains(e.target);
    hideHint();
    if (e.button === 2) return; // högerklick hanteras av contextmenu
    if (!state || downInPop || (state.el && state.el.contains(e.target))) return;
    // Språkvalet i sidhuvudet stänger inte rutan: den byter språk (se bk:langchange).
    if (e.target.closest?.('[data-lang-group="app"]')) return;
    closeQuietly();
  });
  window.addEventListener('resize', place);
})();
