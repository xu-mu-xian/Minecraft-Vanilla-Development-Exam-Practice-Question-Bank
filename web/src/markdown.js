import MarkdownIt from 'markdown-it';
import { katex } from '@mdit/plugin-katex';

const markdown = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
}).use(katex, { throwOnError: false });

export function renderMarkdown(source) {
  return markdown.render(String(source ?? ''));
}
