import { describe, it, expect } from 'vitest'
import taxonomy from '../src/data/openalexTaxonomy.json' with { type: 'json' }
import { SUBJECT_RULES } from '../src/data/subjectRules.js'
import { iconForCategory } from '../src/services/moduleClassificationService.js'
import {
  matchSubjectCategory,
  matchSubjectCategoryByTypo,
  normalizeForMatching,
} from '../src/utils/subjectWordMatcher.js'

/** Icon über die Kategorie der Wortliste (sicher, sonst Tippfehler; ohne Tabelle), null ohne Treffer. */
const iconFor = (name, code) => {
  const category = matchSubjectCategory({ name, code }) ?? matchSubjectCategoryByTypo({ name, code })
  return category === null ? null : iconForCategory(category)
}

describe('Wortliste', () => {
  const allRules = SUBJECT_RULES

  it('deckt mindestens 100 Fach- und Themenbereiche ab', () => {
    expect(SUBJECT_RULES.length).toBeGreaterThanOrEqual(100)
  })

  it('zeigt nur auf existierende Subfields oder Fields', () => {
    const ids = new Set([...taxonomy.subfields, ...taxonomy.fields].map(({ id }) => id))
    expect(SUBJECT_RULES.filter(({ category }) => !ids.has(category)).map(({ area }) => area)).toEqual([])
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
    ['IT-Sicherheit', 'Network'], ['Kryptographie', 'Network'], ['Künstliche Intelligenz', 'BrainCircuit'],
    ['Machine Learning', 'BrainCircuit'], ['Softwaretechnik', 'Braces'], ['Softwareentwicklung', 'Braces'], ['Webentwicklung', 'Braces'],
    ['Mobile App Development', 'Braces'], ['Computergrafik', 'DraftingCompass'], ['Cloud Computing', 'Network'],
    ['Mensch-Computer-Interaktion', 'MousePointerClick'], ['Robotik', 'Gauge'], ['Betriebssysteme', 'Cpu'],
  ],
  Ingenieurwesen: [
    ['Elektrotechnik', 'CircuitBoard'], ['Grundlagen der Elektrotechnik', 'CircuitBoard'], ['Elektronik', 'CircuitBoard'],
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
    ['Marketing', 'Megaphone'], ['Personalmanagement', 'UsersRound'], ['Projektmanagement', 'BriefcaseBusiness'],
    ['Entrepreneurship', 'Rocket'], ['E-Commerce', 'Megaphone'], ['Qualitätsmanagement', 'BadgeCheck'],
  ],
  Recht: [
    ['Recht', 'Scale'], ['Bürgerliches Recht', 'Scale'], ['Wirtschaftsrecht', 'Scale'], ['International Law', 'Scale'],
    ['Kriminologie', 'Users'],
  ],
  Sprachen: [
    ['Englisch', 'Languages'], ['Business English', 'Languages'], ['Französisch B1', 'Languages'],
    ['Linguistik', 'Languages'], ['Deutsch als Fremdsprache', 'Languages'],
  ],
  'Geistes- und Sozialwissenschaften': [
    ['Philosophie', 'Lightbulb'], ['Ethik', 'Lightbulb'], ['Geschichte', 'ScrollText'], ['Modern History', 'ScrollText'],
    ['Archäologie', 'Amphora'], ['Politikwissenschaft', 'Landmark'], ['Internationale Beziehungen', 'Landmark'],
    ['Soziologie', 'Users'], ['Gender Studies', 'Users'], ['Psychologie', 'Brain'], ['Sozialpsychologie', 'Users'],
    ['Pädagogik', 'School'], ['Allgemeine Didaktik', 'School'], ['Soziale Arbeit', 'Users'],
    ['Frühpädagogik', 'School'], ['Literaturwissenschaft', 'BookOpenText'], ['Germanistik', 'BookOpenText'], ['Kommunikation', 'MessagesSquare'], ['Rhetorik', 'MessagesSquare'],
    ['Journalismus', 'MessagesSquare'], ['Forschungsmethoden', 'ProgressBars'],
  ],
  'Kunst, Medien & Design': [
    ['Kunstgeschichte', 'Palette'], ['Malerei', 'Palette'], ['Grafikdesign', 'Palette'], ['Produktdesign', 'Palette'],
    ['Musik', 'Music'], ['Musiktheorie', 'Music'], ['Filmwissenschaft', 'Palette'], ['Fotografie', 'Palette'],
    ['Theaterwissenschaft', 'Palette'], ['Medienwissenschaft', 'MessagesSquare'], ['Modedesign', 'Palette'],
  ],
  Sport: [['Sportwissenschaft', 'Dumbbell'], ['Trainingslehre', 'Dumbbell'], ['Sport', 'Dumbbell']],
  'Landwirtschaft & Umwelt': [
    ['Landwirtschaft', 'Tractor'], ['Agrarökonomie', 'Tractor'], ['Forstwirtschaft', 'Trees'],
    ['Umweltwissenschaften', 'Leaf'], ['Nachhaltigkeit', 'Leaf'], ['Ökologie', 'Leaf'],
    ['Ernährungswissenschaft', 'Apple'], ['Lebensmitteltechnologie', 'Apple'], ['Wasserwirtschaft', 'Droplets'],
  ],
  'Tourismus & Theologie': [
    ['Tourismusmanagement', 'Plane'], ['Hotelmanagement', 'Plane'], ['Theologie', 'Church'],
    ['Religionswissenschaft', 'Church'], ['Immobilienwirtschaft', 'BriefcaseBusiness'],
  ],
}

describe('Wortliste – Fachbereiche', () => {
  describe.each(Object.entries(EXAMPLES))('%s', (_area, examples) => {
    it.each(examples)('%s -> %s', (name, icon) => {
      expect(iconFor(name)).toBe(icon)
    })
  })
})

describe('Wortliste – Matching', () => {
  it('erkennt englische Modulnamen', () => {
    expect(iconFor('Linear Algebra')).toBe('Sigma')
    expect(iconFor('Organic Chemistry')).toBe('FlaskConical')
    expect(iconFor('Software Engineering')).toBe('Braces')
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
    expect(iconFor('Projektmanagement')).toBe('BriefcaseBusiness')
    expect(iconFor('Softwarearchitektur')).toBe('Braces')
    expect(iconFor('Rechnerarchitektur')).toBe('Cpu')
    expect(iconFor('Datenschutzrecht')).toBe('Network')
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
    expect(iconFor('Modul A', 'ETE-200')).toBe('CircuitBoard')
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
    expect(iconFor('Approximation')).toBe(null)
    expect(iconFor('Logistik')).toBe('Truck')
    expect(iconFor('Transport')).toBe('Truck')
  })
})

describe('Wortliste – robuste Erkennung', () => {
  it.each([
    ['Einführung in die Mikrobiologie', 'Dna'],
    ['Werkstofftechnik II', 'Cog'],
    ['Wirtschaftsrecht', 'Scale'],
    ['Softwareentwicklung', 'Braces'],
    ['Physology', 'HeartPulse'],
    ['Analysis 1', 'Sigma'],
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

  it('zeigt eindeutige Begriffe auf das genaue Subfield statt nur auf das Field', () => {
    expect(matchSubjectCategory({ name: 'Chirurgie' })).toBe(2746)
    expect(matchSubjectCategory({ name: 'Kinderanästhesiologie' })).toBe(2703)
    expect(matchSubjectCategory({ name: 'Sozialpsychologie' })).toBe(3207)
    expect(matchSubjectCategory({ name: 'Biomechanik' })).toBe(2204)
    expect(matchSubjectCategory({ name: 'Lineare Algebra' })).toBe(2602)
    expect(matchSubjectCategory({ name: 'Grundlagen der Organischen Chemie' })).toBe(1605)
    expect(matchSubjectCategory({ name: 'Anorganische Chemie' })).toBe(1604)
    expect(matchSubjectCategory({ name: 'Analysis' })).toBe(26) // mehrdeutig: bleibt beim Field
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

  it('zählt Tippfehler nicht als sicheren Treffer', () => {
    expect(matchSubjectCategory({ name: 'Statsitik' })).toBeNull()
    expect(matchSubjectCategoryByTypo({ name: 'Statsitik' })).toBe(2613)
    expect(matchSubjectCategoryByTypo({ name: 'Stati' })).toBeNull() // unter 6 Zeichen
  })

  it('nutzt Tippfehler-Treffer nur, wenn sie eindeutig und nah genug sind', () => {
    expect(iconFor('Medizen')).toBe(null) // gleich nah an "medizin" und "medien"
    expect(iconFor('Rechnen')).toBe(null) // anderer Anfangsbuchstabe als "zeichnen"
    expect(iconFor('Numismatik')).toBe(null)
  })

  it('ignoriert Füllwörter', () => {
    expect(iconFor('Modul I Teil 2')).toBe(null)
    expect(iconFor('Übung zur Vorlesung Statistik II')).toBe('ProgressBars')
  })

  it('hält die Reihenfolge Stamm > Teilwort > Tippfehler > zweite Stufe ein', () => {
    expect(iconFor('Bauwirtschaftsrecht')).toBe('Scale')
    expect(iconFor('Biotechnik')).not.toBe('Wrench')
    expect(iconFor('Biolgie-Seminar')).toBe('Dna')
  })
})

describe('Wortliste – ohne Treffer', () => {
  it('liefert bei Unbekanntem und allgemeinen Begriffen null', () => {
    expect(iconFor('Heraldik')).toBe(null)
    expect(iconFor('Grundlagen')).toBe(null)
    expect(iconFor('Oberseminar')).toBe(null)
    expect(iconFor('', '')).toBe(null)
    expect(iconFor(null, null)).toBe(null)
    expect(matchSubjectCategory()).toBeNull()
    expect(matchSubjectCategoryByTypo()).toBeNull()
  })
})

describe('normalizeForMatching', () => {
  it.each([
    ['Ökonometrie', 'oekonometrie'],
    ['Straße', 'strasse'],
    ['Café-Kultur', 'cafe kultur'],
    ['MAT101', 'mat 101'],
    ['Arıcılık', 'aricilik'],
    ['İş Hukuku', 'is hukuku'],
    ['Œnologie', 'oenologie'],
    ['  IT-Sicherheit! ', 'it sicherheit'],
  ])('%s -> %s', (input, expected) => {
    expect(normalizeForMatching(input)).toBe(expected)
  })
})


describe('normalizeForMatching – internationale Schriftzeichen', () => {
  it.each(['الرياضيات', '物理学', '日本語', 'Математика', 'हिन्दी'])(
    'erhält Schriftzeichen: %s', (name) => {
      expect(normalizeForMatching(name)).toBe(name.toLowerCase().normalize('NFC'))
    },
  )
})
