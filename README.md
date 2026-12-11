# Studie-app

Persoonlijke PWA die de studieplanning uit een privé Obsidian-vault (GitHub) toont: deze week (leerdoel, uren, stof), voortgang per vak en deadlines. Kleine wijzigingen (taak afvinken, uren loggen, status van een leereenheid) worden direct als commit in de vault opgeslagen.

Deze repo bevat **alleen code, geen data**. De app haalt de data live op via de GitHub API met een fine-grained token dat alleen in de browser van het apparaat staat (`localStorage`).

## Stack

Vite + Svelte 5 + TypeScript · `yaml` voor frontmatter · eigen service worker (offline app-schil) · GitHub Pages via Actions.

## Datamodel

De app leest `Studie/**/*.md` in de vault op basis van `type` in de frontmatter:

- `weekreview` – weeknotitie: `week`, `van`, `tot`, `module`, `planweek`, `leerdoel`, `uren_gepland`, `uren_gestudeerd`; taken als checklist onder `## Plan deze week`.
- `module` – vak: `code`, `ec`, `start`, `einde`, `status`, `leereenheden` (lijst met `nr`, `titel`, `deel`, `blz`, `week_start`, `week_af`, `status`) of `hoofdstukken` (`nr`, `titel`, `gedaan`, `totaal`).
- `deadline` – `deadline`, `tijd`, `soort`, `module`, `status`, `afmelden_tot`.

## Ontwikkelen

```bash
npm install
npm run dev          # http://localhost:5173/?today=2027-01-06 om een datum te simuleren
npm test             # unit tests; VAULT_DIR=/pad/naar/vault npm test draait ook tegen een lokale vault
npm run check        # typecheck
```

## Token

GitHub → Settings → Developer settings → Fine-grained tokens → alleen de vault-repo, *Contents: Read and write*.
