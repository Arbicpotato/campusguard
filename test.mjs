import assert from 'node:assert/strict';
import { extract, applyRules, level, domainFlag, nextQuestion } from './lib/verify.js';
import { investigate } from './lib/agent.js';
import { safeUrl, openLink, firstLink } from './lib/link.js';
const run = (t, a = {}) => level(applyRules(t, a, extract(t).email));
assert.equal(run('Congratulations! Pay Rs 1500 registration fee today. Mail hr.examplelabs@gmail.com'), 'High risk');
assert.equal(run('Interview on Monday at Example Labs. There is no registration fee. Stipend Rs 8000. hr@examplelabs.in'), 'No major red flags found');
assert.equal(run('You are selected for our internship, reply to confirm.', { interview: 'no' }), 'Be careful');
const reasons = t => applyRules(t).map(f => f.reason).join(' ');
assert.match(reasons('Apply at https://bit.ly/abc now'), /shortened/);
assert.match(reasons('Fill https://forms.gle/xyz'), /Google Form/);
assert.match(reasons('Write to hr@amaz0n-careers.com'), /imitates/);
assert.equal(applyRules('See https://careers.google.com and mail hr@amazon.in').length, 0);
const site = [{ url: 'https://www.examplelabs.in/about' }];
assert.ok(domainFlag('hr@examplelabs-jobs.com', 'Example Labs Pvt Ltd', site));
assert.equal(domainFlag('hr@examplelabs.in', 'Example Labs', site), null);
// Safety warnings are ignored, real requests are not
assert.equal(run('Never share your OTP with anyone. Interview on Monday.'), 'No major red flags found');
assert.equal(run("Don't delay, share your OTP now"), 'High risk');
// AI signs count only when the quoted words are in the message, and only once
const hindi = 'इंटर्नशिप के लिए ₹1500 आज ही भेजें';
assert.equal(level(applyRules(hindi, {}, '', { money: '₹1500 आज ही भेजें' })), 'High risk');
assert.equal(applyRules('Interview on Monday.', {}, '', { money: 'pay 999 now' }).length, 0);
assert.equal(applyRules('Pay a registration fee', {}, '', { money: 'Pay a registration fee' }).length, 1);
// Agent: runs the picked tools, and falls back when the AI fails
async function agent(ask, flags = []) {
  const ran = [];
  const tools = Object.fromEntries(['search_website', 'search_complaints', 'check_reports'].map(n => [n, async () => ran.push(n)]));
  await investigate({ ask, tools, facts: () => ({ flags }), log: () => {} });
  return ran.join();
}
const picks = (...names) => async () => ({ tool: names.shift() });
assert.equal(await agent(picks('check_reports', 'finish')), 'check_reports,search_website');
assert.equal(await agent(picks('search_website', 'search_website')), 'search_website');
assert.equal(await agent(async () => { throw new Error('down'); }, ['fee']), 'search_website,search_complaints');
assert.equal(await agent(async () => null), 'search_website');
// The trail gets the AI's reason for each check and for stopping
const notes = [], whys = [];
const replies = [{ tool: 'check_reports', reason: 'r1' }, { tool: 'finish', reason: 'r2' }];
await investigate({ ask: async () => replies.shift(), facts: () => ({ flags: [] }), log: () => {}, note: n => notes.push(n),
  tools: { check_reports: async why => whys.push(why), search_website: async why => whys.push(why) } });
assert.equal(whys[0], 'r1');
assert.match(whys[1], /always runs/);
assert.deepEqual(notes, [{ title: 'AI stopped checking', why: 'r2' }]);
// More payment wording and UPI IDs
for (const t of ['Pay 999 to confirm your seat', 'Send 1500 to name@okaxis to confirm', 'Buy our training kit for Rs 2000', 'इंटर्नशिप के लिए रजिस्ट्रेशन फीस भेजें'])
  assert.equal(run(t), 'High risk', t);
for (const t of ['We will pay 8000 per month.', 'कोई रजिस्ट्रेशन फीस नहीं है', 'Mail hr@upi.example.com'])
  assert.equal(applyRules(t).length, 0, t);
// Private and odd addresses are refused
for (const u of ['http://127.0.0.1/', 'http://[::1]/', 'file:///etc/passwd', 'http://example.com:8080/', 'http://2130706433/'])
  assert.throws(() => safeUrl(u), u);
await assert.rejects(openLink('http://localhost/'));
assert.equal(firstLink('Apply at https://example.com/a.'), 'https://example.com/a');
assert.equal(nextQuestion('', []).key, 'company');
assert.equal(nextQuestion('Acme', [{ points: 2, reason: 'x' }]).key, 'paid');
assert.equal(nextQuestion('Acme', [{ points: 2, reason: 'x' }], { paid: 'no' }).key, 'interview');
assert.equal(nextQuestion('Acme', [{ points: 4, reason: 'x' }]), null);
console.log('All tests passed');
// The planner keeps only known actions, and falls back to keywords when the AI fails
const { plan } = await import('./lib/plan.js');
assert.deepEqual((await plan('x', async () => ({ actions: ['check_scam', 'delete_all'] }))).actions, ['check_scam']);
assert.deepEqual((await plan('You are selected for an internship', async () => { throw new Error('down'); })).actions, ['check_scam']);
assert.deepEqual((await plan('Scholarship: last date 5 January', async () => null)).actions, ['check_eligibility']);
// Email domain: only a definite "no mail server" counts
const { acceptsMail } = await import('./lib/link.js');
const fail = code => async () => { throw Object.assign(new Error(), { code }); };
assert.equal(await acceptsMail('a.in', async () => [{ exchange: 'mx.a.in' }]), true);
assert.equal(await acceptsMail('a.in', fail('ENOTFOUND')), false);
assert.equal(await acceptsMail('a.in', fail('ETIMEOUT')), null);
console.log('Agent and email tests passed');
