// Connects phone confirmation to WhatsApp (Meta Cloud API). Copy the permanent
// system-user token in Meta Business settings, then:
//   node functions/scripts/setup-whatsapp.mjs --phone <phone number ID> --waba <WhatsApp Business account ID>
// It checks the number, creates the code message template if it is missing, saves
// the token as the WHATSAPP_TOKEN secret and the number ID in functions/.env, and
// deploys the two functions. The token is never printed or written to disk. Then
// turn on "WhatsApp codes" in the admin Settings page.
// Not on Windows: put the token in the WHATSAPP_TOKEN environment variable instead.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const PROJECT = 'rakta-bandhan-india';
const GRAPH = 'https://graph.facebook.com/v27.0';
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : '') ?? '';
const powershell = (command) => execFileSync('powershell', ['-NoProfile', '-Command', command], { encoding: 'utf8' });
const stop = (message) => { console.error(message); process.exit(1); };

const [phone, waba] = [opt('--phone'), opt('--waba')];
if (!/^\d{8,}$/.test(phone) || !/^\d{8,}$/.test(waba)) stop('Pass --phone <phone number ID> and --waba <WhatsApp Business account ID>; both are long numbers on the WhatsApp > API setup page. Nothing was changed.');
const token = (process.env.WHATSAPP_TOKEN ?? powershell('Get-Clipboard -Raw')).trim();
if (!/^EA\w{40,}$/.test(token)) stop('No Meta token found on the clipboard. Copy the system-user token and run this again. Nothing was changed.');

async function graph(path, body) {
  const res = await fetch(`${GRAPH}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) stop(`Meta refused: ${json.error?.code ?? res.status} ${json.error?.message ?? ''}\nNothing was saved in Firebase.`);
  return json;
}

const number = await graph(`${phone}?fields=display_phone_number,verified_name`);
console.log(`1/3 Number ${number.display_phone_number} (${number.verified_name})`);

const envFile = new URL('../.env', import.meta.url);
const env = readFileSync(envFile, 'utf8');
const name = env.match(/^WHATSAPP_TEMPLATE=(\w+)/m)?.[1] ?? 'rakta_phone_code';
let template = (await graph(`${waba}/message_templates?name=${name}&fields=name,status,language`)).data?.find((t) => t.name === name && t.language === 'en');
template ??= await graph(`${waba}/message_templates`, {
  name, language: 'en', category: 'authentication',
  components: [
    { type: 'body', add_security_recommendation: true },
    { type: 'footer', code_expiration_minutes: 10 },
    { type: 'buttons', buttons: [{ type: 'otp', otp_type: 'copy_code', text: 'Copy code' }] },
  ],
});
console.log(`2/3 Message template ${name}: ${template.status}`);

const run = (command, input) => spawnSync(command, { shell: true, input, stdio: [input ? 'pipe' : 'inherit', 'inherit', 'inherit'] }).status === 0;
if (!run(`firebase functions:secrets:set WHATSAPP_TOKEN --project ${PROJECT} --data-file - --force`, token)) stop('Firebase did not save the token. Read the message above, then run this again.');
writeFileSync(envFile, env.replace(/^WHATSAPP_PHONE_ID=.*$/m, `WHATSAPP_PHONE_ID=${phone}`));
if (!process.env.WHATSAPP_TOKEN) powershell('Set-Clipboard -Value " "');
if (!run(`firebase deploy --project ${PROJECT} --only functions:requestPhoneCode,functions:verifyPhoneCode`)) stop('The token is saved, but the deploy failed. Read the message above, then run the deploy again.');
console.log(`3/3 Live.${template.status === 'APPROVED' ? '' : ' Wait until Meta approves the template,'} then turn on "WhatsApp codes" in the admin Settings page and test with your own number.`);
