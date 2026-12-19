# MHS Simulator

Open this folder in VS Code. Use the Live Server extension on index.html, or run `python -m http.server 8000` in this folder and open http://localhost:8000.

## Edit the game

- **edit.js** controls Joe's name, image, size, quest dialogue and YouTube music for each area. Replace assets/joe.png or change the image path. The image appears as a flat billboard that faces the player. PNG, JPEG and WebP work.
- **app.js** contains gameplay, the renderer, quests and the map editor.
- **map.js** contains the starting layout. Use the in-game editor for layout changes. Export JSON, then replace the object after `window.MHS_MAP =` with that JSON. Keep the trailing semicolon.
- **index.html** contains the UI and CSS.

The dialogue placeholders `{found}` and `{remaining}` show quest progress. This quest currently has three records. Editing text does not change its objectives.

Empty music areas inherit Main. IDs or full YouTube video links work in edit.js. Use **Music** to start playback. YouTube needs internet and may refuse embeds opened directly from a local file. The player includes an Open on YouTube fallback.

Saved browser designs may override your starting map or music. Use **Reset to saved layout** to restore map.js, and **Music regions → Reset music to edit.js** to restore configured tracks. Hard reload after code edits.

## Build a shareable copy

Install Node.js, then run `npm run build`. No npm dependencies are needed. This rebuilds MHS-Walk.html and bundle.js. Run it after edits so the editor's **Download HTML** export includes the latest code, settings and local image. The downloaded HTML embeds both floors and can run offline, except YouTube playback.

## GitHub

Create an empty GitHub repository, then use VS Code Source Control to initialize this folder, commit the files and publish it. Or run `git init`, `git add .`, `git commit -m "Add MHS simulator"`, then follow the new repository's instructions to add its remote and push.

For GitHub Pages, publish the repository's main branch and root folder. index.html is the entry point. Rebuild and commit bundle.js after edits. No account credentials are included.

## Controls

WASD to move, mouse to look, Shift to run, E to interact, B to edit, 7 to find Joe. Press Escape to release the mouse. Joe's quest and map progress save locally in the browser.

This is an unofficial fan project. The supplied Joe photograph is included in assets. Check permission to use third-party photos and music before publishing publicly.
