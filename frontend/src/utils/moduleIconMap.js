import {
  Activity,
  Ambulance,
  Amphora,
  Aperture,
  AppWindow,
  Apple,
  AudioLines,
  Baby,
  BadgeCheck,
  Banknote,
  Binary,
  Bone,
  BookOpen,
  BookOpenCheck,
  BookOpenText,
  Bot,
  Braces,
  Brain,
  BrainCircuit,
  Briefcase,
  BriefcaseBusiness,
  Building2,
  Calculator,
  Camera,
  Car,
  Church,
  CircuitBoard,
  Clapperboard,
  ClipboardList,
  Cloud,
  CloudSun,
  Code,
  CodeXml,
  Cog,
  Cpu,
  Database,
  Dna,
  Drama,
  DraftingCompass,
  Droplets,
  Dumbbell,
  Factory,
  Fingerprint,
  Fish,
  FlaskConical,
  FlaskRound,
  Gamepad2,
  Gauge,
  Gem,
  GitBranch,
  Glasses,
  Globe,
  GraduationCap,
  HandHeart,
  HardHat,
  HeartHandshake,
  HeartPulse,
  House,
  Landmark,
  Languages,
  Layers,
  Library,
  Lightbulb,
  Map,
  Megaphone,
  MessagesSquare,
  Microscope,
  MonitorPlay,
  Mountain,
  MousePointerClick,
  Music,
  Network,
  Newspaper,
  NotebookPen,
  Palette,
  PawPrint,
  PenLine,
  PenTool,
  Pill,
  Plane,
  RadioTower,
  Receipt,
  Rocket,
  Scale,
  ScrollText,
  Shapes,
  ShieldCheck,
  Shirt,
  ShoppingCart,
  Sigma,
  Smartphone,
  Smile,
  Sprout,
  SquareKanban,
  Stethoscope,
  Sun,
  Target,
  Telescope,
  Thermometer,
  Tractor,
  Trees,
  TrendingUp,
  Truck,
  Users,
  UsersRound,
  Waves,
  Wrench,
  Zap,
  Atom,
  Leaf,
} from 'lucide-react'
import ProgressBarsIcon from '../components/ui/ProgressBarsIcon'

/** Alle Icons, die die Erkennung vergeben kann; Schlüssel = Name in den Regeln. */
export const MODULE_ICONS = Object.freeze({
  Activity, Ambulance, Amphora, Aperture, AppWindow, Apple, AudioLines, Atom, Baby, BadgeCheck, Banknote,
  Binary, Bone, BookOpen, BookOpenCheck, BookOpenText, Bot, Braces, Brain, BrainCircuit, Briefcase,
  BriefcaseBusiness, Building2, Calculator, Camera, Car, Church, CircuitBoard, Clapperboard, ClipboardList,
  Cloud, CloudSun, Code, CodeXml, Cog, Cpu, Database, Dna, Drama, DraftingCompass, Droplets, Dumbbell, Factory,
  Fingerprint, Fish, FlaskConical, FlaskRound, Gamepad2, Gauge, Gem, GitBranch, Glasses, Globe,
  GraduationCap, HandHeart, HardHat, HeartHandshake, HeartPulse, House, Landmark, Languages, Layers, Leaf,
  Library, Lightbulb, Map, Megaphone, MessagesSquare, Microscope, MonitorPlay, Mountain, MousePointerClick,
  Music, Network, Newspaper, NotebookPen, Palette, PawPrint, PenLine, PenTool, Pill, Plane, RadioTower,
  Receipt, Rocket, Scale, ScrollText, Shapes, ShieldCheck, Shirt, ShoppingCart, Sigma, Smartphone, Smile,
  Sprout, SquareKanban, Stethoscope, Sun, Target, Telescope, Thermometer, Tractor, Trees, TrendingUp,
  Truck, Users, UsersRound, Waves, Wrench, Zap,
  // Eigenes Balken-Icon wie auf den Login-Seiten
  ProgressBars: ProgressBarsIcon,
})

export const FALLBACK_ICON = 'BookOpen'

/**
 * Stufe 1: Fach- und Themenbereiche. Die erste passende Regel gewinnt, daher stehen
 * spezifische Begriffe vor allgemeinen ("Technische Informatik" vor "Informatik",
 * "Landwirtschaft" vor "Wirtschaft", "Quantenmechanik" vor "Mechanik").
 *
 * Alle Begriffe sind bereits normalisiert (klein, ä -> ae, ß -> ss, Satzzeichen -> Leerzeichen):
 * - keywords: Teilwort-Treffer, auch Wortstämme ("programmier" trifft "Programmierung")
 * - words: nur als ganzes Wort, für Kürzel und kurze Begriffe ("ki" soll nicht "Kinder" treffen)
 */
export const ICON_RULES = [
  // --- Informatik: spezifische Teilgebiete --------------------------------------------------
  {
    area: 'Technische Informatik & Rechnerarchitektur',
    icon: 'Cpu',
    keywords: [
      'technische informatik', 'computer engineering', 'rechnerarchitektur', 'computer architecture',
      'rechnerorganisation', 'betriebssystem', 'operating system', 'hardware', 'embedded', 'eingebettete',
      'digitaltechnik', 'digital design', 'mikrocontroller', 'microcontroller', 'mikroprozessor',
    ],
    words: ['tin', 'ti', 'os'],
  },
  {
    area: 'IT-Sicherheit & Kryptographie',
    icon: 'ShieldCheck',
    keywords: [
      'it sicherheit', 'informationssicherheit', 'cybersecurity', 'cyber security', 'security', 'kryptograph',
      'kryptograf', 'cryptograph', 'datenschutz', 'data protection', 'privacy', 'penetration testing',
    ],
    words: ['its', 'sec'],
  },
  {
    area: 'Künstliche Intelligenz & Data Science',
    icon: 'BrainCircuit',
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
    icon: 'Bot',
    keywords: ['robot', 'autonome systeme', 'autonomous systems'],
  },
  {
    area: 'Datenbanken & Informationssysteme',
    icon: 'Database',
    keywords: [
      'datenbank', 'database', 'sql', 'datenmanagement', 'data management', 'informationssystem',
      'information system', 'big data', 'data warehouse',
    ],
    words: ['db', 'dbs', 'dbis'],
  },
  {
    area: 'Cloud & DevOps',
    icon: 'Cloud',
    keywords: ['cloud', 'devops', 'virtualisierung', 'virtualization'],
  },
  {
    area: 'Rechnernetze & verteilte Systeme',
    icon: 'Network',
    keywords: [
      'rechnernetz', 'computer network', 'netzwerk', 'network', 'verteilte systeme', 'distributed system',
      'kommunikationsnetz', 'internet of things', 'internettechnolog',
    ],
    words: ['iot', 'rn'],
  },
  {
    area: 'Webentwicklung',
    icon: 'AppWindow',
    keywords: [
      'webentwicklung', 'web development', 'webtechnolog', 'web technolog', 'web engineering',
      'webprogrammierung', 'web programming', 'webanwendung', 'web application', 'frontend', 'backend',
    ],
    words: ['web', 'html', 'css'],
  },
  {
    area: 'Mobile Anwendungen',
    icon: 'Smartphone',
    keywords: [
      'mobile app', 'appentwicklung', 'app entwicklung', 'app development', 'mobile computing',
      'mobile development', 'mobile anwendung', 'android',
    ],
    words: ['app', 'apps', 'ios'],
  },
  {
    area: 'Spieleentwicklung & Computergrafik',
    icon: 'Gamepad2',
    keywords: [
      'spieleentwicklung', 'game development', 'game design', 'gamedesign', 'games', 'gaming',
      'computergrafik', 'computer graphics',
    ],
  },
  {
    area: 'Virtuelle & erweiterte Realität',
    icon: 'Glasses',
    keywords: ['virtual reality', 'augmented reality', 'mixed reality', 'virtuelle realitaet', 'erweiterte realitaet'],
    words: ['vr', 'ar', 'xr'],
  },
  {
    area: 'Mensch-Computer-Interaktion & UX',
    icon: 'MousePointerClick',
    keywords: [
      'mensch computer interaktion', 'human computer interaction', 'usability', 'user experience',
      'user interface', 'interaktionsdesign', 'interaction design',
    ],
    words: ['ux', 'ui', 'hci', 'mci'],
  },
  {
    area: 'Softwareentwicklung',
    icon: 'Code',
    keywords: ['softwareentwicklung', 'software development', 'anwendungsentwicklung', 'application development'],
  },
  {
    area: 'Softwaretechnik',
    icon: 'GitBranch',
    keywords: [
      'softwaretechnik', 'software engineering',
      'softwarearchitektur', 'software architecture', 'softwarequalitaet', 'software quality',
      'softwaretest', 'software testing', 'versionsverwaltung',
    ],
    words: ['se', 'swt'],
  },
  {
    area: 'Algorithmen & Theoretische Informatik',
    icon: 'Binary',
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
    icon: 'Braces',
    keywords: [
      'programmier', 'programming', 'coding', 'java', 'python', 'javascript', 'typescript', 'kotlin',
      'objektorientiert', 'object oriented', 'skriptsprache', 'scripting',
    ],
    words: ['prog', 'oop', 'php', 'cpp'],
  },
  {
    area: 'Bioinformatik',
    icon: 'Dna',
    keywords: ['bioinformatik', 'bioinformatics', 'computational biology'],
  },
  {
    area: 'Geoinformatik & Vermessung',
    icon: 'Map',
    keywords: [
      'geoinformatik', 'geoinformation', 'geoinformatics', 'geodaesie', 'geodesy', 'vermessung',
      'surveying', 'kartographie', 'kartografie', 'cartography', 'fernerkundung', 'remote sensing',
    ],
    words: ['gis'],
  },

  // --- Finanzen vor Mathematik ("Financial Analysis"), Mathematik vor "Informatik" -------------
  {
    area: 'Finanzen & Banken',
    icon: 'Banknote',
    keywords: [
      'finanz', 'financ', 'invest', 'bankwesen', 'banking', 'kapitalmarkt',
      'capital market', 'boerse', 'versicherung', 'insurance', 'risikomanagement', 'risk management',
    ],
    words: ['bank', 'fin'],
  },
  {
    area: 'Statistik & Stochastik',
    icon: 'ProgressBars',
    keywords: [
      'statisti', 'stochasti', 'wahrscheinlichkeit', 'probability', 'datenanalyse', 'data analysis',
      'data analytics', 'oekonometri', 'econometric', 'biometrie', 'regression', 'zeitreihen', 'time series',
      'empirische', 'quantitative methoden', 'quantitative methods',
    ],
    words: ['sta', 'stat', 'stats'],
  },
  {
    area: 'Numerik & Optimierung',
    icon: 'Calculator',
    keywords: [
      'numerik', 'numerische', 'numerical', 'wissenschaftliches rechnen', 'scientific computing',
      'optimierung', 'optimization', 'operations research',
    ],
    words: ['num'],
  },
  {
    area: 'Geometrie & Topologie',
    icon: 'Shapes',
    keywords: ['geometr', 'topolog'],
  },
  {
    area: 'Mathematik',
    icon: 'Sigma',
    keywords: [
      'mathe', 'analysis', 'algebra', 'lineare', 'calculus', 'differentialgleichung',
      'differential equation', 'funktionentheorie', 'zahlentheorie', 'number theory', 'logik', 'diskrete',
      'discrete', 'graphentheorie', 'graph theory', 'spieltheorie', 'game theory', 'mengenlehre', 'set theory',
    ],
    words: ['mat', 'math', 'maths', 'logic'],
  },


  // --- Recht (früh: "Medizinrecht", "Umweltrecht", "Wirtschaftsrecht", "IT-Recht") ------------
  {
    area: 'Kriminologie & Polizei',
    icon: 'Fingerprint',
    keywords: ['kriminolog', 'criminolog', 'kriminalistik', 'forensi', 'polizei', 'police'],
  },
  {
    area: 'Rechtswissenschaft',
    icon: 'Scale',
    keywords: [
      'recht', 'jura', 'jurist', 'legal', 'gesetz', 'verfassung', 'constitution', 'jurisprudence',
      'compliance',
    ],
    words: ['law', 'laws', 'jur', 'llb', 'llm'],
  },

  // --- Informatik allgemein (nach Mathematik und Recht; Bibliothek vor dem Stamm "informat") --
  {
    area: 'Bibliotheks- und Informationswissenschaft',
    icon: 'Library',
    keywords: ['bibliothek', 'library', 'informationswissenschaft', 'information science', 'archivwissenschaft', 'dokumentation'],
  },
  {
    area: 'Informatik',
    icon: 'CodeXml',
    keywords: [
      'informat', 'computer science', 'software', 'digitalisierung', 'digital transformation',
    ],
    words: ['inf', 'info', 'cs', 'wi', 'it'],
  },

  // --- Natur- und Geowissenschaften: spezifische Teilgebiete ----------------------------------
  {
    area: 'Geologie & Geowissenschaften',
    icon: 'Mountain',
    keywords: [
      'geolog', 'geowissenschaft', 'geoscience', 'geophysi', 'mineralog', 'bergbau', 'mining', 'petrolog',
    ],
  },
  {
    area: 'Meteorologie & Klima',
    icon: 'CloudSun',
    keywords: ['meteorolog', 'wetter', 'weather', 'klimatolog', 'climatolog', 'atmosphaer', 'atmospher'],
  },
  {
    area: 'Meeres- und Fischereiwissenschaft',
    icon: 'Fish',
    keywords: [
      'meereskunde', 'meeresbiologie', 'oceanograph', 'ozeanograph', 'marine', 'fischerei', 'fisheries',
      'aquakultur', 'aquaculture',
    ],
  },
  {
    area: 'Astronomie & Astrophysik',
    icon: 'Telescope',
    keywords: ['astronom', 'astrophysi', 'kosmolog', 'cosmolog', 'planetolog'],
  },
  {
    area: 'Luft- und Raumfahrt',
    icon: 'Rocket',
    keywords: [
      'luft und raumfahrt', 'raumfahrt', 'aerospace', 'luftfahrt', 'aviation', 'aeronautic', 'flugzeug',
      'aircraft', 'aerodynami', 'raketen',
    ],
  },
  {
    area: 'Verfahrenstechnik',
    icon: 'FlaskRound',
    keywords: [
      'verfahrenstechnik', 'process engineering', 'chemieingenieur', 'chemical engineering',
      'bioverfahrenstechnik', 'bioprocess',
    ],
  },
  {
    area: 'Biochemie, Genetik & Biotechnologie',
    icon: 'Dna',
    keywords: [
      'biochemi', 'molekularbiolog', 'molecular biology', 'genetik', 'genetic', 'genom', 'biotechnolog',
      'biotechnology', 'gentechnik',
    ],
  },
  {
    area: 'Pharmazie & Pharmakologie',
    icon: 'Pill',
    keywords: ['pharma', 'arzneimittel', 'toxikolog', 'toxicolog'],
  },
  {
    area: 'Mikrobiologie & Zellbiologie',
    icon: 'Microscope',
    keywords: [
      'zellbiolog', 'cell biology', 'histolog', 'immunolog', 'virolog', 'hygiene',
    ],
  },
  {
    area: 'Neurowissenschaften',
    icon: 'Brain',
    keywords: ['neuro'],
  },
  {
    area: 'Tiermedizin & Zoologie',
    icon: 'PawPrint',
    keywords: ['tiermedizin', 'veterinaer', 'veterinary', 'zoolog', 'tierbiolog', 'tierhaltung', 'animal science', 'ethologie'],
  },
  {
    area: 'Botanik & Gartenbau',
    icon: 'Sprout',
    keywords: ['botan', 'pflanzenbiolog', 'pflanzenwissenschaft', 'plant science', 'gartenbau', 'horticulture'],
  },
  {
    area: 'Landwirtschaft & Agrarwissenschaft',
    icon: 'Tractor',
    keywords: ['landwirtschaft', 'agrar', 'agricultur', 'agronom', 'ackerbau', 'pflanzenbau', 'nutztier', 'weinbau', 'viticulture'],
  },
  {
    area: 'Forstwissenschaft',
    icon: 'Trees',
    keywords: ['forst', 'forestry', 'forest', 'waldbau', 'holzwirtschaft'],
  },
  {
    area: 'Ernährung & Lebensmittel',
    icon: 'Apple',
    keywords: [
      'ernaehr', 'nutrition', 'diaetetik', 'dietetics', 'oecotrophologie', 'oekotrophologie',
      'lebensmittel', 'food', 'brauwesen', 'brewing',
    ],
  },
  {
    area: 'Werkstofftechnik (Maschinenbau)',
    icon: 'Cog',
    keywords: ['werkstofftechnik', 'materials engineering'],
  },
  {
    area: 'Werkstoffe & Materialwissenschaft',
    icon: 'Gem',
    keywords: [
      'werkstoff', 'materialwissenschaft', 'materials science', 'material science',
      'kunststoff', 'polymer', 'metallurg', 'nanotechnolog',
    ],
  },
  {
    area: 'Chemie',
    icon: 'FlaskConical',
    keywords: ['chemi'],
    words: ['che', 'chem'],
  },
  {
    area: 'Quanten-, Kern- und Teilchenphysik',
    icon: 'Atom',
    keywords: ['quanten', 'quantum', 'kernphysik', 'nuclear', 'teilchen', 'particle', 'mechanik der teilchen'],
  },
  {
    area: 'Optik & Photonik',
    icon: 'Aperture',
    keywords: ['optik', 'optic', 'photoni', 'laser'],
  },
  {
    area: 'Thermodynamik',
    icon: 'Thermometer',
    keywords: ['thermodynami', 'waermelehre', 'waermeuebertragung', 'heat transfer'],
  },
  {
    area: 'Strömungsmechanik & Hydraulik',
    icon: 'Waves',
    keywords: ['stroemung', 'fluid', 'hydraulik', 'hydraulics', 'hydromechani'],
  },
  {
    area: 'Wasserwirtschaft & Hydrologie',
    icon: 'Droplets',
    keywords: ['wasserwirtschaft', 'water', 'wasserbau', 'hydrolog', 'abwasser', 'siedlungswasser'],
  },

  // --- Medizin & Gesundheit -------------------------------------------------------------------
  {
    area: 'Medizintechnik',
    icon: 'HeartPulse',
    keywords: ['medizintechnik', 'biomedical engineering', 'biomedizinische technik', 'medical technology'],
  },
  {
    area: 'Zahnmedizin',
    icon: 'Smile',
    keywords: ['zahnmedizin', 'zahnheilkunde', 'dentistry', 'dental', 'kieferorthopaed', 'orthodont'],
  },
  {
    area: 'Anatomie & Physiologie',
    icon: 'Bone',
    keywords: ['anatomi', 'anatomy', 'orthopaed', 'orthoped'],
  },
  {
    area: 'Notfall- und Rettungsmedizin',
    icon: 'Ambulance',
    keywords: ['notfall', 'emergency', 'rettungs', 'paramedic', 'erste hilfe', 'first aid', 'intensivmedizin'],
  },
  {
    area: 'Physiologie & Kardiologie',
    icon: 'HeartPulse',
    keywords: ['physiolog', 'kardiolog', 'cardiolog', 'herz kreislauf', 'cardiovascular'],
  },
  {
    area: 'Pflege',
    icon: 'HandHeart',
    keywords: ['pflege', 'nursing', 'krankenpflege', 'altenpflege', 'geriatri', 'palliativ'],
    words: ['care'],
  },
  {
    area: 'Therapie & Rehabilitation',
    icon: 'Activity',
    keywords: [
      'physiotherapie', 'physiotherapy', 'ergotherapie', 'occupational therapy', 'logopaedie',
      'speech therapy', 'rehabilitation', 'therapiewissenschaft',
    ],
    words: ['reha'],
  },
  {
    area: 'Psychologie',
    icon: 'Brain',
    keywords: ['psycholog', 'psychiatr', 'psychotherap', 'kognition', 'cognitive', 'cognition'],
    words: ['psy'],
  },
  {
    area: 'Sport',
    icon: 'Dumbbell',
    keywords: [
      'sportwissenschaft', 'sport science', 'sportmedizin', 'sportmanagement', 'sportpaedagogik',
      'sportpsycholog', 'sportoekonomi', 'bewegungswissenschaft', 'trainingswissenschaft',
      'trainingslehre', 'kinesiolog', 'leichtathletik', 'fitness', 'physical education',
    ],
    words: ['sport', 'sports', 'spo'],
  },
  {
    area: 'Medizin & Gesundheit',
    icon: 'Stethoscope',
    keywords: [
      'medizin', 'medic', 'klini', 'clinic', 'gesundheit', 'health', 'patholog', 'diagnosti', 'chirurg',
      'surger', 'paediatri', 'pediatric', 'epidemiolog',
      'innere medizin', 'internal medicine',
    ],
    words: ['med'],
  },

  // --- Ingenieurwesen -------------------------------------------------------------------------
  {
    area: 'Nachrichtentechnik & Telekommunikation',
    icon: 'RadioTower',
    keywords: [
      'nachrichtentechnik', 'telekommunikation', 'telecommunication', 'communications engineering',
      'hochfrequenz', 'funktechnik', 'mobilfunk', 'signalverarbeitung', 'signal processing',
    ],
  },
  {
    area: 'Akustik & Tontechnik',
    icon: 'AudioLines',
    keywords: ['akusti', 'acoustic', 'tontechnik', 'audio', 'sound'],
  },
  {
    area: 'Erneuerbare Energien',
    icon: 'Sun',
    keywords: ['erneuerbare', 'renewable', 'solar', 'photovolta', 'windenergie', 'wind energy', 'regenerative'],
  },
  {
    area: 'Elektronik & Mikroelektronik',
    icon: 'CircuitBoard',
    keywords: ['elektroni', 'electronic', 'mikroelektronik', 'halbleiter', 'semiconductor', 'schaltung', 'circuit'],
  },
  {
    area: 'Elektrotechnik & Energietechnik',
    icon: 'Zap',
    keywords: [
      'elektrotechnik', 'electrical engineering', 'elektro', 'electric', 'energietechnik',
      'energy engineering', 'energie', 'energy', 'leistungselektron', 'power systems',
    ],
    words: ['ete', 'eti', 'et', 'ee'],
  },
  {
    area: 'Regelungstechnik & Automatisierung',
    icon: 'Gauge',
    keywords: [
      'regelungstechnik', 'control engineering', 'control theory', 'control systems', 'automatisierung',
      'automation', 'steuerung', 'mechatronik', 'mechatronics', 'messtechnik', 'measurement', 'sensorik',
    ],
    words: ['rt'],
  },
  {
    area: 'Fahrzeugtechnik',
    icon: 'Car',
    keywords: ['fahrzeug', 'vehicle', 'automotive', 'kraftfahrzeug', 'verbrennungsmotor', 'antriebstechnik', 'elektromobil'],
  },
  {
    area: 'Qualitätsmanagement',
    icon: 'BadgeCheck',
    keywords: ['qualitaetsmanagement', 'quality management', 'qualitaetssicherung', 'quality assurance'],
    words: ['qm'],
  },
  {
    area: 'Produktion & Wirtschaftsingenieurwesen',
    icon: 'Factory',
    keywords: [
      'fertigung', 'manufacturing', 'produktionstechnik', 'produktionswirtschaft', 'produktionsplanung',
      'produktionsmanagement', 'production engineering', 'production management', 'industrial engineering',
      'wirtschaftsingenieur', 'fabrikplanung', 'lean management', 'industrie 4',
    ],
  },
  {
    area: 'Technisches Zeichnen & CAD',
    icon: 'DraftingCompass',
    keywords: ['technisches zeichnen', 'technical drawing', 'darstellende geometrie', 'konstruktionslehre'],
    words: ['cad'],
  },
  {
    area: 'Bauingenieurwesen',
    icon: 'HardHat',
    keywords: [
      'bauingenieur', 'civil engineering', 'bauwesen', 'baustatik', 'tiefbau', 'hochbau', 'bautechnik',
      'bauphysik', 'baubetrieb', 'construction', 'stahlbau', 'massivbau', 'geotechnik',
    ],
  },
  {
    area: 'Architektur & Stadtplanung',
    icon: 'Building2',
    keywords: [
      'architekt', 'architect', 'staedtebau', 'stadtplanung', 'urban', 'raumplanung', 'regional planning',
      'innenarchitektur', 'interior design', 'baukunst',
    ],
    words: ['arch'],
  },
  {
    area: 'Logistik & Verkehr',
    icon: 'Truck',
    keywords: [
      'logisti', 'supply chain', 'lieferkette', 'transport', 'verkehr', 'traffic',
      'materialfluss', 'beschaffung', 'procurement',
    ],
    words: ['scm'],
  },
  {
    area: 'Maschinenbau & Technische Mechanik',
    icon: 'Cog',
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
    icon: 'Atom',
    keywords: ['physi', 'elektrodynami', 'electrodynami'],
    words: ['phy', 'phys'],
  },
  {
    area: 'Biologie',
    icon: 'Dna',
    keywords: ['biolog', 'life science', 'lebenswissenschaft', 'evolution', 'oekosystem'],
    words: ['bio'],
  },
  {
    area: 'Umwelt & Nachhaltigkeit',
    icon: 'Leaf',
    keywords: [
      'oekolog', 'ecolog', 'umwelt', 'environment', 'nachhaltig', 'sustainab', 'klima', 'climate',
      'naturschutz', 'conservation', 'biodiversit', 'kreislaufwirtschaft', 'circular economy',
    ],
  },

  // --- Theologie, Philosophie, Geschichte, Politik --------------------------------------------
  {
    area: 'Theologie & Religionswissenschaft',
    icon: 'Church',
    keywords: [
      'theolog', 'religi', 'bibel', 'biblis', 'biblic', 'kirche', 'church', 'islamwissenschaft',
      'islamic studies', 'judaistik', 'jewish studies', 'christentum', 'christianity', 'exegese',
    ],
  },
  {
    area: 'Philosophie & Ethik',
    icon: 'Lightbulb',
    keywords: [
      'philosoph', 'ethik', 'ethic', 'erkenntnistheorie', 'epistemolog', 'metaphysi', 'aestheti',
    ],
    words: ['phi', 'phil'],
  },
  {
    area: 'Kunst & Kunstgeschichte',
    icon: 'Palette',
    keywords: [
      'kunstgeschichte', 'kunstwissenschaft', 'art history', 'bildende kunst', 'fine arts', 'malerei',
      'painting', 'kunst', 'zeichnen', 'drawing', 'bildhauer', 'sculpture',
    ],
    words: ['art', 'arts'],
  },
  {
    area: 'Archäologie',
    icon: 'Amphora',
    keywords: ['archaeolog', 'archeolog', 'altertum', 'antike', 'antiquity', 'classical studies', 'aegyptolog'],
  },
  {
    area: 'Geschichte',
    icon: 'ScrollText',
    keywords: ['geschicht', 'histor', 'mittelalter', 'medieval'],
    words: ['hist'],
  },
  {
    area: 'Politik & Verwaltung',
    icon: 'Landmark',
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
    icon: 'HeartHandshake',
    keywords: ['soziale arbeit', 'social work', 'sozialarbeit', 'sozialpaedagog', 'diakonie', 'heilpaedagog'],
  },
  {
    area: 'Kindheitspädagogik',
    icon: 'Baby',
    keywords: [
      'kindheit', 'childhood', 'fruehpaedagog', 'fruehkindlich', 'elementarpaedagog', 'early education',
    ],
    words: ['kita'],
  },
  {
    area: 'Pädagogik & Lehramt',
    icon: 'GraduationCap',
    keywords: [
      'paedagog', 'pedagog', 'didakti', 'didactic', 'bildungswissenschaft', 'erziehungswissenschaft',
      'education', 'lehramt', 'teaching', 'unterricht', 'schulpaedagog', 'erwachsenenbildung', 'bildung',
    ],
  },
  {
    area: 'Soziologie & Sozialwissenschaften',
    icon: 'Users',
    keywords: [
      'soziolog', 'sociolog', 'sozialwissenschaft', 'social science', 'gesellschaft', 'society',
      'demograf', 'demograph', 'migration', 'gender', 'kulturwissenschaft', 'cultural studies',
      'ethnolog', 'anthropolog', 'sozialpolitik', 'social policy',
    ],
    words: ['soz'],
  },

  // --- Studienorganisation (vor Design: "Research Design") ------------------------------------
  {
    area: 'Abschlussarbeit',
    icon: 'NotebookPen',
    keywords: ['bachelorarbeit', 'masterarbeit', 'abschlussarbeit', 'thesis', 'dissertation', 'studienarbeit'],
  },
  {
    area: 'Forschungsmethoden',
    icon: 'ClipboardList',
    keywords: ['methodenlehre', 'forschungsmethod', 'research method', 'forschungsdesign', 'research design', 'methodik'],
  },

  // --- Sprache, Literatur, Kommunikation ------------------------------------------------------
  {
    area: 'Wissenschaftliches Arbeiten & Schreiben',
    icon: 'PenLine',
    keywords: [
      'schreiben', 'writing', 'wissenschaftliches arbeiten', 'academic skills', 'schreibwerkstatt',
      'creative writing', 'lektorat',
    ],
  },
  {
    area: 'Journalismus',
    icon: 'Newspaper',
    keywords: ['journalis', 'redaktion', 'publizistik', 'pressearbeit', 'nachrichten', 'news'],
  },
  {
    area: 'Literaturwissenschaft & Philologien',
    icon: 'BookOpenText',
    keywords: [
      'literat', 'literar', 'lyrik', 'poetry', 'germanistik', 'anglistik', 'amerikanistik',
      'romanistik', 'slawistik', 'philolog', 'erzaehl', 'narrat',
    ],
  },
  {
    area: 'Kommunikation & Rhetorik',
    icon: 'MessagesSquare',
    keywords: [
      'kommunikat', 'communicat', 'praesentation', 'presentation', 'rhetori',
      'moderation', 'verhandlung', 'negotiation', 'public speaking', 'gespraechsfuehrung',
    ],
  },
  {
    area: 'Sprachen & Linguistik',
    icon: 'Languages',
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
    icon: 'Drama',
    keywords: [
      'theat', 'schauspiel', 'acting', 'tanzwissenschaft', 'dance', 'darstellende kunst',
      'performing arts', 'buehne', 'dramaturg', 'drama',
    ],
    words: ['tanz'],
  },
  {
    area: 'Musik',
    icon: 'Music',
    keywords: ['musi', 'komposition', 'gesang', 'singing', 'orchester', 'orchestra', 'chor'],
  },
  {
    area: 'Film & Fernsehen',
    icon: 'Clapperboard',
    keywords: ['film', 'kino', 'cinema', 'fernsehen', 'television', 'rundfunk', 'broadcast', 'video', 'animation'],
  },
  {
    area: 'Fotografie',
    icon: 'Camera',
    keywords: ['fotograf', 'photograph', 'fotografie', 'bildgestaltung'],
  },
  {
    area: 'Mode & Textil',
    icon: 'Shirt',
    keywords: ['fashion', 'modedesign', 'textil', 'bekleidung', 'apparel'],
    words: ['mode'],
  },
  {
    area: 'Design & Gestaltung',
    icon: 'PenTool',
    keywords: [
      'design', 'gestaltung', 'grafik', 'graphic', 'typograf', 'typograph', 'illustration',
      'kommunikationsdesign', 'mediendesign', 'produktdesign', 'industriedesign',
    ],
  },
  {
    area: 'Medien',
    icon: 'MonitorPlay',
    keywords: ['medien', 'multimedia', 'medienwissenschaft', 'media studies', 'social media', 'onlinemedien'],
    words: ['media'],
  },

  // --- Wirtschaft (spezifisch vor allgemein) --------------------------------------------------
  {
    area: 'Tourismus & Hospitality',
    icon: 'Plane',
    keywords: [
      'touris', 'hotel', 'hospitality', 'gastronomie', 'gastronomy', 'travel', 'reiseverkehr',
      'eventmanagement', 'event management', 'freizeitwirtschaft',
    ],
    words: ['event', 'events'],
  },
  {
    area: 'Immobilien & Facility Management',
    icon: 'House',
    keywords: ['immobilie', 'real estate', 'facility management', 'wohnungswirtschaft'],
  },
  {
    area: 'Projektmanagement',
    icon: 'SquareKanban',
    keywords: ['projektmanagement', 'project management', 'agile', 'agiles', 'scrum', 'kanban'],
    words: ['pm'],
  },
  {
    area: 'Entrepreneurship & Innovation',
    icon: 'Rocket',
    keywords: ['entrepreneurship', 'gruendung', 'existenzgruendung', 'startup', 'start up', 'innovation', 'unternehmertum'],
  },
  {
    area: 'E-Commerce & Handel',
    icon: 'ShoppingCart',
    keywords: ['e commerce', 'ecommerce', 'onlinehandel', 'handel', 'retail', 'einzelhandel'],
  },
  {
    area: 'Rechnungswesen & Controlling',
    icon: 'Receipt',
    keywords: [
      'rechnungswesen', 'accounting', 'buchhaltung', 'buchfuehrung', 'bilanz', 'kostenrechnung',
      'jahresabschluss', 'controlling', 'wirtschaftspruefung', 'auditing', 'steuerlehre', 'taxation',
    ],
    words: ['tax', 'rewe', 'acc'],
  },
  {
    area: 'Marketing & Vertrieb',
    icon: 'Megaphone',
    keywords: ['marketing', 'werbung', 'advertising', 'vertrieb', 'sales', 'marktforschung', 'market research', 'branding', 'konsumentenverhalten', 'consumer behavior'],
    words: ['mkt'],
  },
  {
    area: 'Personal & Organisation',
    icon: 'UsersRound',
    keywords: [
      'personal', 'human resource', 'personalwirtschaft', 'arbeitsorganisation', 'organisationslehre',
      'organizational behavior', 'leadership', 'personalfuehrung', 'mitarbeiterfuehrung',
    ],
    words: ['hr', 'hrm'],
  },
  {
    area: 'Schlüsselkompetenzen & Selbstmanagement',
    icon: 'Target',
    keywords: [
      'soft skills', 'schluesselkompetenz', 'key skills', 'selbstmanagement', 'self management',
      'zeitmanagement', 'time management', 'lernmethod', 'lerntechnik', 'study skills', 'karriere', 'career',
      'bewerbung',
    ],
  },
  {
    area: 'Betriebswirtschaft & Management',
    icon: 'BriefcaseBusiness',
    keywords: [
      'betriebswirt', 'business administration', 'business', 'management', 'unternehmensfuehrung',
      'unternehmen', 'strategi', 'organisation',
    ],
    words: ['bwl', 'mba'],
  },
  {
    area: 'Volkswirtschaft & Ökonomie',
    icon: 'TrendingUp',
    keywords: [
      'volkswirt', 'oekonom', 'econom', 'wirtschaft',
      'markt', 'market',
    ],
    words: ['vwl', 'eco'],
  },

  // --- Sehr allgemeine Begriffe zuletzt -------------------------------------------------------
  {
    area: 'Geographie & Internationales',
    icon: 'Globe',
    keywords: ['geograph', 'geograf', 'erdkunde', 'international', 'global', 'interkulturell', 'intercultural'],
    words: ['geo'],
  },
  {
    area: 'Projekte',
    icon: 'Layers',
    keywords: ['projekt', 'project'],
  },
]

/**
 * Stufe 2: allgemeine Hinweise, nur wenn Stufe 1 weder im Namen noch im Kürzel etwas findet.
 * Reihenfolge wie Stufe 1: die erste passende Regel gewinnt.
 */
export const HINT_RULES = [
  { area: 'Labor', icon: 'FlaskConical', keywords: ['labor', 'laboratory'], words: ['lab'] },
  {
    area: 'Seminar & Kolloquium',
    icon: 'Users',
    keywords: ['seminar', 'kolloquium', 'colloquium', 'tutorium', 'tutorial', 'workshop', 'exkursion', 'excursion'],
  },
  {
    area: 'Praktikum & Praxis',
    icon: 'Briefcase',
    keywords: ['praktikum', 'internship', 'praxis', 'practical', 'praxissemester', 'werkstudent'],
  },
  {
    area: 'Grundlagen & Einführung',
    icon: 'BookOpenCheck',
    keywords: [
      'grundlagen', 'einfuehrung', 'introduction', 'fundamentals', 'basics', 'grundkurs', 'propaedeuti',
      'basismodul', 'orientierung',
    ],
    words: ['intro'],
  },
  { area: 'Technik', icon: 'Wrench', keywords: ['technik', 'technolog', 'engineering', 'ingenieur'] },
  { area: 'Wissenschaft', icon: 'Library', keywords: ['wissenschaft', 'science', 'studies', 'kunde'] },
]

/** Füllwörter (normalisiert), die bei der Fachgebiets-Erkennung ignoriert werden. */
export const FILLER_WORDS = Object.freeze([
  'grundlagen', 'einfuehrung', 'in', 'der', 'die', 'und', 'fuer', 'i', 'ii', '1', '2', 'teil', 'modul',
  'vorlesung', 'uebung',
])

/** Bekannte Wortenden, an denen zusammengesetzte Wörter zerlegt werden ("Werkstoff|technik"). */
export const COMPOUND_ENDINGS = Object.freeze([
  'technik', 'recht', 'wirtschaft', 'management', 'entwicklung', 'systeme', 'lehre', 'wissenschaft', 'kunde',
  'logie',
])
