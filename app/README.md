# Flashkats app

Flashcard PWA with the cat Cami. Runs offline, data stays on the device (IndexedDB).

## Run

```
npm install
npm run dev      # http://localhost:5173 (add ?demo to fill sample data)
npm test         # scheduler, queue, stats, CSV, backup
npm run build    # output in dist/
```

## Deploy (GitHub Pages)

1. Create a GitHub repository and push this folder to the `main` branch (the workflow is in `.github/workflows/deploy.yml`).
2. In the repository open Settings, Pages, and set Source to "GitHub Actions".
3. Every push to `main` tests, builds and publishes the app.

The app uses relative paths and a hash router, so it works under `https://<user>.github.io/<repo>/`.

## Sync with Google Drive (free, one time setup)

1. Open Google Cloud Console and create a project.
2. Enable the "Google Drive API".
3. Set up the OAuth consent screen (External) and add yourself as a test user.
4. Create an OAuth client ID of type "Web application". Add these Authorized JavaScript origins: `https://<user>.github.io` and `http://localhost:5173`.
5. Copy the Client ID into Flashkats, Settings, Google Drive sync, then press "Sync now".

The data is saved as one hidden file in your own Drive app data folder. Rows are merged by last edit time.

## Structure

- `src/srs` replaceable scheduler (SM-2 now, FSRS later)
- `src/db` Dexie schema and services (decks, cards, study, stats, backup)
- `src/i18n` Vietnamese, English, German
- `src/pages` one file per screen
- `src/styles/theme.css` design tokens shared with the wireframes
- `scripts/shoot.mjs` dev helper: screenshots through headless Edge

## Not built yet

Cloud sync, rich text and images on cards, text to speech, study modes other than flip cards, 12 badges, notifications.
