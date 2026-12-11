import { describe, it, expect } from 'vitest'
import { FALLBACK_ICON, HINT_RULES, ICON_RULES, MODULE_ICONS } from './moduleIconMap'
import { formatModuleMeta, getModuleIconKey, getModuleTone, normalizeForMatching } from './moduleDisplay'

const iconFor = (name, code) => getModuleIconKey({ name, code })

describe('Icon-Tabelle', () => {
  const allRules = [...ICON_RULES, ...HINT_RULES]

  it('deckt mindestens 100 Fach- und Themenbereiche ab', () => {
    expect(ICON_RULES.length).toBeGreaterThanOrEqual(100)
  })

  it('verwendet nur Icons, die importiert sind', () => {
    const missing = allRules.map((rule) => rule.icon).filter((icon) => !MODULE_ICONS[icon])
    expect(missing).toEqual([])
    expect(MODULE_ICONS[FALLBACK_ICON]).toBeDefined()
  })

  it('enthält nur bereits normalisierte Begriffe (sonst würden sie nie treffen)', () => {
    const terms = allRules.flatMap((rule) => [...rule.keywords, ...(rule.words ?? [])])
    expect(terms.filter((term) => normalizeForMatching(term) !== term)).toEqual([])
  })
})

// Mindestens zwei Beispiele pro Hauptbereich, deutsch und englisch gemischt.
const EXAMPLES = {
  'MINT: Mathematik & Statistik': [
    ['Analysis I', 'Sigma'], ['Lineare Algebra', 'Sigma'], ['Diskrete Mathematik', 'Sigma'],
    ['Calculus', 'Sigma'], ['Mathematik für Informatiker', 'Sigma'],
    ['Statistik', 'ProgressBars'], ['Wahrscheinlichkeitsrechnung', 'ProgressBars'], ['Ökonometrie', 'ProgressBars'],
    ['Numerische Mathematik', 'Calculator'], ['Operations Research', 'Calculator'], ['Geometrie', 'Shapes'],
  ],
  Informatik: [
    ['Informatik', 'CodeXml'], ['Computer Science', 'CodeXml'], ['Wirtschaftsinformatik', 'CodeXml'],
    ['Programmierung 2', 'Braces'], ['Objektorientierte Programmierung', 'Braces'], ['Python für Einsteiger', 'Braces'],
    ['Algorithmen und Datenstrukturen', 'Binary'], ['Theoretische Informatik', 'Binary'],
    ['Datenbanksysteme', 'Database'], ['Rechnernetze', 'Network'], ['Verteilte Systeme', 'Network'],
    ['IT-Sicherheit', 'ShieldCheck'], ['Kryptographie', 'ShieldCheck'], ['Künstliche Intelligenz', 'BrainCircuit'],
    ['Machine Learning', 'BrainCircuit'], ['Softwaretechnik', 'GitBranch'], ['Softwareentwicklung', 'Code'], ['Webentwicklung', 'AppWindow'],
    ['Mobile App Development', 'Smartphone'], ['Computergrafik', 'Gamepad2'], ['Cloud Computing', 'Cloud'],
    ['Mensch-Computer-Interaktion', 'MousePointerClick'], ['Robotik', 'Bot'], ['Betriebssysteme', 'Cpu'],
  ],
  Ingenieurwesen: [
    ['Elektrotechnik', 'Zap'], ['Grundlagen der Elektrotechnik', 'Zap'], ['Elektronik', 'CircuitBoard'],
    ['Maschinenbau', 'Cog'], ['Technische Mechanik', 'Cog'], ['Regelungstechnik', 'Gauge'], ['Mechatronik', 'Gauge'],
    ['Bauingenieurwesen', 'HardHat'], ['Baustatik', 'HardHat'], ['Architektur', 'Building2'], ['Städtebau', 'Building2'],
    ['Fahrzeugtechnik', 'Car'], ['Fertigungstechnik', 'Factory'], ['Wirtschaftsingenieurwesen', 'Factory'],
    ['Nachrichtentechnik', 'RadioTower'], ['Erneuerbare Energien', 'Sun'], ['Luft- und Raumfahrttechnik', 'Rocket'],
    ['Verfahrenstechnik', 'FlaskRound'], ['Werkstoffkunde', 'Gem'], ['Werkstofftechnik', 'Cog'], ['Logistik', 'Truck'], ['Thermodynamik', 'Thermometer'],
  ],
  Naturwissenschaften: [
    ['Physik', 'Atom'], ['Experimentalphysik', 'Atom'], ['Quantenmechanik', 'Atom'], ['Optik', 'Aperture'],
    ['Astronomie', 'Telescope'], ['Chemie', 'FlaskConical'], ['Organische Chemie', 'FlaskConical'],
    ['Biochemie', 'Dna'], ['Genetik', 'Dna'], ['Biologie', 'Dna'], ['Mikrobiologie', 'Dna'], ['Virologie', 'Microscope'],
    ['Geologie', 'Mountain'], ['Meteorologie', 'CloudSun'], ['Meeresbiologie', 'Fish'], ['Botanik', 'Sprout'],
  ],
  'Medizin & Gesundheit': [
    ['Medizin', 'Stethoscope'], ['Innere Medizin', 'Stethoscope'], ['Public Health', 'Stethoscope'],
    ['Anatomie', 'Bone'], ['Physiologie', 'HeartPulse'], ['Pflegewissenschaft', 'HandHeart'], ['Pharmakologie', 'Pill'],
    ['Zahnmedizin', 'Smile'], ['Physiotherapie', 'Activity'], ['Notfallmedizin', 'Ambulance'],
    ['Medizintechnik', 'HeartPulse'], ['Neurowissenschaften', 'Brain'], ['Tiermedizin', 'PawPrint'],
  ],
  Wirtschaft: [
    ['BWL', 'BriefcaseBusiness'], ['Betriebswirtschaftslehre', 'BriefcaseBusiness'], ['Strategic Management', 'BriefcaseBusiness'],
    ['VWL', 'TrendingUp'], ['Volkswirtschaftslehre', 'TrendingUp'], ['Mikroökonomie', 'TrendingUp'],
    ['Rechnungswesen', 'Receipt'], ['Controlling', 'Receipt'], ['Finanzierung', 'Banknote'], ['Corporate Finance', 'Banknote'],
    ['Marketing', 'Megaphone'], ['Personalmanagement', 'UsersRound'], ['Projektmanagement', 'SquareKanban'],
    ['Entrepreneurship', 'Rocket'], ['E-Commerce', 'ShoppingCart'], ['Qualitätsmanagement', 'BadgeCheck'],
  ],
  Recht: [
    ['Recht', 'Scale'], ['Bürgerliches Recht', 'Scale'], ['Wirtschaftsrecht', 'Scale'], ['International Law', 'Scale'],
    ['Kriminologie', 'Fingerprint'],
  ],
  Sprachen: [
    ['Englisch', 'Languages'], ['Business English', 'Languages'], ['Französisch B1', 'Languages'],
    ['Linguistik', 'Languages'], ['Deutsch als Fremdsprache', 'Languages'],
  ],
  'Geistes- und Sozialwissenschaften': [
    ['Philosophie', 'Lightbulb'], ['Ethik', 'Lightbulb'], ['Geschichte', 'ScrollText'], ['Modern History', 'ScrollText'],
    ['Archäologie', 'Amphora'], ['Politikwissenschaft', 'Landmark'], ['Internationale Beziehungen', 'Landmark'],
    ['Soziologie', 'Users'], ['Gender Studies', 'Users'], ['Psychologie', 'Brain'], ['Sozialpsychologie', 'Brain'],
    ['Pädagogik', 'GraduationCap'], ['Allgemeine Didaktik', 'GraduationCap'], ['Soziale Arbeit', 'HeartHandshake'],
    ['Frühpädagogik', 'Baby'], ['Literaturwissenschaft', 'BookOpenText'], ['Germanistik', 'BookOpenText'],
    ['Wissenschaftliches Schreiben', 'PenLine'], ['Kommunikation', 'MessagesSquare'], ['Rhetorik', 'MessagesSquare'],
    ['Journalismus', 'Newspaper'], ['Bachelorarbeit', 'NotebookPen'], ['Forschungsmethoden', 'ClipboardList'],
  ],
  'Kunst, Medien & Design': [
    ['Kunstgeschichte', 'Palette'], ['Malerei', 'Palette'], ['Grafikdesign', 'PenTool'], ['Produktdesign', 'PenTool'],
    ['Musik', 'Music'], ['Musiktheorie', 'Music'], ['Filmwissenschaft', 'Clapperboard'], ['Fotografie', 'Camera'],
    ['Theaterwissenschaft', 'Drama'], ['Medienwissenschaft', 'MonitorPlay'], ['Modedesign', 'Shirt'],
  ],
  Sport: [['Sportwissenschaft', 'Dumbbell'], ['Trainingslehre', 'Dumbbell'], ['Sport', 'Dumbbell']],
  'Landwirtschaft & Umwelt': [
    ['Landwirtschaft', 'Tractor'], ['Agrarökonomie', 'Tractor'], ['Forstwirtschaft', 'Trees'],
    ['Umweltwissenschaften', 'Leaf'], ['Nachhaltigkeit', 'Leaf'], ['Ökologie', 'Leaf'],
    ['Ernährungswissenschaft', 'Apple'], ['Lebensmitteltechnologie', 'Apple'], ['Wasserwirtschaft', 'Droplets'],
  ],
  'Tourismus & Theologie': [
    ['Tourismusmanagement', 'Plane'], ['Hotelmanagement', 'Plane'], ['Theologie', 'Church'],
    ['Religionswissenschaft', 'Church'], ['Immobilienwirtschaft', 'House'],
  ],
}

describe('getModuleIconKey – Fachbereiche', () => {
  describe.each(Object.entries(EXAMPLES))('%s', (_area, examples) => {
    it.each(examples)('%s -> %s', (name, icon) => {
      expect(iconFor(name)).toBe(icon)
    })
  })
})

describe('getModuleIconKey – Matching', () => {
  it('erkennt englische Modulnamen', () => {
    expect(iconFor('Linear Algebra')).toBe('Sigma')
    expect(iconFor('Organic Chemistry')).toBe('FlaskConical')
    expect(iconFor('Software Engineering')).toBe('GitBranch')
    expect(iconFor('Microeconomics')).toBe('TrendingUp')
    expect(iconFor('Art History')).toBe('Palette')
  })

  it('ignoriert Groß-/Kleinschreibung', () => {
    expect(iconFor('STATISTIK')).toBe('ProgressBars')
    expect(iconFor('lineare algebra')).toBe('Sigma')
    expect(iconFor('iNfOrMaTiK')).toBe('CodeXml')
  })

  it('normalisiert Umlaute, auch ausgeschrieben eingegeben', () => {
    expect(iconFor('Künstliche Intelligenz')).toBe('BrainCircuit')
    expect(iconFor('Kuenstliche Intelligenz')).toBe('BrainCircuit')
    expect(iconFor('Städtebau')).toBe('Building2')
    expect(iconFor('Oekologie')).toBe('Leaf')
  })

  it('wählt bei überlappenden Begriffen den spezifischeren', () => {
    expect(iconFor('Technische Informatik')).toBe('Cpu')
    expect(iconFor('Wirtschaftsinformatik')).toBe('CodeXml')
    expect(iconFor('Rechnungswesen')).toBe('Receipt')
    expect(iconFor('Landwirtschaft')).toBe('Tractor')
    expect(iconFor('Projektmanagement')).toBe('SquareKanban')
    expect(iconFor('Softwarearchitektur')).toBe('GitBranch')
    expect(iconFor('Rechnerarchitektur')).toBe('Cpu')
    expect(iconFor('Datenschutzrecht')).toBe('ShieldCheck')
    expect(iconFor('IT-Recht')).toBe('Scale')
    expect(iconFor('Medizinrecht')).toBe('Scale')
    expect(iconFor('Biochemie')).toBe('Dna')
    expect(iconFor('Quantenmechanik')).toBe('Atom')
    expect(iconFor('Strömungsmechanik')).toBe('Waves')
    expect(iconFor('Bioinformatik')).toBe('Dna')
    expect(iconFor('Financial Analysis')).toBe('Banknote')
  })

  it('nutzt das Kürzel, wenn der Name nichts ergibt', () => {
    expect(iconFor('Modul A', 'MAT-101')).toBe('Sigma')
    expect(iconFor('Modul A', 'INF-102')).toBe('CodeXml')
    expect(iconFor('Modul A', 'PHY-103')).toBe('Atom')
    expect(iconFor('Modul A', 'sta105')).toBe('ProgressBars')
    expect(iconFor('Modul A', 'BWL 1')).toBe('BriefcaseBusiness')
    expect(iconFor('Modul A', 'ETE-200')).toBe('Zap')
    expect(iconFor('Modul A', 'CHE-110')).toBe('FlaskConical')
  })

  it('bevorzugt den Namen vor dem Kürzel', () => {
    expect(iconFor('Programmierung', 'MAT-201')).toBe('Braces')
  })

  it('bevorzugt ein Fachgebiet im Kürzel vor einem allgemeinen Hinweis im Namen', () => {
    expect(iconFor('Grundlagen I', 'MAT-101')).toBe('Sigma')
  })

  it('trifft kurze Begriffe nur als ganzes Wort', () => {
    expect(iconFor('Kinderliteratur')).toBe('BookOpenText')
    expect(iconFor('Approximation')).toBe('BookOpen')
    expect(iconFor('Logistik')).toBe('Truck')
    expect(iconFor('Transport')).toBe('Truck')
  })
})

describe('getModuleIconKey – robuste Erkennung', () => {
  it.each([
    ['Einführung in die Mikrobiologie', 'Dna'],
    ['Werkstofftechnik II', 'Cog'],
    ['Wirtschaftsrecht', 'Scale'],
    ['Softwareentwicklung', 'Code'],
    ['Physology', 'HeartPulse'],
    ['Analysis 1', 'Sigma'],
    ['Grundlagen', 'BookOpenCheck'],
  ])('schwieriger Fall: %s -> %s', (name, icon) => {
    expect(iconFor(name)).toBe(icon)
  })

  it('erkennt Ableitungen über Wortstämme', () => {
    expect(iconFor('Chemische Verfahren')).toBe('FlaskConical')
    expect(iconFor('Ökonomische Theorie')).toBe('TrendingUp')
    expect(iconFor('Informationstechnik')).toBe('CodeXml')
    expect(iconFor('Politische Theorie')).toBe('Landmark')
    expect(iconFor('Historische Grundlagen')).toBe('ScrollText')
  })

  it('zerlegt zusammengesetzte Wörter in Teilwörter', () => {
    expect(iconFor('Biotechnik')).toBe('Dna')
    expect(iconFor('Infosysteme')).toBe('CodeXml')
    expect(iconFor('Sportlehre')).toBe('Dumbbell')
  })

  it('toleriert Tippfehler, auch vertauschte Buchstaben', () => {
    expect(iconFor('Biolgie')).toBe('Dna')
    expect(iconFor('Informatk')).toBe('CodeXml')
    expect(iconFor('Statsitik')).toBe('ProgressBars')
    expect(iconFor('Hisotry')).toBe('ScrollText')
    expect(iconFor('Pyschologie')).toBe('Brain')
  })

  it('nutzt Tippfehler-Treffer nur, wenn sie eindeutig und nah genug sind', () => {
    expect(iconFor('Medizen')).toBe('BookOpen') // gleich nah an "medizin" und "medien"
    expect(iconFor('Rechnen')).toBe('BookOpen') // anderer Anfangsbuchstabe als "zeichnen"
    expect(iconFor('Numismatik')).toBe('BookOpen')
  })

  it('ignoriert Füllwörter', () => {
    expect(iconFor('Modul I Teil 2')).toBe('BookOpen')
    expect(iconFor('Übung zur Vorlesung Statistik II')).toBe('ProgressBars')
  })

  it('hält die Reihenfolge Stamm > Teilwort > Tippfehler > zweite Stufe ein', () => {
    expect(iconFor('Bauwirtschaftsrecht')).toBe('Scale')
    expect(iconFor('Biotechnik')).not.toBe('Wrench')
    expect(iconFor('Biolgie-Seminar')).toBe('Dna')
  })
})

describe('getModuleIconKey – zweite Stufe und Fallback', () => {
  it.each([
    ['Laborpraktikum', 'FlaskConical'],
    ['Lab Course', 'FlaskConical'],
    ['Oberseminar', 'Users'],
    ['Kolloquium', 'Users'],
    ['Praktikum', 'Briefcase'],
    ['Grundlagen', 'BookOpenCheck'],
    ['Einführung in das Studium', 'BookOpenCheck'],
    ['Oberflächentechnik', 'Wrench'],
    ['Kulturtechniken', 'Wrench'],
    ['Heimatkunde', 'Library'],
    ['Area Studies', 'Library'],
  ])('%s -> %s', (name, icon) => {
    expect(iconFor(name)).toBe(icon)
  })

  it('fällt bei Unbekanntem auf BookOpen zurück', () => {
    expect(iconFor('Heraldik')).toBe('BookOpen')
    expect(iconFor('', '')).toBe('BookOpen')
    expect(iconFor(null, null)).toBe('BookOpen')
    expect(getModuleIconKey()).toBe('BookOpen')
  })
})

describe('normalizeForMatching', () => {
  it.each([
    ['Ökonometrie', 'oekonometrie'],
    ['Straße', 'strasse'],
    ['Café-Kultur', 'cafe kultur'],
    ['MAT101', 'mat 101'],
    ['  IT-Sicherheit! ', 'it sicherheit'],
  ])('%s -> %s', (input, expected) => {
    expect(normalizeForMatching(input)).toBe(expected)
  })
})

describe('getModuleTone', () => {
  it('wechselt bei aufeinanderfolgenden ObjectIds die Farbe', () => {
    expect(getModuleTone('66f1c2a0e4b0a1b2c3000001')).toBe('teal')
    expect(getModuleTone('66f1c2a0e4b0a1b2c3000002')).toBe('purple')
  })

  it('ist für dieselbe ID immer gleich und robust bei unbekanntem Format', () => {
    const id = '66f1c2a0e4b0a1b2c30000af'
    expect(getModuleTone(id)).toBe(getModuleTone(id))
    expect(getModuleTone('xyz')).toBe('purple')
  })
})

describe('formatModuleMeta', () => {
  it.each([
    [{ code: 'MAT-101', credits: 5 }, 'MAT-101 • 5 LP'],
    [{ code: 'MAT-101' }, 'MAT-101'],
    [{ credits: 0 }, '0 LP'],
    [{ credits: 7.5 }, '7,5 LP'],
    [{ credits: 5.0 }, '5 LP'],
    [{}, ''],
  ])('%o -> "%s"', (module, expected) => {
    expect(formatModuleMeta(module)).toBe(expected)
  })
})
