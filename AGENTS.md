# AGENTS.md

This file provides guidance to coding agents, including Claude Code (claude.ai/code), when working with code in this repository.

Program Tour is a Chrome extension that gives guided tours of GitHub repositories. An agent writes the tours, and the extension plays them in Chrome's side panel.

## Working with the user

The user makes the design calls. Offer options with a recommendation.

Make changes through pull requests instead of committing directly to `main`. Explain what changed, and include captioned screenshots when the change is visible in the extension.

## Structure

- `extension/`: the extension, in plain JavaScript with no build step.
  - `background.js` opens the side panel, and `panel.js` runs the tour.
  - `location.js` turns a tour step into a GitHub link. The tour checker uses it too.
  - `tours/<owner>/<repo>/`: one tour per repo, with its images. The folder names are lowercase.
- `.claude/skills/write-tour/`: how to write a tour, and the file format.
- `scripts/check-tour.mjs`: checks a tour against a clone of its repo.
- `store/`: text and images for the Chrome Web Store.

## Technical decisions

- The extension never changes GitHub's pages. It opens links to specific lines and lets GitHub highlight them, so changes to GitHub's layout don't break it.
- Tours use the CodeTour format with a few added fields, so they're still valid CodeTour files.
- Keep permissions to a minimum. If the extension starts reading, storing or sending anything new, update `PRIVACY.md` and `store/listing.md`.

## Testing

There are no automated tests. To try a change in Chrome, load `extension/` as an unpacked extension. Agents can do this in headless Chrome with a temporary profile: start it with `--remote-debugging-pipe --enable-unsafe-extension-debugging`, then use the DevTools commands `Extensions.loadUnpacked` and `Extensions.triggerAction`.
