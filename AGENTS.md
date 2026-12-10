# Software Engineering & React Coding Guidelines

Beachte bei jeder Programmieraufgabe konsequent die folgenden Software-Engineering-Prinzipien und Best Practices.

## 1. Software-Engineering-Prinzipien

- **Clean Code** – Schreibe sauberen, lesbaren und wartbaren Code.
- **SOLID** – Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.
- **DRY (Don't Repeat Yourself)** – Vermeide Code-Duplikate.
- **KISS (Keep It Simple, Stupid)** – Bevorzuge einfache und verständliche Lösungen.
- **YAGNI (You Aren't Gonna Need It)** – Implementiere nur Funktionen, die tatsächlich benötigt werden.
- **SoC (Separation of Concerns)** – Trenne unterschiedliche Verantwortlichkeiten.
- **LoD (Law of Demeter)** – Vermeide unnötig tiefe Abhängigkeiten.
- **POLA (Principle of Least Astonishment)** – Code soll sich erwartungsgemäß verhalten.
- **POLP (Principle of Least Privilege)** – Vergib nur notwendige Berechtigungen.
- **CoC (Convention over Configuration)** – Bevorzuge etablierte Konventionen.
- **Composition over Inheritance** – Bevorzuge Komposition gegenüber Vererbung.
- **High Cohesion** – Zusammengehörige Aufgaben zusammenhalten.
- **Low Coupling** – Module möglichst unabhängig voneinander gestalten.
- **Encapsulation** – Interne Implementierungsdetails verbergen.
- **Abstraction** – Komplexität durch sinnvolle Abstraktionen reduzieren.
- **Immutability** – Daten möglichst unveränderlich behandeln.
- **Reusability** – Wiederverwendbare Funktionen und Komponenten entwickeln.
- **Modularization** – Code sinnvoll in kleinere Module aufteilen.
- **Refactoring** – Bestehenden Code verbessern, ohne dessen Verhalten zu verändern.

## 2. React-Komponenten und Seitenstruktur

- Halte alle React-Komponenten klein, übersichtlich und überschaubar.
- Erstelle keine unnötig langen Seiten- oder Komponenten-Dateien.
- Teile große Seiten in mehrere kleine, wiederverwendbare Komponenten auf.
- Jede Komponente soll möglichst nur eine klar definierte Aufgabe haben.
- Seiten sollen hauptsächlich die benötigten Komponenten zusammensetzen.
- Lagere wiederverwendbare UI-Elemente in eigene Komponenten aus.
- Verwende beispielsweise separate Komponenten für Buttons, Cards, Modals, Formulare und Tabellen.
- Vermeide riesige Komponenten mit zu viel JSX oder Geschäftslogik.
- Achte auf eine klare und einheitliche Komponentenstruktur.
- Vermeide unnötig tiefe Komponentenverschachtelungen.

## 3. React Hooks und Geschäftslogik

- Lagere komplexe Zustandslogik in eigene Custom Hooks aus.
- Verwende aussagekräftige Namen mit dem Präfix `use`, beispielsweise `useAuth`, `useTasks` oder `useModules`.
- Lagere wiederverwendbare Logik in Custom Hooks aus.
- Trenne Geschäftslogik von der Darstellung der Komponenten.
- Vermeide unnötig viele Zustände und Effects.
- Verwende `useMemo` und `useCallback` nur, wenn sie tatsächlich sinnvoll sind.
- Halte Hooks übersichtlich und auf eine bestimmte Aufgabe konzentriert.

## 4. Dateien und Projektstruktur

- Verwende eine klare und logische Ordnerstruktur.
- Teile Code nach Verantwortlichkeiten auf.
- Lagere API-Aufrufe in separate Service-Dateien aus.
- Lagere Hilfsfunktionen in separate Utility-Dateien aus.
- Trenne Komponenten, Seiten, Hooks, Services und Contexts.
- Vermeide riesige Dateien, die viele unterschiedliche Aufgaben übernehmen.
- Benenne Dateien und Ordner eindeutig und nachvollziehbar.
- Erstelle keine unnötigen Dateien oder Abstraktionen.

## 5. Wiederverwendbarkeit und Wartbarkeit

- Vermeide doppelten Code.
- Verwende gemeinsame Komponenten und Funktionen, wenn sie mehrfach benötigt werden.
- Vermeide unnötige Abhängigkeiten zwischen Komponenten.
- Halte Komponenten möglichst unabhängig voneinander.
- Verwende Props gezielt und sinnvoll.
- Refactore unübersichtlichen oder wiederholten Code.
- Achte darauf, dass Änderungen möglichst wenige andere Komponenten beeinflussen.

## 6. Allgemeine Qualitätsregeln

- Verwende aussagekräftige Variablen-, Funktions- und Klassennamen.
- Schreibe kurze und verständliche Funktionen.
- Vermeide unnötige Verschachtelungen.
- Behandle Fehler sauber.
- Validiere Benutzereingaben.
- Berücksichtige Edge Cases.
- Vermeide Magic Numbers und Magic Strings.
- Halte Formatierung und Programmierstil konsistent.
- Schreibe testbaren Code.
- Achte auf Sicherheit und Performance.

## 7. Verbindliche Regeln bei Änderungen am bestehenden Projekt

- Analysiere zuerst die vorhandene Projektstruktur und den bestehenden Code.
- Halte dich an die bereits verwendeten Technologien und Konventionen.
- Erstelle keine unnötigen neuen Komponenten oder Abstraktionen.
- Ändere keine bestehenden Funktionen, wenn es nicht notwendig ist.
- Wiederhole keine bereits vorhandene Logik.
- Integriere neue Funktionen in die bestehende Architektur.
- Stelle sicher, dass bestehende Funktionen weiterhin funktionieren.
- Bevorzuge kleine, gezielte und nachvollziehbare Änderungen.

## Hauptziel

Erstelle professionellen, sauberen, modularen, wiederverwendbaren und wartbaren Code.

**Besonders wichtig bei React:** Keine riesigen Seiten oder Komponenten. Teile die Anwendung in kleine, übersichtliche Komponenten auf. Lagere Hooks, Geschäftslogik, API-Aufrufe und Hilfsfunktionen sinnvoll in separate Dateien aus.

Beachte alle genannten Prinzipien, ohne sie künstlich zu erzwingen. Die Einfachheit, Lesbarkeit und Wartbarkeit des Codes stehen immer im Vordergrund.