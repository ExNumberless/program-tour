# Program Tour

A Chrome extension that gives guided tours of GitHub repositories. The tour runs in Chrome's side panel, and each step shows the code it's about on GitHub.

Claude Code writes the tours, and the extension plays them.

![The side panel explains how the game finds the tile under the mouse, and GitHub highlights that function](store/screenshot-2.png)

## Install

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose the `extension` folder.

## Take a tour

Open a repo that has a tour, such as [untitled-farming-game](https://github.com/ExNumberless/untitled-farming-game), and click the Program Tour icon. Chrome may have put it in the Extensions (puzzle piece) menu.

## Add a tour

Open Claude Code in this folder and ask for one, for example:

> /write-tour https://github.com/owner/repo

Tours are saved in `extension/tours/<owner>/<repo>/`. You don't need to reload the extension to see a new one. The [write-tour skill](.claude/skills/write-tour/SKILL.md) describes the file format.

## License and credit

You can use, change and share this code under the [Apache License 2.0](LICENSE). If you share it or something built from it, you must keep the copyright notices and include the credit in [NOTICE](NOTICE).
