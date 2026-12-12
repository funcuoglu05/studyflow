# studyflow
Webbasierte Studienorganisations-App

## Datenquellen

- **Fachgebiets-Taxonomie:** [OpenAlex](https://openalex.org) (Domains, Fields, Subfields, Topics),
  lizenziert unter [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Eine schlanke Kopie
  liegt in `backend/src/data/openalexTaxonomy.json` und wird mit `npm run taxonomy:fetch` (im Ordner
  `backend`) aktualisiert.
- **Modul-Icons:** Das Backend ordnet Modulnamen über [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/)
  einem Fachgebiet (`@cf/baai/bge-m3`) und Icon (Sprachmodell `@cf/google/gemma-4-26b-a4b-it`) zu. Übertragen wird nur der Modulname. Nötig sind
  `CF_ACCOUNT_ID` und `CF_AI_TOKEN` in `backend/.env`; ohne sie oder bei einem Ausfall gelten Wortliste und Tabelle.
  - `npm run catalog:embed` berechnet die Vektoren in `backend/src/data/embeddingCatalog/` neu (nötig nach
    Änderungen an `openalexTaxonomy.json` oder `iconCandidates.json`).
  - `npm run icons:update` berechnet Module neu, die während eines Ausfalls oder mit einer älteren
    `ICON_DECISION_VERSION` angelegt wurden. Diese Version nach Änderungen an Modell, Prompt oder
    Icon-Bedeutungen erhöhen.
  - Ein Tageszähler in der Datenbank hält das kostenlose Kontingent (10.000 Neurons pro Tag) ein.
