// Connects the live functions to Resend. Copy the API key in Resend, then:
//   node functions/scripts/set-resend-key.mjs [--to someone@example.com]
// It emails a test first and stops if that fails, saves the key as the SMTP_URL
// secret, points the functions that use it at the new version, and asks the live
// sign-in function for a real code. The key is never printed or written to disk.
// Not on Windows: put the key in the RESEND_KEY environment variable instead.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import nodemailer from 'nodemailer';

const PROJECT = 'rakta-bandhan-india';
const LIVE_SIGN_IN = `https://asia-south1-${PROJECT}.cloudfunctions.net/requestLoginCode`;
const args = process.argv.slice(2);
const to = args.includes('--to') ? args[args.indexOf('--to') + 1] : 'raktabandhan2026@gmail.com';
const powershell = (command) => execFileSync('powershell', ['-NoProfile', '-Command', command], { encoding: 'utf8' });
const stop = (message) => { console.error(message); process.exit(1); };

const key = (process.env.RESEND_KEY ?? powershell('Get-Clipboard -Raw')).trim();
if (!/^re_\w{16,}$/.test(key)) stop('No Resend key found. In Resend, create an API key, press its copy button, and run this again. Nothing was changed.');
const from = readFileSync(new URL('../.env', import.meta.url), 'utf8').match(/^MAIL_FROM="?([^"\r\n]+)/m)?.[1];
if (!from) stop('MAIL_FROM is missing in functions/.env. Nothing was changed.');
const smtp = `smtps://resend:${key}@smtp.resend.com:465`;

try {
  const sent = await nodemailer.createTransport(smtp).sendMail({
    from, to,
    subject: 'Rakta Bandhan email is connected',
    text: 'This test was sent through Resend from raktabandhan.com. A sign-in code should follow in a minute.',
  });
  console.log(`1/3 Test email accepted by Resend for ${to} (${sent.response})`);
} catch (e) {
  stop(`Resend refused the test email: ${String(e.response ?? e.code ?? 'no answer').replaceAll(key, '***')}\nCheck that the domain says Verified and the key is new. Nothing was changed.`);
}

// --force moves the functions to the new version and removes the old one. Firebase
// skips that without --interactive, because here the key arrives through a pipe.
const saved = spawnSync(`firebase functions:secrets:set SMTP_URL --project ${PROJECT} --data-file - --interactive --force`, {
  shell: true, input: smtp, stdio: ['pipe', 'inherit', 'inherit'],
});
if (saved.status !== 0) stop('Firebase did not finish saving the key. Read the message above, then run this again.');
if (!process.env.RESEND_KEY) powershell('Set-Clipboard -Value " "');
console.log('2/3 Key saved in Firebase and cleared from the clipboard.');

const answer = await fetch(LIVE_SIGN_IN, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ data: { email: to } }),
});
const body = await answer.json().catch(() => ({}));
if (!body.result?.sent) stop(`3/3 The key is saved, but the live sign-in did not send a code: ${body.error?.message ?? answer.status}\nIf the live functions are older than functions/.env, deploy requestLoginCode so it sends from ${from}.`);
console.log(`3/3 The live sign-in function sent a code to ${to}. Check the inbox and the spam folder.`);
