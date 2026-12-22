import MarkdownIt from 'markdown-it';
import { katex } from '@mdit/plugin-katex';

const markdown = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
}).use(katex, { throwOnError: false });

// 只额外放行由生成器构造的 SVG 图片 data URL。Markdown 来源是受信任的题库内容，
// 而且 SVG 通过 <img> 加载时不会执行内嵌脚本；普通的未知 data URL 仍由 markdown-it 拒绝。
const SVG_IMAGE_DATA_URL = /^data:image\/svg\+xml(?:;charset=utf-8)?,/i;
const defaultValidateLink = markdown.validateLink.bind(markdown);
markdown.validateLink = (url) => SVG_IMAGE_DATA_URL.test(String(url)) || defaultValidateLink(url);

// 防止 data:image/svg+xml 被写成 <a href> 的链接（点击后以文档上下文打开可能执行脚本）。
// 图片 token 不走 link_open，只有普通链接会经过这里。
const defaultLinkOpen = markdown.renderer.rules.link_open || ((tokens, idx, options, env, self) => (
  self.renderToken(tokens, idx, options)
));
markdown.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = tokens[idx].attrGet('href') || '';
  if (SVG_IMAGE_DATA_URL.test(href)) tokens[idx].attrSet('href', '#');
  return defaultLinkOpen(tokens, idx, options, env, self);
};

export function renderMarkdown(source) {
  return markdown.render(String(source ?? ''));
}
