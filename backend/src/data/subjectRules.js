/**
 * Wortliste für die Klassifikation: Jede Regel zeigt auf eine OpenAlex-Kategorie
 * (Subfield-ID, bei allgemeinen Begriffen Field-ID). Das Icon ergibt sich daraus über
 * subjectIcons.json.
 */

/**
 * Fach- und Themenbereiche. Die erste passende Regel gewinnt, daher stehen
 * spezifische Begriffe vor allgemeinen ("Technische Informatik" vor "Informatik",
 * "Landwirtschaft" vor "Wirtschaft", "Quantenmechanik" vor "Mechanik").
 *
 * Alle Begriffe sind bereits normalisiert (klein, ä -> ae, ß -> ss, Satzzeichen -> Leerzeichen):
 * - keywords: Teilwort-Treffer, auch Wortstämme ("programmier" trifft "Programmierung")
 * - words: nur als ganzes Wort, für Kürzel und kurze Begriffe ("ki" soll nicht "Kinder" treffen)
 */
export const SUBJECT_RULES = [
  // --- Informatik: spezifische Teilgebiete --------------------------------------------------
  {
    area: 'Technische Informatik & Rechnerarchitektur',
    category: 1708,
    keywords: [
      'technische informatik', 'computer engineering', 'rechnerarchitektur', 'computer architecture',
      'rechnerorganisation', 'betriebssystem', 'operating system', 'hardware', 'embedded', 'eingebettete',
      'digitaltechnik', 'digital design', 'mikrocontroller', 'microcontroller', 'mikroprozessor',
    ],
    words: ['tin', 'ti', 'os'],
  },
  {
    area: 'IT-Sicherheit & Kryptographie',
    category: 1705,
    keywords: [
      'it sicherheit', 'informationssicherheit', 'cybersecurity', 'cyber security', 'security', 'kryptograph',
      'kryptograf', 'cryptograph', 'datenschutz', 'data protection', 'privacy', 'penetration testing',
    ],
    words: ['its', 'sec'],
  },
  {
    area: 'Künstliche Intelligenz & Data Science',
    category: 1702,
    keywords: [
      'kuenstliche intelligenz', 'artificial intelligence', 'machine learning', 'maschinelles lernen',
      'deep learning', 'neuronale netz', 'neural network', 'data science', 'data mining', 'computer vision',
      'bildverarbeitung', 'image processing', 'sprachverarbeitung', 'natural language processing',
      'text mining', 'process mining',
    ],
    words: ['ki', 'ai', 'ml', 'nlp'],
  },
  {
    area: 'Robotik',
    category: 2207,
    keywords: ['robot', 'autonome systeme', 'autonomous systems'],
  },
  {
    area: 'Datenbanken & Informationssysteme',
    category: 1710,
    keywords: [
      'datenbank', 'database', 'sql', 'datenmanagement', 'data management', 'informationssystem',
      'information system', 'big data', 'data warehouse',
    ],
    words: ['db', 'dbs', 'dbis'],
  },
  {
    area: 'Cloud & DevOps',
    category: 1705,
    keywords: ['cloud', 'devops', 'virtualisierung', 'virtualization'],
  },
  {
    area: 'Rechnernetze & verteilte Systeme',
    category: 1705,
    keywords: [
      'rechnernetz', 'computer network', 'netzwerk', 'network', 'verteilte systeme', 'distributed system',
      'kommunikationsnetz', 'internet of things', 'internettechnolog',
    ],
    words: ['iot', 'rn'],
  },
  {
    area: 'Webentwicklung',
    category: 1712,
    keywords: [
      'webentwicklung', 'web development', 'webtechnolog', 'web technolog', 'web engineering',
      'webprogrammierung', 'web programming', 'webanwendung', 'web application', 'frontend', 'backend',
    ],
    words: ['web', 'html', 'css'],
  },
  {
    area: 'Mobile Anwendungen',
    category: 1712,
    keywords: [
      'mobile app', 'appentwicklung', 'app entwicklung', 'app development', 'mobile computing',
      'mobile development', 'mobile anwendung', 'android',
    ],
    words: ['app', 'apps', 'ios'],
  },
  {
    area: 'Spieleentwicklung & Computergrafik',
    category: 1704,
    keywords: [
      'spieleentwicklung', 'game development', 'game design', 'gamedesign', 'games', 'gaming',
      'computergrafik', 'computer graphics',
    ],
  },
  {
    area: 'Virtuelle & erweiterte Realität',
    category: 1704,
    keywords: ['virtual reality', 'augmented reality', 'mixed reality', 'virtuelle realitaet', 'erweiterte realitaet'],
    words: ['vr', 'ar', 'xr'],
  },
  {
    area: 'Mensch-Computer-Interaktion & UX',
    category: 1709,
    keywords: [
      'mensch computer interaktion', 'human computer interaction', 'usability', 'user experience',
      'user interface', 'interaktionsdesign', 'interaction design',
    ],
    words: ['ux', 'ui', 'hci', 'mci'],
  },
  {
    area: 'Softwareentwicklung',
    category: 1712,
    keywords: ['softwareentwicklung', 'software development', 'anwendungsentwicklung', 'application development'],
  },
  {
    area: 'Softwaretechnik',
    category: 1712,
    keywords: [
      'softwaretechnik', 'software engineering',
      'softwarearchitektur', 'software architecture', 'softwarequalitaet', 'software quality',
      'softwaretest', 'software testing', 'versionsverwaltung',
    ],
    words: ['se', 'swt'],
  },
  {
    area: 'Algorithmen & Theoretische Informatik',
    category: 1703,
    keywords: [
      'algorithm', 'datenstrukturen', 'data structures', 'theoretische informatik',
      'theoretical computer science', 'berechenbarkeit', 'computability', 'komplexitaetstheorie',
      'complexity theory', 'automatentheorie', 'automata', 'formale sprachen', 'formal languages',
      'compilerbau', 'compiler',
    ],
    words: ['aud', 'algo'],
  },
  {
    area: 'Programmierung',
    category: 1712,
    keywords: [
      'programmier', 'programming', 'coding', 'java', 'python', 'javascript', 'typescript', 'kotlin',
      'objektorientiert', 'object oriented', 'skriptsprache', 'scripting',
    ],
    words: ['prog', 'oop', 'php', 'cpp'],
  },
  {
    area: 'Bioinformatik',
    category: 1312,
    keywords: ['bioinformatik', 'bioinformatics', 'computational biology'],
  },
  {
    area: 'Geoinformatik & Vermessung',
    category: 3305,
    keywords: [
      'geoinformatik', 'geoinformation', 'geoinformatics', 'geodaesie', 'geodesy', 'vermessung',
      'surveying', 'kartographie', 'kartografie', 'cartography', 'fernerkundung', 'remote sensing',
    ],
    words: ['gis'],
  },

  // --- Finanzen vor Mathematik ("Financial Analysis"), Mathematik vor "Informatik" -------------
  {
    area: 'Finanzen & Banken',
    category: 2003,
    keywords: [
      'finanz', 'financ', 'financial', 'invest', 'bankwesen', 'banking', 'kapitalmarkt',
      'capital market', 'boerse', 'versicherung', 'insurance', 'risikomanagement', 'risk management',
    ],
    words: ['bank', 'fin'],
  },
  {
    area: 'Statistik & Stochastik',
    category: 2613,
    keywords: [
      'statisti', 'stochasti', 'wahrscheinlichkeit', 'probability', 'datenanalyse', 'data analysis',
      'data analytics', 'oekonometri', 'econometric', 'biometrie', 'regression', 'zeitreihen', 'time series',
      'empirische', 'quantitative methoden', 'quantitative methods',
    ],
    words: ['sta', 'stat', 'stats'],
  },
  {
    area: 'Numerik & Optimierung',
    category: 2612,
    keywords: [
      'numerik', 'numerische', 'numerical', 'wissenschaftliches rechnen', 'scientific computing',
      'optimierung', 'optimization', 'operations research',
    ],
    words: ['num'],
  },
  {
    area: 'Geometrie & Topologie',
    category: 2608,
    keywords: ['geometr', 'topolog'],
  },
  {
    area: 'Algebra & Zahlentheorie',
    category: 2602,
    keywords: ['algebra', 'zahlentheorie', 'number theory'],
  },
  {
    area: 'Differentialgleichungen',
    category: 2604,
    keywords: ['differentialgleichung', 'differential equation'],
  },
  {
    area: 'Diskrete Mathematik & Graphentheorie',
    category: 2607,
    keywords: ['diskrete', 'discrete', 'graphentheorie', 'graph theory', 'mengenlehre', 'set theory', 'kombinatorik', 'combinatoric'],
  },
  {
    area: 'Mathematik',
    category: 26,
    keywords: [
      'mathe', 'analysis', 'lineare', 'calculus', 'funktionentheorie', 'logik', 'spieltheorie', 'game theory',
    ],
    words: ['mat', 'math', 'maths', 'logic'],
  },


  // --- Recht (früh: "Medizinrecht", "Umweltrecht", "Wirtschaftsrecht", "IT-Recht") ------------
  {
    area: 'Kriminologie & Polizei',
    category: 3312,
    keywords: ['kriminolog', 'criminolog', 'kriminalistik', 'forensi', 'polizei', 'police'],
  },
  {
    area: 'Rechtswissenschaft',
    category: 3308,
    keywords: [
      'recht', 'jura', 'jurist', 'legal', 'gesetz', 'verfassung', 'constitution', 'jurisprudence',
      'compliance',
    ],
    words: ['law', 'laws', 'jur', 'llb', 'llm'],
  },

  // --- Informatik allgemein (nach Mathematik und Recht; Bibliothek vor dem Stamm "informat") --
  {
    area: 'Bibliotheks- und Informationswissenschaft',
    category: 3309,
    keywords: ['bibliothek', 'library', 'informationswissenschaft', 'information science', 'archivwissenschaft', 'dokumentation'],
  },
  {
    area: 'Software',
    category: 1712,
    keywords: ['software'],
  },
  {
    area: 'Informatik',
    category: 17,
    keywords: [
      'informat', 'computer science', 'digitalisierung', 'digital transformation',
    ],
    words: ['inf', 'info', 'cs', 'wi', 'it'],
  },

  // --- Natur- und Geowissenschaften: spezifische Teilgebiete ----------------------------------
  {
    area: 'Geophysik',
    category: 1908,
    keywords: ['geophysi'],
  },
  {
    area: 'Mineralogie & Petrologie',
    category: 1906,
    keywords: ['mineralog', 'petrolog'],
  },
  {
    area: 'Geologie',
    category: 1907,
    keywords: ['geolog'],
  },
  {
    area: 'Geologie & Geowissenschaften',
    category: 19,
    keywords: [ 'geowissenschaft', 'geoscience', 'bergbau', 'mining',
    ],
  },
  {
    area: 'Meteorologie & Klima',
    category: 1902,
    keywords: ['meteorolog', 'wetter', 'weather', 'klimatolog', 'climatolog', 'atmosphaer', 'atmospher'],
  },
  {
    area: 'Meeres- und Fischereiwissenschaft',
    category: 1104,
    keywords: [
      'meereskunde', 'meeresbiologie', 'oceanograph', 'ozeanograph', 'marine', 'fischerei', 'fisheries',
      'aquakultur', 'aquaculture',
    ],
  },
  {
    area: 'Astronomie & Astrophysik',
    category: 3103,
    keywords: ['astronom', 'astrophysi', 'kosmolog', 'cosmolog', 'planetolog'],
  },
  {
    area: 'Luft- und Raumfahrt',
    category: 2202,
    keywords: [
      'luft und raumfahrt', 'raumfahrt', 'aerospace', 'luftfahrt', 'aviation', 'aeronautic', 'flugzeug',
      'aircraft', 'aerodynami', 'raketen',
    ],
  },
  {
    area: 'Verfahrenstechnik',
    category: 15,
    keywords: [
      'verfahrenstechnik', 'process engineering', 'chemieingenieur', 'chemical engineering',
      'bioverfahrenstechnik', 'bioprocess',
    ],
  },
  {
    area: 'Genetik',
    category: 1311,
    keywords: ['genetik', 'genetic', 'gentechnik', 'genom'],
  },
  {
    area: 'Molekularbiologie',
    category: 1312,
    keywords: ['molekularbiolog', 'molecular biology'],
  },
  {
    area: 'Biotechnologie',
    category: 1305,
    keywords: ['biotechnolog', 'biotechnology'],
  },
  {
    area: 'Biochemie',
    category: 1303,
    keywords: ['biochemi'],
  },
  {
    area: 'Biochemie, Genetik & Biotechnologie',
    category: 13,
    keywords: [
    ],
  },
  {
    area: 'Toxikologie',
    category: 3005,
    keywords: ['toxikolog', 'toxicolog'],
  },
  {
    area: 'Pharmazie & Pharmakologie',
    category: 30,
    keywords: ['pharma', 'arzneimittel', 'toxicolog'],
  },
  {
    area: 'Zellbiologie',
    category: 1307,
    keywords: ['zellbiolog', 'cell biology'],
  },
  {
    area: 'Immunologie',
    category: 2403,
    keywords: ['immunolog'],
  },
  {
    area: 'Virologie',
    category: 2406,
    keywords: ['virolog'],
  },
  {
    area: 'Mikrobiologie & Zellbiologie',
    category: 24,
    keywords: [ 'histolog', 'hygiene',
    ],
  },
  {
    area: 'Neurowissenschaften',
    category: 28,
    keywords: ['neuro'],
  },
  {
    area: 'Tiermedizin & Zoologie',
    category: 1103,
    keywords: ['tiermedizin', 'veterinaer', 'veterinary', 'zoolog', 'tierbiolog', 'tierhaltung', 'animal science', 'ethologie'],
  },
  {
    area: 'Botanik & Gartenbau',
    category: 1110,
    keywords: ['botan', 'pflanzenbiolog', 'pflanzenwissenschaft', 'plant science', 'gartenbau', 'horticulture'],
  },
  {
    area: 'Landwirtschaft & Agrarwissenschaft',
    category: 1102,
    keywords: ['landwirtschaft', 'agrar', 'agricultur', 'agronom', 'ackerbau', 'pflanzenbau', 'nutztier', 'weinbau', 'viticulture'],
  },
  {
    area: 'Forstwissenschaft',
    category: 1107,
    keywords: ['forst', 'forestry', 'forest', 'waldbau', 'holzwirtschaft'],
  },
  {
    area: 'Ernährung & Lebensmittel',
    category: 1106,
    keywords: [
      'ernaehr', 'nutrition', 'diaetetik', 'dietetics', 'oecotrophologie', 'oekotrophologie',
      'lebensmittel', 'food', 'brauwesen', 'brewing',
    ],
  },
  {
    area: 'Werkstofftechnik (Maschinenbau)',
    category: 2211,
    keywords: ['werkstofftechnik', 'materials engineering'],
  },
  {
    area: 'Kunststoffe & Polymere',
    category: 2507,
    keywords: ['kunststoff', 'polymer'],
  },
  {
    area: 'Metalle',
    category: 2506,
    keywords: ['metallurg'],
  },
  {
    area: 'Werkstoffe & Materialwissenschaft',
    category: 25,
    keywords: [
      'werkstoff', 'materialwissenschaft', 'materials science', 'material science', 'nanotechnolog',
    ],
  },
  {
    area: 'Anorganische Chemie',
    category: 1604,
    keywords: ['anorganisch', 'anorganische', 'inorganic'],
  },
  {
    area: 'Organische Chemie',
    category: 1605,
    keywords: ['organische chemie', 'organischen chemie', 'organic chemistry'],
  },
  {
    area: 'Analytische Chemie',
    category: 1602,
    keywords: ['analytische chemie', 'analytischen chemie', 'analytical chemistry', 'instrumentelle analytik'],
  },
  {
    area: 'Physikalische Chemie',
    category: 1606,
    keywords: ['physikalische chemie', 'physikalischen chemie', 'physical chemistry'],
  },
  {
    area: 'Elektrochemie',
    category: 1603,
    keywords: ['elektrochemi', 'electrochemi'],
  },
  {
    area: 'Spektroskopie',
    category: 1607,
    keywords: ['spektroskop', 'spectroscop'],
  },
  {
    area: 'Chemie',
    category: 16,
    keywords: ['chemi'],
    words: ['che', 'chem'],
  },
  {
    area: 'Quanten-, Kern- und Teilchenphysik',
    category: 3106,
    keywords: ['quanten', 'quantum', 'kernphysik', 'nuclear', 'teilchen', 'particle', 'mechanik der teilchen'],
  },
  {
    area: 'Optik & Photonik',
    category: 3107,
    keywords: ['optik', 'optic', 'photoni', 'laser'],
  },
  {
    area: 'Thermodynamik',
    category: 1507,
    keywords: ['thermodynami', 'waermelehre', 'waermeuebertragung', 'heat transfer'],
  },
  {
    area: 'Strömungsmechanik & Hydraulik',
    category: 2206,
    keywords: ['stroemung', 'fluid', 'hydraulik', 'hydraulics', 'hydromechani'],
  },
  {
    area: 'Wasserwirtschaft & Hydrologie',
    category: 2312,
    keywords: ['wasserwirtschaft', 'water', 'wasserbau', 'hydrolog', 'abwasser', 'siedlungswasser'],
  },

  // --- Medizin & Gesundheit -------------------------------------------------------------------
  {
    area: 'Medizintechnik',
    category: 2204,
    keywords: [
      'biomechan', 'medizintechnik', 'biomedical engineering', 'biomedizinische technik', 'medical technology',
    ],
  },
  {
    area: 'Kieferorthopädie',
    category: 3505,
    keywords: ['kieferorthopaed', 'orthodont'],
  },
  {
    area: 'Zahnmedizin',
    category: 35,
    keywords: ['zahnmedizin', 'zahnheilkunde', 'dentistry', 'dental', 'orthodont'],
  },
  {
    area: 'Anatomie & Physiologie',
    category: 2702,
    keywords: ['anatomi', 'anatomy', 'orthopaed', 'orthoped'],
  },
  {
    area: 'Notfall- und Rettungsmedizin',
    category: 2711,
    keywords: ['notfall', 'emergency', 'rettungs', 'paramedic', 'erste hilfe', 'first aid', 'intensivmedizin'],
  },
  {
    area: 'Physiologie & Kardiologie',
    category: 2737,
    keywords: ['physiolog', 'kardiolog', 'cardiolog', 'herz kreislauf', 'cardiovascular'],
  },
  {
    area: 'Geriatrie',
    category: 2717,
    keywords: ['geriatri'],
  },
  {
    area: 'Pflege',
    category: 29,
    keywords: ['pflege', 'nursing', 'krankenpflege', 'altenpflege', 'palliativ'],
    words: ['care'],
  },
  {
    area: 'Therapie & Rehabilitation',
    category: 2742,
    keywords: [
      'physiotherapie', 'physiotherapy', 'ergotherapie', 'occupational therapy', 'logopaedie',
      'speech therapy', 'rehabilitation', 'therapiewissenschaft',
    ],
    words: ['reha'],
  },
  {
    area: 'Sozialpsychologie',
    category: 3207,
    keywords: ['sozialpsych', 'social psych'],
  },
  {
    area: 'Entwicklungs- & Pädagogische Psychologie',
    category: 3204,
    keywords: ['entwicklungspsych', 'developmental psych', 'paedagogische psych', 'educational psych'],
  },
  {
    area: 'Klinische Psychologie',
    category: 3203,
    keywords: ['klinische psych', 'clinical psych', 'psychopatholog', 'psychotherap', 'psychiatr'],
  },
  {
    area: 'Kognitive Psychologie',
    category: 3205,
    keywords: ['kognition', 'kognitive psych', 'cognitive psych'],
  },
  {
    area: 'Arbeits- & Organisationspsychologie',
    category: 3202,
    keywords: ['arbeitspsych', 'organisationspsych', 'wirtschaftspsych'],
  },
  {
    area: 'Psychologie',
    category: 32,
    keywords: ['psycholog', 'cognitive', 'cognition'],
    words: ['psy'],
  },
  {
    area: 'Sport',
    category: 2732,
    keywords: [
      'sportwissenschaft', 'sport science', 'sportmedizin', 'sportmanagement', 'sportpaedagogik',
      'sportpsycholog', 'sportoekonomi', 'bewegungswissenschaft', 'trainingswissenschaft',
      'trainingslehre', 'kinesiolog', 'leichtathletik', 'fitness', 'physical education',
    ],
    words: ['sport', 'sports', 'spo'],
  },
  {
    area: 'Anästhesiologie',
    category: 2703,
    keywords: ['anaesthes', 'anesthes'],
  },
  {
    area: 'Chirurgie',
    category: 2746,
    keywords: ['chirurg', 'surger'],
  },
  {
    area: 'Kinderheilkunde',
    category: 2735,
    keywords: ['paediatri', 'pediatric', 'kinderheilkunde'],
  },
  {
    area: 'Pathologie',
    category: 2734,
    keywords: ['patholog'],
  },
  {
    area: 'Epidemiologie',
    category: 2713,
    keywords: ['epidemiolog'],
  },
  {
    area: 'Innere Medizin',
    category: 2724,
    keywords: ['innere medizin', 'internal medicine'],
  },
  {
    area: 'Gesundheitswesen & Public Health',
    category: 2739,
    keywords: ['gesundheit'],
  },
  {
    area: 'Medizin & Gesundheit',
    category: 27,
    keywords: [
      'medizin', 'medic', 'klini', 'clinic', 'health', 'diagnosti',
    ],
    words: ['med'],
  },

  // --- Ingenieurwesen -------------------------------------------------------------------------
  {
    area: 'Nachrichtentechnik & Telekommunikation',
    category: 1711,
    keywords: [
      'nachrichtentechnik', 'telekommunikation', 'telecommunication', 'communications engineering',
      'hochfrequenz', 'funktechnik', 'mobilfunk', 'signalverarbeitung', 'signal processing',
    ],
  },
  {
    area: 'Akustik & Tontechnik',
    category: 3102,
    keywords: ['akusti', 'acoustic', 'tontechnik', 'audio', 'sound'],
  },
  {
    area: 'Erneuerbare Energien',
    category: 2105,
    keywords: ['erneuerbare', 'renewable', 'solar', 'photovolta', 'windenergie', 'wind energy', 'regenerative'],
  },
  {
    area: 'Elektronik & Mikroelektronik',
    category: 2208,
    keywords: ['elektroni', 'electronic', 'mikroelektronik', 'halbleiter', 'semiconductor', 'schaltung', 'circuit'],
  },
  {
    area: 'Elektrotechnik & Energietechnik',
    category: 2208,
    keywords: [
      'elektrotechnik', 'electrical engineering', 'elektro', 'electric', 'energietechnik',
      'energy engineering', 'energie', 'energy', 'leistungselektron', 'power systems',
    ],
    words: ['ete', 'eti', 'et', 'ee'],
  },
  {
    area: 'Regelungstechnik & Automatisierung',
    category: 2207,
    keywords: [
      'regelungstechnik', 'control engineering', 'control theory', 'control systems', 'automatisierung',
      'automation', 'steuerung', 'mechatronik', 'mechatronics', 'messtechnik', 'measurement', 'sensorik',
    ],
    words: ['rt'],
  },
  {
    area: 'Fahrzeugtechnik',
    category: 2203,
    keywords: ['fahrzeug', 'vehicle', 'automotive', 'kraftfahrzeug', 'verbrennungsmotor', 'antriebstechnik', 'elektromobil'],
  },
  {
    area: 'Qualitätsmanagement',
    category: 2213,
    keywords: ['qualitaetsmanagement', 'quality management', 'qualitaetssicherung', 'quality assurance'],
    words: ['qm'],
  },
  {
    area: 'Produktion & Wirtschaftsingenieurwesen',
    category: 2209,
    keywords: [
      'fertigung', 'manufacturing', 'produktionstechnik', 'produktionswirtschaft', 'produktionsplanung',
      'produktionsmanagement', 'production engineering', 'production management', 'industrial engineering',
      'wirtschaftsingenieur', 'fabrikplanung', 'lean management', 'industrie 4',
    ],
  },
  {
    area: 'Technisches Zeichnen & CAD',
    category: 1704,
    keywords: ['technisches zeichnen', 'technical drawing', 'darstellende geometrie', 'konstruktionslehre'],
    words: ['cad'],
  },
  {
    area: 'Bauingenieurwesen',
    category: 2205,
    keywords: [
      'bauingenieur', 'civil engineering', 'bauwesen', 'bauwerk', 'baustatik', 'tiefbau', 'hochbau', 'bautechnik',
      'bauphysik', 'baubetrieb', 'construction', 'stahlbau', 'massivbau', 'geotechnik',
    ],
  },
  {
    area: 'Architektur & Stadtplanung',
    category: 2216,
    keywords: [
      'architekt', 'architect', 'staedtebau', 'stadtplanung', 'urban', 'raumplanung', 'regional planning',
      'innenarchitektur', 'interior design', 'baukunst',
    ],
    words: ['arch'],
  },
  {
    area: 'Logistik & Verkehr',
    category: 3313,
    keywords: [
      'logisti', 'supply chain', 'lieferkette', 'transport', 'verkehr', 'traffic',
      'materialfluss', 'beschaffung', 'procurement',
    ],
    words: ['scm'],
  },
  {
    area: 'Maschinenbau & Technische Mechanik',
    category: 2210,
    keywords: [
      'maschinenbau', 'mechanical engineering', 'maschinenelement', 'machine elements', 'konstruktion',
      'technische mechanik', 'engineering mechanics', 'mechani', 'statik', 'festigkeitslehre',
      'kinematik', 'kinematics', 'getriebe', 'tribolog',
    ],
    words: ['mb', 'mech'],
  },

  // --- Naturwissenschaften allgemein (nach den Spezialgebieten) --------------------------------
  {
    area: 'Physik',
    category: 31,
    keywords: ['physi', 'elektrodynami', 'electrodynami'],
    words: ['phy', 'phys'],
  },
  {
    area: 'Biologie',
    category: 1100,
    keywords: ['biolog', 'life science', 'lebenswissenschaft', 'evolution', 'oekosystem'],
    words: ['bio'],
  },
  {
    area: 'Ökologie',
    category: 2303,
    keywords: ['oekolog', 'ecolog'],
  },
  {
    area: 'Klimawandel',
    category: 2306,
    keywords: ['klima', 'climate'],
  },
  {
    area: 'Naturschutz',
    category: 2309,
    keywords: ['naturschutz', 'conservation'],
  },
  {
    area: 'Umwelt & Nachhaltigkeit',
    category: 23,
    keywords: [ 'umwelt', 'environment', 'nachhaltig', 'sustainab', 'biodiversit', 'kreislaufwirtschaft', 'circular economy',
    ],
  },

  // --- Theologie, Philosophie, Geschichte, Politik --------------------------------------------
  {
    area: 'Theologie & Religionswissenschaft',
    category: 1212,
    keywords: [
      'theolog', 'religi', 'bibel', 'biblis', 'biblic', 'kirche', 'church', 'islamwissenschaft',
      'islamic studies', 'judaistik', 'jewish studies', 'christentum', 'christianity', 'exegese',
    ],
  },
  {
    area: 'Philosophie & Ethik',
    category: 1211,
    keywords: [
      'philosoph', 'ethik', 'ethic', 'erkenntnistheorie', 'epistemolog', 'metaphysi', 'aestheti',
    ],
    words: ['phi', 'phil'],
  },
  {
    area: 'Kunst & Kunstgeschichte',
    category: 1213,
    keywords: [
      'kunstgeschichte', 'kunstwissenschaft', 'art history', 'bildende kunst', 'fine arts', 'malerei',
      'painting', 'kunst', 'zeichnen', 'drawing', 'bildhauer', 'sculpture',
    ],
    words: ['art', 'arts'],
  },
  {
    area: 'Archäologie',
    category: 1204,
    keywords: ['archaeolog', 'archeolog', 'altertum', 'antike', 'antiquity', 'classical studies', 'aegyptolog'],
  },
  {
    area: 'Geschichte',
    category: 1202,
    keywords: ['geschicht', 'histor', 'mittelalter', 'medieval'],
    words: ['hist'],
  },
  {
    area: 'Politik & Verwaltung',
    category: 3320,
    keywords: [
      'politi', 'politolog', 'internationale beziehungen', 'international relations', 'verwaltung',
      'public administration', 'staatswissenschaft', 'europastudien', 'european studies', 'governance',
      'public policy', 'diplomat',
    ],
    words: ['pol'],
  },

  // --- Soziales & Bildung ---------------------------------------------------------------------
  {
    area: 'Soziale Arbeit',
    category: 3312,
    keywords: ['soziale arbeit', 'social work', 'sozialarbeit', 'sozialpaedagog', 'diakonie', 'heilpaedagog'],
  },
  {
    area: 'Kindheitspädagogik',
    category: 3304,
    keywords: [
      'kindheit', 'childhood', 'fruehpaedagog', 'fruehkindlich', 'elementarpaedagog', 'early education',
    ],
    words: ['kita'],
  },
  {
    area: 'Pädagogik & Lehramt',
    category: 3304,
    keywords: [
      'paedagog', 'pedagog', 'didakti', 'didactic', 'bildungswissenschaft', 'erziehungswissenschaft',
      'education', 'lehramt', 'teaching', 'unterricht', 'schulpaedagog', 'erwachsenenbildung', 'bildung',
    ],
  },
  {
    area: 'Soziologie & Sozialwissenschaften',
    category: 3312,
    keywords: [
      'soziolog', 'sociolog', 'sozialwissenschaft', 'social science', 'gesellschaft', 'society',
      'demograf', 'demograph', 'migration', 'gender', 'kulturwissenschaft', 'cultural studies',
      'ethnolog', 'anthropolog', 'sozialpolitik', 'social policy',
    ],
    words: ['soz'],
  },

  // --- Studienorganisation (vor Design: "Research Design") ------------------------------------
  {
    area: 'Forschungsmethoden',
    category: 1804,
    keywords: ['methodenlehre', 'forschungsmethod', 'research method', 'forschungsdesign', 'research design', 'methodik'],
  },

  // --- Sprache, Literatur, Kommunikation ------------------------------------------------------
  {
    area: 'Journalismus',
    category: 3315,
    keywords: ['journalis', 'redaktion', 'publizistik', 'pressearbeit', 'nachrichten', 'news'],
  },
  {
    area: 'Literaturwissenschaft & Philologien',
    category: 1208,
    keywords: [
      'literat', 'literar', 'lyrik', 'poetry', 'germanistik', 'anglistik', 'amerikanistik',
      'romanistik', 'slawistik', 'philolog', 'erzaehl', 'narrat',
    ],
  },
  {
    area: 'Kommunikation & Rhetorik',
    category: 3315,
    keywords: [
      'kommunikat', 'communicat', 'praesentation', 'presentation', 'rhetori',
      'moderation', 'verhandlung', 'negotiation', 'public speaking', 'gespraechsfuehrung',
    ],
  },
  {
    area: 'Sprachen & Linguistik',
    category: 1203,
    keywords: [
      'linguisti', 'sprach', 'phoneti', 'grammatik', 'grammar', 'uebersetz',
      'translation', 'dolmetsch', 'interpreting', 'englisch', 'english', 'deutsch', 'german', 'franzoesisch',
      'french', 'spanisch', 'spanish', 'italienisch', 'italian', 'russisch', 'russian', 'chinesisch',
      'chinese', 'japanisch', 'japanese', 'arabisch', 'arabic', 'tuerkisch', 'turkish', 'portugiesisch',
      'portuguese', 'latein', 'latin', 'griechisch', 'greek', 'niederlaendisch', 'dutch', 'polnisch',
      'language',
    ],
    words: ['daf', 'esl', 'eng'],
  },

  // --- Kunst, Medien, Design ------------------------------------------------------------------
  {
    area: 'Theater & Tanz',
    category: 1213,
    keywords: [
      'theat', 'schauspiel', 'acting', 'tanzwissenschaft', 'dance', 'darstellende kunst',
      'performing arts', 'buehne', 'dramaturg', 'drama',
    ],
    words: ['tanz'],
  },
  {
    area: 'Musik',
    category: 1210,
    keywords: ['musi', 'komposition', 'gesang', 'singing', 'orchester', 'orchestra', 'chor'],
  },
  {
    area: 'Film & Fernsehen',
    category: 1213,
    keywords: ['film', 'kino', 'cinema', 'fernsehen', 'television', 'rundfunk', 'broadcast', 'video', 'animation'],
  },
  {
    area: 'Fotografie',
    category: 1213,
    keywords: ['fotograf', 'photograph', 'fotografie', 'bildgestaltung'],
  },
  {
    area: 'Mode & Textil',
    category: 1213,
    keywords: ['fashion', 'modedesign', 'textil', 'bekleidung', 'apparel'],
    words: ['mode'],
  },
  {
    area: 'Design & Gestaltung',
    category: 1213,
    keywords: [
      'design', 'gestaltung', 'grafik', 'graphic', 'typograf', 'typograph', 'illustration',
      'kommunikationsdesign', 'mediendesign', 'produktdesign', 'industriedesign',
    ],
  },
  {
    area: 'Medien',
    category: 3315,
    keywords: ['medien', 'multimedia', 'medienwissenschaft', 'media studies', 'social media', 'onlinemedien'],
    words: ['media'],
  },

  // --- Wirtschaft (spezifisch vor allgemein) --------------------------------------------------
  {
    area: 'Tourismus & Hospitality',
    category: 1409,
    keywords: [
      'touris', 'hotel', 'hospitality', 'gastronomie', 'gastronomy', 'travel', 'reiseverkehr',
      'eventmanagement', 'event management', 'freizeitwirtschaft',
    ],
    words: ['event', 'events'],
  },
  {
    area: 'Immobilien & Facility Management',
    category: 14,
    keywords: ['immobilie', 'real estate', 'facility management', 'wohnungswirtschaft'],
  },
  {
    area: 'Projektmanagement',
    category: 1408,
    keywords: ['projektmanagement', 'project management', 'agile', 'agiles', 'scrum', 'kanban'],
    words: ['pm'],
  },
  {
    area: 'Entrepreneurship & Innovation',
    category: 1405,
    keywords: ['entrepreneurship', 'gruendung', 'existenzgruendung', 'startup', 'start up', 'innovation', 'unternehmertum'],
  },
  {
    area: 'E-Commerce & Handel',
    category: 1406,
    keywords: ['e commerce', 'ecommerce', 'onlinehandel', 'handel', 'retail', 'einzelhandel'],
  },
  {
    area: 'Rechnungswesen & Controlling',
    category: 1402,
    keywords: [
      'rechnungswesen', 'accounting', 'buchhaltung', 'buchfuehrung', 'bilanz', 'kostenrechnung',
      'jahresabschluss', 'controlling', 'wirtschaftspruefung', 'auditing', 'steuerlehre', 'taxation',
    ],
    words: ['tax', 'rewe', 'acc'],
  },
  {
    area: 'Marketing & Vertrieb',
    category: 1406,
    keywords: ['marketing', 'werbung', 'advertising', 'vertrieb', 'sales', 'marktforschung', 'market research', 'branding', 'konsumentenverhalten', 'consumer behavior'],
    words: ['mkt'],
  },
  {
    area: 'Personal & Organisation',
    category: 1407,
    keywords: [
      'personal', 'human resource', 'personalwirtschaft', 'arbeitsorganisation', 'organisationslehre',
      'organizational behavior', 'leadership', 'personalfuehrung', 'mitarbeiterfuehrung',
    ],
    words: ['hr', 'hrm'],
  },
  {
    area: 'Strategie',
    category: 1408,
    keywords: ['strategi'],
  },
  {
    area: 'Organisation',
    category: 1407,
    keywords: ['organisation'],
  },
  {
    area: 'Betriebswirtschaft & Management',
    category: 14,
    keywords: [
      'betriebswirt', 'business administration', 'business', 'management', 'unternehmensfuehrung',
      'unternehmen',
    ],
    words: ['bwl', 'mba'],
  },
  {
    area: 'Volkswirtschaft & Ökonomie',
    category: 2002,
    keywords: [
      'volkswirt', 'oekonom', 'econom', 'wirtschaft',
      'markt', 'market',
    ],
    words: ['vwl', 'eco'],
  },

  // --- Sehr allgemeine Begriffe zuletzt -------------------------------------------------------
  {
    area: 'Geographie & Internationales',
    category: 3305,
    keywords: ['geograph', 'geograf', 'erdkunde', 'international', 'global', 'interkulturell', 'intercultural'],
    words: ['geo'],
  },
]

/** Füllwörter (normalisiert), die bei der Fachgebiets-Erkennung ignoriert werden. */
export const FILLER_WORDS = Object.freeze([
  'grundlagen', 'einfuehrung', 'in', 'der', 'die', 'und', 'fuer', 'i', 'ii', '1', '2', 'teil', 'modul',
  'vorlesung', 'uebung',
])

/** Bekannte Wortenden, an denen zusammengesetzte Wörter zerlegt werden ("Werkstoff|technik"). */
export const COMPOUND_ENDINGS = Object.freeze([
  'informatik', 'mathematik', 'statistik', 'didaktik', 'technik', 'recht', 'wirtschaft', 'management', 'entwicklung', 'systeme', 'lehre', 'wissenschaft', 'kunde',
  'logie',
])

/**
 * Einleitende Wendungen (normalisiert, auch englisch, spanisch, französisch, italienisch), die für die
 * Tabellen-Suche wegfallen: "Grundlagen der Statistik" und "Statistik" sind derselbe Eintrag.
 */
export const MODULE_NAME_PREFIXES = Object.freeze([
  'grundlagen der', 'grundlagen des', 'grundlagen von', 'grundlagen',
  'einfuehrung in die', 'einfuehrung in das', 'einfuehrung in den', 'einfuehrung in', 'einfuehrung',
  'vertiefung der', 'vertiefung des', 'vertiefung',
  'ausgewaehlte kapitel der', 'ausgewaehlte kapitel des', 'ausgewaehlte themen der', 'ausgewaehlte themen des',
  'introduction to the', 'introduction to', 'fundamentals of', 'principles of', 'basics of',
  'introduccion a la', 'introduccion al', 'introduccion a', 'fundamentos de la', 'fundamentos de',
  'introduction a la', 'introduction au', 'introduction aux', 'introduction a', 'fondements de la', 'fondements de',
  'introduzione alla', 'introduzione al', 'introduzione a', 'fondamenti di',
])

/** Nachgestellte Wendungen (normalisiert), z. B. türkisch "Psikolojiye Giriş" (Einführung in die Psychologie). */
export const MODULE_NAME_SUFFIXES = Object.freeze(['giris', 'temelleri'])

/** Zählwörter (normalisiert) wie in "Analysis II" oder "Mathematik Teil 2"; Ziffern fallen ohnehin weg. */
export const NUMBERING_WORDS = Object.freeze(['i', 'ii', 'iii', 'iv', 'v', 'vi', 'teil', 'part'])

/**
 * Wörter für Veranstaltungs- und Prüfungsformen (normalisiert). Besteht ein Name nur daraus, hat er
 * keinen Fachbezug (genericModuleName.js). Bewusst getrennt von FILLER_WORDS: In "Projektmanagement"
 * oder "Testverfahren" gehören sie zum Fach und dürfen für die Wortliste nicht wegfallen.
 */
export const GENERIC_MODULE_WORDS = Object.freeze([
  // Deutsch
  'kurs', 'fach', 'thema', 'seminar', 'proseminar', 'hauptseminar', 'oberseminar', 'blockseminar', 'projektseminar',
  'bachelorseminar', 'masterseminar', 'projekt', 'projektarbeit', 'praktikum', 'praxis', 'praxissemester', 'praxisphase',
  'tutorium', 'kolloquium', 'workshop', 'veranstaltung', 'lehrveranstaltung', 'ringvorlesung', 'exkursion',
  'bachelorarbeit', 'masterarbeit', 'abschlussarbeit', 'hausarbeit', 'seminararbeit', 'studienarbeit', 'bachelor', 'master',
  'arbeit', 'pruefung', 'klausur', 'test', 'semester', 'studium', 'wahlmodul', 'wahlfach', 'wahlpflichtmodul',
  'wahlpflichtfach', 'wahlpflicht', 'wahl', 'pflicht', 'pflichtmodul', 'pflichtfach', 'basismodul', 'aufbaumodul',
  'vertiefungsmodul', 'grundkurs', 'aufbaukurs', 'neues', 'neuer', 'mein', 'das', 'ein', 'eine', 'zum', 'zur', 'mit', 'von',
  // Englisch
  'module', 'course', 'class', 'lecture', 'project', 'internship', 'tutorial', 'colloquium', 'thesis', 'exam', 'elective',
  'introduction', 'basics', 'fundamentals', 'advanced', 'the', 'and', 'of', 'to', 'my', 'new',
  // Spanisch, Französisch, Italienisch, Türkisch
  'modulo', 'curso', 'seminario', 'proyecto', 'practicas', 'tesis', 'cours', 'seminaire', 'projet', 'stage', 'memoire',
  'corso', 'progetto', 'tirocinio', 'tesi', 'ders', 'seminer', 'proje', 'staj', 'tez',
])
