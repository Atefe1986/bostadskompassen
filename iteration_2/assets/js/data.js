// Påhittad demodata för prototypen. Orterna och områdena finns på riktigt, men bostäderna,
// adresserna, föreningarna, priserna, avgifterna och siffrorna ur "påhittad årsredovisning 2025"
// är uppfunna. De beskriver ingen riktig bostad eller förening. Laddas av sidorna (window.bkData)
// och av server.mjs (globalThis.bkData), så att AI-tjänsten, om den kopplas på, får samma fakta.
(() => {
  const NBSP = ' ';
  const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);

  const PROPERTIES = [
    {
      id: 'kolvattengatan-11',
      tenure: 'bostadsratt',
      street: 'Kölvattengatan 11',
      city: 'Göteborg',
      district: { sv: 'Majorna', en: 'Majorna' },
      aliases: ['Gothenburg'],
      brf: 'BRF Kölvattnet',
      rooms: 2, size: 54, floor: 2, floors: 4, lift: false,
      price: 4350000, fee: 3180,
      built: 1938, flats: 28, heating: 'fjarrvarme', land: 'frikopt',
      debtPerSqm: 4200, loans: 8820000, totalArea: 2100,
      photo: { list: 'assets/img/vardagsrum-sok.jpg', detail: 'assets/img/vardagsrum-detalj.jpg', count: 14 },
      alt: {
        list: { sv: 'Ljust vardagsrum med stora fönster och trägolv', en: 'Bright living room with large windows and a wooden floor' },
        detail: { sv: 'Vardagsrum med ekgolv, soffa och bokhylla', en: 'Living room with an oak floor, a sofa and a bookshelf' }
      }
    },
    {
      id: 'ronnbarsgangen-6',
      tenure: 'bostadsratt',
      street: 'Rönnbärsgången 6',
      city: 'Uppsala',
      district: { sv: 'Luthagen', en: 'Luthagen' },
      aliases: [],
      brf: 'BRF Rönnbäret',
      rooms: 3, size: 74, floor: 1, floors: 3, lift: false,
      price: 3950000, fee: 4650,
      built: 1987, flats: 42, heating: 'fjarrvarme', land: 'tomtratt',
      debtPerSqm: 9800, loans: 32340000, totalArea: 3300,
      photo: null
    },
    {
      id: 'valnotsgangen-3',
      tenure: 'bostadsratt',
      street: 'Valnötsgången 3',
      city: 'Malmö',
      district: { sv: 'Möllevången', en: 'Möllevången' },
      aliases: [],
      brf: 'BRF Valnöten',
      rooms: 1, size: 34, floor: 5, floors: 6, lift: true,
      price: 1790000, fee: 2290,
      built: 2014, flats: 36, heating: 'bergvarme', land: 'frikopt',
      debtPerSqm: 11800, loans: 28320000, totalArea: 2400,
      photo: null
    },
    {
      id: 'stensotavagen-18',
      tenure: 'bostadsratt',
      street: 'Stensötavägen 18',
      city: 'Umeå',
      district: { sv: 'Ålidhem', en: 'Ålidhem' },
      aliases: [],
      brf: 'BRF Stensötan',
      rooms: 4, size: 92, floor: 2, floors: 3, lift: false,
      price: 2450000, fee: 5900,
      built: 1972, flats: 60, heating: 'fjarrvarme', land: 'frikopt',
      debtPerSqm: 2900, loans: 15660000, totalArea: 5400,
      photo: null
    }
  ];

  // Bostäder från en tidigare version av demon. Sparade frågor och bokmärken kan peka på dem.
  // De visas märkta som "tidigare demo" och kopplas aldrig till de nya bostäderna.
  const RETIRED = {
    'exempelvagen-12': 'Exempelvägen 12',
    'pahittegatan-3': 'Påhittegatan 3',
    'modellgrand-7': 'Modellgränd 7'
  };
  const retiredName = id => RETIRED[id] || null;

  // "Stabila BRF" i prototypen: ett enda, öppet redovisat villkor på påhittade siffror.
  // Det är ingen bedömning av föreningen.
  const STABLE_MAX_DEBT = 6000;

  const HEATING = {
    fjarrvarme: { sv: 'Fjärrvärme', en: 'District heating' },
    bergvarme: { sv: 'Bergvärme', en: 'Ground-source heating' }
  };
  const LAND = {
    frikopt: { sv: 'Friköpt', en: 'Owned by the association' },
    tomtratt: { sv: 'Tomträtt', en: 'Leasehold (tomträtt)' }
  };

  // Ämnen för frågor, med ett förslag som användaren kan ändra.
  const TOPICS = {
    'lan-per-kvm': {
      label: { sv: 'Lån per m²', en: 'Debt per m²' },
      about: { sv: 'lån per m²', en: 'debt per m²' },
      suggestion: {
        sv: 'Hur ser föreningens plan ut för att hantera sina lån, och finns det något som kan påverka månadsavgiften?',
        en: 'How does the association plan to manage its loans, and is there anything that could affect the monthly fee?'
      }
    },
    avgift: {
      label: { sv: 'Månadsavgift', en: 'Monthly fee' },
      about: { sv: 'månadsavgiften', en: 'the monthly fee' },
      suggestion: {
        sv: 'Finns det planer på att ändra månadsavgiften, och hur har den ändrats de senaste åren?',
        en: 'Are there any plans to change the monthly fee, and how has it changed in recent years?'
      }
    },
    underhall: {
      label: { sv: 'Underhåll och renoveringar', en: 'Maintenance and renovations' },
      about: { sv: 'underhåll och renoveringar', en: 'maintenance and renovations' },
      suggestion: {
        sv: 'Vilka större renoveringar planerar föreningen de närmaste åren, och hur ska de betalas?',
        en: 'Which larger renovations is the association planning in the next few years, and how will they be paid for?'
      }
    },
    fastigheten: {
      label: { sv: 'Uppvärmning och tomt', en: 'Heating and land' },
      about: { sv: 'uppvärmning och tomt', en: 'heating and land' },
      suggestion: {
        sv: 'Vad kostar uppvärmningen föreningen, och finns det kostnader för tomten som kan ändras?',
        en: 'What does heating cost the association, and are there any costs for the land that could change?'
      }
    },
    annat: {
      label: { sv: 'Annat', en: 'Other' },
      about: { sv: 'bostaden eller föreningen', en: 'the home or the association' },
      suggestion: null
    }
  };

  const STATUSES = {
    'to-ask': { sv: 'Att fråga', en: 'To ask' },
    asked: { sv: 'Frågat', en: 'Asked' },
    answered: { sv: 'Fått svar', en: 'Got an answer' }
  };

  const byId = id => PROPERTIES.find(p => p.id === id) || null;

  const fmt = {
    num,
    kr: n => `${num(n)}${NBSP}kr`,
    fee: (n, lang) => `${num(n)}${NBSP}kr/${lang === 'en' ? 'month' : 'mån'}`,
    perSqm: n => `${num(n)}${NBSP}kr/m²`,
    sqm: n => `${num(n)}${NBSP}m²`,
    rooms: (n, lang) => lang === 'en' ? `${n}${NBSP}${n === 1 ? 'room' : 'rooms'}` : `${n}${NBSP}rum`,
    date: (iso, lang) => new Date(iso).toLocaleDateString(lang === 'en' ? 'en-GB' : 'sv-SE', { day: 'numeric', month: 'short', year: 'numeric' })
  };

  const api = { PROPERTIES, RETIRED, retiredName, STABLE_MAX_DEBT, HEATING, LAND, TOPICS, STATUSES, byId, fmt };
  if (typeof window !== 'undefined') window.bkData = api;
  globalThis.bkData = api;
})();
