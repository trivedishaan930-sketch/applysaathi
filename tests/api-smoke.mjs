import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/generate.js';

const url = 'https://applysaathi.example/api/generate';
const session = '01234567-89ab-cdef-0123-456789abcdef';
const body = {
  action: 'resume_review',
  resume_text: 'B.Com graduate. Completed a college accounting project and an Excel coursework assignment.',
  job_description: 'Junior accounts assistant required. Support invoices, data entry, Excel sheets and reconciliation tasks.',
  privacy_consent: true,
  honeypot: ''
};
const request = (payload = body, origin = 'https://applysaathi.example') => new Request(url, {
  method: 'POST',
  headers: { 'content-type': 'application/json', Origin: origin, 'X-ApplySaathi-Session': session },
  body: JSON.stringify(payload)
});
const env = { AI: { run: async (model, input) => {
  assert.equal(model, '@cf/qwen/qwen3.8-27b');
  assert.equal(input.messages.length, 2);
  return { response: JSON.stringify({ candidate_profile_text: 'B.Com graduate; accounting project; Excel coursework.', job_requirements: [] }) };
} } };
let response = await onRequestPost({ request: request(body, 'https://attacker.example'), env });
assert.equal(response.status, 403, 'cross-origin requests are rejected');
response = await onRequestPost({ request: request({ ...body, privacy_consent: false }), env });
assert.equal(response.status, 403, 'consent is required');
response = await onRequestPost({ request: request(body), env: {} });
assert.equal(response.status, 503, 'missing AI binding fails closed');
response = await onRequestPost({ request: request(body), env });
assert.equal(response.status, 200, 'mock inference response is returned');
const payload = await response.json();
assert.equal(payload.result.candidate_profile_text, 'B.Com graduate; accounting project; Excel coursework.');
console.log('ApplySaathi API smoke tests passed (mock AI only; no live inference).');
