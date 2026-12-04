---
name: write-tour
description: Write a guided tour of a GitHub repository for the Program Tour extension. Use when asked to create or update a tour of a repo.
---

Write a tour that helps a programmer who has never seen the repo understand how it works.

## Steps

1. Get a local clone of the repo. Use the latest commit that is on GitHub, because the tour links to it.
2. Read the code until you can explain how the program starts and how its main features work.
3. Choose the route, then write the tour. See [Where to save it](#where-to-save-it).
4. If the program has a GUI, add screenshots. Run the app and take them yourself. Put them in `images/` next to the tour, or use ones the repo already has. Don't link to images on other sites.
5. Run `node scripts/check-tour.mjs <tour> <clone>`. Fix every problem, and check that the printed lines are the ones each step describes.

## Where to save it

- **If the user can change the repo:** save it in the repo as `.tours/main.tour`. Leave out `ref`, because the extension shows the commit where the tour was last edited. Image paths start at the top of the repo, such as `.tours/images/window.png`. Commit the tour along with or after the code it describes.
- **Otherwise:** save it in this project as `extension/tours/<owner>/<repo>/main.tour`, with the owner and repo in lowercase. Set `ref` to the full hash of the commit it describes. Image paths start at the tour's folder, such as `images/window.png`.

## Choosing the route

- Start with what the program does and how the project is organized. Then follow the program as it starts up. Then take the main features one at a time, following each from the user's action to its result.
- Leave things out. Most tours need 8 to 15 steps. Skip code that a reader could work out alone once they understand the rest.
- Each step makes one point, and only relies on things that earlier steps explained.

## Writing a step

- Explain why the code is there and how it connects to the rest. The reader can already see the code, so don't describe it line by line.
- Keep it to one to three short paragraphs, and highlight only the lines you discuss.
- Use a screenshot when it connects something the user sees to the code behind it. Use a GIF when the movement matters.

## Format

Tours use the [CodeTour](https://github.com/microsoft/codetour) format, with `chapter` and `related` added.

```json
{
  "title": "How the app works",
  "steps": [
    {
      "chapter": "Startup",
      "title": "Where the program begins",
      "file": "src/main.py",
      "line": 24,
      "selection": { "start": { "line": 10, "character": 1 }, "end": { "line": 24, "character": 1 } },
      "description": "Markdown text.\n\n![A caption](.tours/images/window.png)",
      "related": [{ "title": "The settings it loads", "file": "config.json", "line": 3 }]
    }
  ]
}
```

- `chapter` goes on the first step of each chapter only.
- Use `file` with `line` for one line. To highlight several lines, add `selection` and set `line` to the last one.
- Use `directory` instead of `file` to show a folder. Leave both out to show the top of the repo.
- `related` links to other code that helps explain the step, such as the code that calls it. Its locations work the same way.
- Descriptions can use any Markdown, but the panel is narrow, so avoid wide tables and long lines of code.
