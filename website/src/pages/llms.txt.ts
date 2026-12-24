// A plain list of pages for AI assistants (llmstxt.org). Search engines do not use it.
import type { APIContext } from 'astro';
import { getPosts } from '../lib/posts';
import { APP_IS_LIVE } from '../lib/site';

export const GET = async ({ site }: APIContext) => {
  const link = (path: string, name: string, about: string) => `- [${name}](${new URL(path, site)}): ${about}`;
  return new Response(
    [
      '# Rakta Bandhan',
      '',
      `> A free blood donor app for India, run by a Rotary club in Chennai as a project of Madras Cosmos Charitable Trust. ${APP_IS_LIVE ? 'The Android app is on Google Play.' : 'The Android app is not on Google Play yet.'} It is not a blood bank and does not hold, test or sell blood.`,
      '',
      '## Finding blood',
      link('/need-blood', 'Need blood now', 'what to do first, and a tool that writes a clear blood request'),
      link('/blood-banks-chennai', 'Blood banks in Chennai', 'names, areas and phone numbers from the government’s list'),
      '',
      '## Articles, with sources',
      ...(await getPosts()).map((p) => link(`/blog/${p.id}`, p.data.title, p.data.description)),
      '',
      '## About',
      link('/about', 'About', 'who runs Rakta Bandhan and why'),
      link('/how-it-works', 'How it works', 'one request, from the family and from the donor'),
      link('/vision', 'Vision and mission', 'what we want, why it matters and what is new'),
      link('/donate', 'Give blood', 'who can donate and what the day is like'),
      link('/club', 'Rotary Club of Madras Cosmos', 'the club that manages Rakta Bandhan, and its president, Rtn. CA Adarsh Betala'),
      link('/mission-35', 'Mission 35', 'the 35 projects of the club’s 35th year'),
      link('/partner', 'Partner with us', 'for hospitals, clubs, colleges and companies'),
      link('/support', 'Help and contact', 'questions and our email address'),
      '',
    ].join('\n'),
  );
};
