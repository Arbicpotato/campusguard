import assert from 'node:assert/strict';
import { extract, applyRules, level } from './lib/verify.js';
const run = (t, a = {}) => level(applyRules(t, a, extract(t).email));
assert.equal(run('Congratulations! Pay Rs 1500 registration fee today. Mail hr.examplelabs@gmail.com'), 'High risk');
assert.equal(run('Interview on Monday at Example Labs. There is no registration fee. Stipend Rs 8000. hr@examplelabs.in'), 'No major red flags found');
assert.equal(run('You are selected for our internship, reply to confirm.', { interview: 'no' }), 'Be careful');
console.log('All 3 tests passed');
