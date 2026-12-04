# Chrome Web Store listing

To make the file to upload, raise `version` in `extension/manifest.json` if this isn't the first upload, then run this from the project root:

```bash
rm -f program-tour.zip && (cd extension && zip -rX ../program-tour.zip . -x '*.DS_Store')
```

Upload it in the [developer dashboard](https://chrome.google.com/webstore/devconsole), and fill in the rest from here.

## Store listing

- **Category:** Developer Tools
- **Language:** English
- **Screenshots:** `screenshot-1.png` to `screenshot-3.png`
- **Small promo tile:** `promo-440x280.png`
- **Homepage URL:** https://github.com/ExNumberless/program-tour
- **Support URL:** https://github.com/ExNumberless/program-tour/issues

**Description:**

> Take a guided tour of a GitHub repository.
>
> Program Tour walks you through a project in a sensible order: what it does, how it starts, and how its main features work. Explanations and screenshots appear in the side panel while GitHub shows the code for each step.
>
> This is an early version that includes one tour, of a small farming game: github.com/ExNumberless/untitled-farming-game

## Privacy practices

- **Single purpose:** Shows guided tours of GitHub repositories.
- **Why it needs `activeTab`:** To find out which GitHub repository is open when the user clicks the icon.
- **Why it needs `sidePanel`:** To show the tour next to the code.
- **Remote code:** No.
- **Data usage:** Select "Web history". The extension remembers which repositories the user has toured. It only stores this in the browser, but Google asks developers to disclose that too.
- **Privacy policy URL:** https://github.com/ExNumberless/program-tour/blob/main/PRIVACY.md
