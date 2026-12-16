# GymTrack

Mobiele fitness-webapp (PWA) met Next.js 15, TypeScript en Tailwind CSS 4. Alle gegevens worden lokaal opgeslagen (localStorage).

## Starten

```bash
npm install
npm run dev        # ontwikkelserver op http://localhost:3000
npm run build && npm start   # productie (aanbevolen om de PWA te installeren)
```

## Structuur

- `src/lib/exercises.ts` – 82 oefeningen (60 kracht + 22 voetbal) met uitleg, techniek, tips en materiaal
- `src/lib/programs.ts` – 13 programma's (beginner/gemiddeld/gevorderd · PPL, Upper/Lower, Full Body, voetbal)
- `src/lib/store.tsx` – app-state + opslag in localStorage (sleutel `gymtrack:v1`)
- `src/lib/stats.ts` – PR's, geschat 1RM (Epley), volume, streaks
- `src/app/*` – pagina's: home, bibliotheek, schema's (+ editor), training, voortgang, profiel, planning
- `public/sw.js` + `src/app/manifest.ts` – PWA (offline, installeerbaar)

Installeren op telefoon: open de app via HTTPS (bijv. na deployen op Vercel) → Safari: Deel → "Zet op beginscherm"; Chrome: menu → "App installeren".

## Online zetten (GitHub Pages)

Bij elke push naar `main` bouwt `.github/workflows/deploy.yml` een statische export (`npm run export`) en publiceert die op
`https://<gebruikersnaam>.github.io/<repo>/`. Zet in de repo onder **Settings → Pages → Source** de optie **GitHub Actions** aan.
