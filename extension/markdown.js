// Renders the Markdown that tours use: paragraphs, lists, code blocks, bold, italics, code, links
// and images. It creates elements directly, so HTML in a tour is shown as text and never runs.

const INLINE = new RegExp([
  '`(?<code>[^`]+)`',
  '!\\[(?<caption>[^\\]]*)\\]\\((?<image>[^)\\s]+)\\)',
  '\\[(?<text>[^\\]]+)\\]\\((?<link>https?://[^)\\s]+)\\)',
  '\\*\\*(?<bold>.+?)\\*\\*',
  '\\*(?<italic>[^*\\s][^*]*)\\*',
].join('|'), 'g');

const LIST_ITEM = /^\s*(?:[-*]|(\d+)\.)\s+(.*)/;

/** Image paths are relative to `baseUrl`. */
export function renderMarkdown(markdown, baseUrl) {
  const fragment = document.createDocumentFragment();
  // The odd parts are the contents of ``` code blocks.
  markdown.split(/^```.*\n([\s\S]*?)^```\s*$/m).forEach((part, i) => {
    if (i % 2) {
      fragment.append(element('pre', element('code', part)));
      return;
    }
    for (const block of part.split(/\n\s*\n/)) {
      if (block.trim()) fragment.append(...renderBlock(block.trim(), baseUrl));
    }
  });
  return fragment;
}

function renderBlock(block, baseUrl) {
  const elements = [];
  for (const line of block.split('\n')) {
    const item = line.match(LIST_ITEM);
    const tag = item ? (item[1] ? 'ol' : 'ul') : 'p';
    const last = elements.at(-1);
    if (item) {
      const list = last?.localName === tag ? last : element(tag);
      if (list !== last) elements.push(list);
      list.append(element('li', ...renderInline(item[2], baseUrl)));
    } else if (last) {
      // A line that doesn't start a new item continues the paragraph or item before it.
      (last.localName === 'p' ? last : last.lastChild).append(' ', ...renderInline(line.trim(), baseUrl));
    } else {
      elements.push(element('p', ...renderInline(line, baseUrl)));
    }
  }
  return elements;
}

function renderInline(text, baseUrl) {
  const nodes = [];
  let end = 0;
  for (const match of text.matchAll(INLINE)) {
    nodes.push(text.slice(end, match.index));
    end = match.index + match[0].length;
    const { code, caption, image, text: linkText, link, bold, italic } = match.groups;
    if (code) nodes.push(element('code', code));
    if (image) nodes.push(renderImage(new URL(image, baseUrl).href, caption));
    if (link) nodes.push(newTabLink(link, ...renderInline(linkText, baseUrl)));
    if (bold) nodes.push(element('strong', ...renderInline(bold, baseUrl)));
    if (italic) nodes.push(element('em', ...renderInline(italic, baseUrl)));
  }
  nodes.push(text.slice(end));
  return nodes;
}

/** Clicking the image opens it at full size. */
function renderImage(url, caption) {
  const image = element('img');
  image.src = url;
  image.alt = caption;
  return element('span', newTabLink(url, image), element('small', caption));
}

function newTabLink(url, ...children) {
  const link = element('a', ...children);
  link.href = url;
  link.target = '_blank';
  return link;
}

function element(tag, ...children) {
  const node = document.createElement(tag);
  node.append(...children);
  return node;
}
