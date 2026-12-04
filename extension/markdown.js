import { marked } from './vendor/marked/marked.esm.js';

// Tours can come from any repo. setHTML() always removes scripts, and this also removes
// elements that could restyle the panel or ask for information.
const sanitizer = {
  removeElements: ['base', 'button', 'form', 'input', 'link', 'meta', 'select', 'style', 'textarea'],
};

/** Shows a step's description in `element`. */
export function showDescription(element, description, { imageBase, linkBase, stepCount }) {
  // CodeTour's own additions to Markdown: ">> command" is a shell command, and [#2] links to step 2.
  const commands = description.replace(/^>> *(.+)/gm, '`$1`');
  const stepLinks = Array.from({ length: stepCount }, (_, i) => `[#${i + 1}]: #${i + 1}`).join('\n');

  const html = marked.parse(`${commands}\n\n${stepLinks}`, {
    walkTokens(token) {
      if (token.type === 'image') token.href = URL.parse(token.href, imageBase)?.href ?? '';
      if (token.type !== 'link' || token.href.startsWith('#')) return;
      // Links to VS Code commands can't work here, so only their text is shown.
      if (token.href.startsWith('command:')) token.type = 'text';
      else token.href = URL.parse(token.href, linkBase)?.href ?? '';
    },
  });
  element.setHTML(html, { sanitizer });

  for (const image of element.querySelectorAll('img')) addCaption(image);
}

/** Shows the image's description below it, and opens the image at full size when it's clicked. */
function addCaption(image) {
  const link = document.createElement('a');
  const caption = document.createElement('small');
  link.href = image.src;
  caption.textContent = image.alt;
  image.replaceWith(link, caption);
  link.append(image);
}
