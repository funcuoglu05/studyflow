# studyflow
Webbasierte Studienorganisations-App

## Datenquellen

- **Fachgebiets-Taxonomie:** [OpenAlex](https://openalex.org) (Domains, Fields, Subfields, Topics),
  lizenziert unter [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Eine schlanke Kopie
  liegt in `backend/src/data/openalexTaxonomy.json` und wird mit `npm run taxonomy:fetch` (im Ordner
  `backend`) aktualisiert.
- **Modul-Icons:** Das Backend ordnet Modulnamen über [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/)
  (Modell `@cf/baai/bge-m3`) einem Fachgebiet und Icon zu. Übertragen wird nur der Modulname. Nötig sind
  `CF_ACCOUNT_ID` und `CF_AI_TOKEN` in `backend/.env`; ohne sie oder bei einem Ausfall gelten Wortliste und Tabelle.
  - `npm run catalog:embed` berechnet die Vektoren in `backend/src/data/embeddingCatalog/` neu (nötig nach
    Änderungen an `openalexTaxonomy.json` oder `iconCandidates.json`).
  - `npm run icons:update` berechnet Module nach, die während eines Ausfalls angelegt wurden.
