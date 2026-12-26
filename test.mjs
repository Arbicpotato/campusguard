import assert from 'node:assert/strict';
import { extract, applyRules, level, domainFlag } from './lib/verify.js';
import { investigate } from './lib/agent.js';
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
console.log('All tests passed');
