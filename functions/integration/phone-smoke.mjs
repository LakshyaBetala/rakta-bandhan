// Confirming a phone number by WhatsApp code, on the emulators (nothing is sent).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const { destinationKey } = createRequire(import.meta.url)('../lib/otp.js');
initializeApp({ projectId: 'demo-rakta-bandhan' });
const db = getFirestore();
const FN = 'http://127.0.0.1:5001/demo-rakta-bandhan/asia-south1';
const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const post = (url, body, headers = {}) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) }).then((r) => r.json());
const codeDoc = (uid) => db.doc(`login_codes/${destinationKey('whatsapp', uid)}`);
const numberDoc = (mobile) => db.doc(`login_codes/${destinationKey('whatsapp', mobile)}`);
const indexDoc = (mobile) => db.doc(`phone_index/${destinationKey('whatsapp', mobile)}`);

const digits = String(Date.now()).slice(-8);
const [first, second] = [`98${digits}`, `97${digits}`];

async function member(name, phone) {
  const uid = `phone-${name}-${digits}`;
  await getAuth().createUser({ uid });
  await db.doc(`donors/${uid}`).set({ name, phone, is_banned: false });
  const { idToken } = await post(`${AUTH}/accounts:signInWithCustomToken?key=demo`, { token: await getAuth().createCustomToken(uid), returnSecureToken: true });
  return { uid, call: (fn, data = {}) => post(`${FN}/${fn}`, { data }, { Authorization: `Bearer ${idToken}` }) };
}
const allowResend = (uid, mobile) => Promise.all([codeDoc(uid), numberDoc(mobile)].map((r) => r.set({ last_sent_ms: 0 }, { merge: true })));
const sentCode = async (uid) => (await codeDoc(uid).get()).get('dev_code');
const confirmedFor = async (uid) => (await db.doc(`donors/${uid}`).get()).get('phone_verified_for');

const a = await member('a', first);
const b = await member('b', first);

assert.equal((await post(`${FN}/requestPhoneCode`, { data: {} })).error?.status, 'UNAUTHENTICATED');
await db.doc('config/features').set({ whatsapp_enabled: false }, { merge: true });
assert.equal((await a.call('requestPhoneCode')).error?.status, 'FAILED_PRECONDITION', 'off until switched on');
await db.doc('config/features').set({ whatsapp_enabled: true }, { merge: true });

const sent = await a.call('requestPhoneCode');
assert.equal(sent.result?.sent, true, JSON.stringify(sent));
assert.equal((await b.call('requestPhoneCode')).error?.status, 'RESOURCE_EXHAUSTED', 'the wait applies to the number, whoever asks');
const code = await sentCode(a.uid);
assert.ok(!JSON.stringify([(await codeDoc(a.uid).get()).data(), (await numberDoc(`+91${first}`).get()).data()]).includes(first), 'the raw number must not be stored');
const wrong = await a.call('verifyPhoneCode', { code: String((Number(code) + 1) % 1_000_000).padStart(6, '0') });
assert.match(wrong.error?.message ?? '', /4 tries left/);
assert.equal((await b.call('verifyPhoneCode', { code })).error?.status, 'FAILED_PRECONDITION', 'a code works only for the account that asked');
assert.equal((await a.call('verifyPhoneCode', { code })).result?.confirmed, true);
assert.equal(await confirmedFor(a.uid), first);
assert.equal((await a.call('verifyPhoneCode', { code })).error?.status, 'FAILED_PRECONDITION', 'a code works once');
assert.equal((await a.call('requestPhoneCode')).result?.alreadyConfirmed, true, 'no second paid message for a confirmed number');
console.log('✔ WhatsApp code: off by default, limited per number, tied to one account, works once');

await allowResend(b.uid, `+91${first}`);
assert.equal((await b.call('requestPhoneCode')).result?.sent, true);
assert.equal((await b.call('verifyPhoneCode', { code: await sentCode(b.uid) })).error?.status, 'ALREADY_EXISTS', 'one number, one account');
assert.equal(await confirmedFor(b.uid), undefined);

await allowResend(a.uid, `+91${second}`);
await db.doc(`donors/${a.uid}`).update({ phone: second });
await a.call('requestPhoneCode');
const secondCode = await sentCode(a.uid);
await db.doc(`donors/${a.uid}`).update({ phone: `96${digits}` });
assert.equal((await a.call('verifyPhoneCode', { code: secondCode })).error?.status, 'PERMISSION_DENIED', 'a code for one number never confirms another');
await db.doc(`donors/${a.uid}`).update({ phone: second });
assert.equal((await a.call('verifyPhoneCode', { code: secondCode })).result?.confirmed, true);
assert.equal((await indexDoc(`+91${first}`).get()).exists, false, 'confirming a new number frees the old one');
assert.equal((await indexDoc(`+91${second}`).get()).get('uid'), a.uid);
console.log('✔ one number confirms one account; changing the number needs a new code and frees the old one');
await db.doc('config/features').set({ whatsapp_enabled: false }, { merge: true });
process.exit(0);
