// Påhittade exempeluppgifter för prototypen. Inga riktiga bostäder, föreningar eller dokument.
// Allt här är uppfunnet för att visa flödet: adresser, föreningar, priser, avgifter och siffror
// ur "Påhittad årsredovisning 2025". Laddas av sidorna (window.bkData) och av server.mjs
// (globalThis.bkData), så att AI-tjänsten, om den kopplas på, får samma påhittade fakta.
(() => {
  const NBSP = ' ';
  const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);

  const PROPERTIES = [
    {
      id: 'exempelvagen-12',
      tenure: 'bostadsratt',
      street: 'Exempelvägen 12',
      city: 'Teststad',
      district: { sv: 'Teststad centralt', en: 'Central Teststad' },
      brf: 'BRF Exempelgläntan',
      rooms: 2, size: 54, floor: 3, floors: 5, lift: true,
      price: 3800000, fee: 3200,
      built: 1964, flats: 32, heating: 'fjarrvarme', land: 'frikopt',
      debtPerSqm: 5000, loans: 12000000, totalArea: 2400,
      photo: { list: 'assets/img/vardagsrum-sok.jpg', detail: 'assets/img/vardagsrum-detalj.jpg', count: 14 },
      alt: {
        list: { sv: 'Ljust vardagsrum med stora fönster och trägolv', en: 'Bright living room with large windows and a wooden floor' },
        detail: { sv: 'Vardagsrum med ekgolv, soffa och bokhylla', en: 'Living room with an oak floor, a sofa and a bookshelf' }
      }
    },
    {
      id: 'pahittegatan-3',
      tenure: 'bostadsratt',
      street: 'Påhittegatan 3',
      city: 'Teststad',
      district: { sv: 'Teststad norra', en: 'North Teststad' },
      brf: 'BRF Testlunden',
      rooms: 3, size: 71, floor: 1, floors: 4, lift: false,
      price: 4450000, fee: 4150,
      built: 1987, flats: 48, heating: 'fjarrvarme', land: 'tomtratt',
      debtPerSqm: 9500, loans: 34200000, totalArea: 3600,
      photo: null
    },
    {
      id: 'modellgrand-7',
      tenure: 'bostadsratt',
      street: 'Modellgränd 7',
      city: 'Teststad',
      district: { sv: 'Teststad södra', en: 'South Teststad' },
      brf: 'BRF Provhuset',
      rooms: 1, size: 36, floor: 5, floors: 6, lift: true,
      price: 2150000, fee: 2450,
      built: 2012, flats: 24, heating: 'bergvarme', land: 'frikopt',
      debtPerSqm: 3000, loans: 4800000, totalArea: 1600,
      photo: null
    }
  ];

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

  const api = { PROPERTIES, STABLE_MAX_DEBT, HEATING, LAND, TOPICS, STATUSES, byId, fmt };
  if (typeof window !== 'undefined') window.bkData = api;
  globalThis.bkData = api;
})();
