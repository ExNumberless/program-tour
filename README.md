# Program Tour

A Chrome extension that gives guided tours of GitHub repositories. The tour runs in Chrome's side panel, and each step shows the code it's about on GitHub.

It plays two kinds of tours:

- Tours in a public repo's own `.tours` folder, including ones made with [CodeTour](https://github.com/microsoft/codetour) for VS Code.
- Tours that come with the extension, for repos that don't have their own. There aren't any yet.

![The first five steps of a tour of untitled-farming-game. GitHub shows the code for each step as the reader clicks Next](docs/demo.gif)

## Install

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose the `extension` folder.

## Take a tour

Open a repo that has a tour, such as [untitled-farming-game](https://github.com/ExNumberless/untitled-farming-game) or [this one](https://github.com/ExNumberless/program-tour), and click the Program Tour icon. If the repo has several tours, choose one from the menu at the top. Chrome may have put the icon in the Extensions (puzzle piece) menu.

![A tour from the .tours folder of Azure-Samples/serverless-chat-langchainjs, with the code for the current step highlighted](docs/repo-tour.png)

## Add a tour

Open Claude Code in this folder and ask for one, for example:

> /write-tour https://github.com/owner/repo

If you can change the repo, the tour goes in its `.tours` folder, and the extension can play it once it's on the default branch. Otherwise, it's saved with the extension in `extension/tours/`. The [write-tour skill](.claude/skills/write-tour/SKILL.md) describes the file format.

## License and credit

You can use, change and share this code under the [Apache License 2.0](LICENSE). If you share it or something built from it, you must keep the copyright notices and include the credit in [NOTICE](NOTICE).

The extension includes [marked](https://github.com/markedjs/marked), which has [its own license](extension/vendor/marked/LICENSE).
