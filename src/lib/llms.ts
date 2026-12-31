import { llms } from 'fumadocs-core/source/llms';
import type { InferPageType } from 'fumadocs-core/source';

import { source } from './source';

export const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://docs.gryt.chat';

/** How Gryt is introduced to a model before it reads anything else. */
export const SITE_SUMMARY = [
  'Gryt is source-available voice, text and video chat you host yourself. Voice runs',
  'on its own engine, written in C, sending Opus over an encrypted transport of',
  'its own rather than WebRTC. It has desktop, web and phone apps, and each',
  'community runs its own server.',
].join('\n');

/** Root-relative links have no origin to resolve against once the text leaves the site. */
function absolutiseLinks(markdown: string): string {
  return markdown.replace(/\]\(\/(?!\/)/g, `](${BASE_URL}/`);
}

/** One page as markdown, with a heading and a link back to the real thing. */
async function renderPage(page: InferPageType<typeof source>): Promise<string> {
  const body = absolutiseLinks(await page.data.getText('processed'));

  return [
    `# ${page.data.title}`,
    '',
    `Source: ${BASE_URL}${page.url}`,
    page.data.description ? `\n${page.data.description}` : '',
    '',
    body.trim(),
  ].join('\n');
}

export const docsLlms = llms(source, { renderPage });

/** The page tree as a markdown list, each link pointing at that page's .md copy. */
export async function llmsIndex(): Promise<string> {
  const index = await docsLlms.index();
  return index.replace(/\]\((\/docs[^)\s]*)\)/g, `](${BASE_URL}$1.md)`);
}
