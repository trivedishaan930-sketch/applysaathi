import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/generate.js';

const url = 'https://applysaathi.example/api/generate';
const session = '01234567-89ab-cdef-0123-456789abcdef';
const base = {
  resume_text: 'B.Com graduate. Completed a college accounting project and used Excel during coursework. This is synthetic QA material.',
  confirmed_profile: 'Education: Bachelor of Commerce. Project: College accounting project. Skills evidenced: Excel coursework.',
  job_description: 'Junior accounts assistant role. Support invoice records, organise spreadsheet data, check ledger entries, help with monthly reconciliation and maintain accurate documentation. Fresh graduates may apply.',
  privacy_consent: true,
  honeypot: '',
  instruction_language: 'English',
  output_language: 'English'
};
const makeRequest = (body, origin = 'https://applysaathi.example') => new Request(url, {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    Origin: origin,
    'X-ApplySaathi-Session': session
  },
  body: JSON.stringify(body)
});
let aiCalls = 0;
const env = {
  AI: {
    run: async (model, input) => {
      aiCalls++;
      assert.equal(model, '@cf/qwen/qwen3.8-27b');
      assert.equal(input.messages.length, 2);
      assert.equal(input.reasoning_effort, 'low');
      const system = input.messages[0].content;
      let result;
      if (system.includes('candidate_profile_text')) {
        result = {
          candidate_profile_text: 'Education: Bachelor of Commerce. Project: College accounting project. Skills evidenced: Excel coursework.',
          job_requirements: [
            { requirement: 'Excel', status: 'supported', evidence: 'Excel coursework.' }
          ]
        };
      } else if (system.includes('resume_text') && system.includes('items_to_confirm')) {
        result = {
          resume_text: 'BACHELOR OF COMMERCE\nEducation: Bachelor of Commerce.\nProject: College accounting project.\nSkills: Excel coursework.',
          change_summary: ['Used a clear single-column structure.'],
          evidence_notes: ['Education and project details came from the confirmed profile.'],
          items_to_confirm: [],
          omitted_requirements: []
        };
      } else {
        result = {
          cover_letter: 'Dear Hiring Team, I am applying for the accounts assistant role. My supplied profile records a Bachelor of Commerce degree and a college accounting project.',
          email: { subject: 'Application for Accounts Assistant', body: 'Dear Hiring Team, please find my application for the accounts assistant role.' },
          linkedin_headlines: ['Commerce graduate | Accounting project | Excel coursework'],
          linkedin_about: 'Commerce graduate with a college accounting project and Excel coursework.',
          application_answers: [{ question: 'Tell us about your relevant experience.', draft: 'My profile records a college accounting project and Excel coursework.', evidence_notes: 'Confirmed profile.' }],
          interview_preparation: [{ question: 'Describe your accounting project.', answer_outline: 'Explain the project using only the details you can verify.', evidence_notes: 'Confirmed profile.' }]
        };
      }
      // Simulate the Qwen chat-completion response shape documented by Cloudflare.
      return { choices: [{ message: { content: JSON.stringify(result) } }] };
    }
  }
};

let response = await onRequestPost({
  request: makeRequest({ ...base, action: 'resume_review' }, 'https://attacker.example'),
  env
});
assert.equal(response.status, 403, 'cross-origin requests are rejected');

response = await onRequestPost({
  request: makeRequest({ ...base, action: 'resume_review', privacy_consent: false }),
  env
});
assert.equal(response.status, 403, 'consent is required');

response = await onRequestPost({
  request: makeRequest({ ...base, action: 'resume_review' }),
  env: {}
});
assert.equal(response.status, 503, 'missing AI binding fails closed');

response = await onRequestPost({
  request: makeRequest({ ...base, action: 'resume_review' }),
  env
});
assert.equal(response.status, 200, 'resume review returns a structured result');
let payload = await response.json();
assert.equal(payload.result.candidate_profile_text.includes('Bachelor of Commerce'), true);
assert.equal(payload.result.job_requirements[0].status, 'supported');

response = await onRequestPost({
  request: makeRequest({ ...base, action: 'resume_rewrite' }),
  env
});
assert.equal(response.status, 200, 'resume rewrite returns a validated draft');
payload = await response.json();
assert.equal(payload.result.resume_text.includes('Bachelor of Commerce'), true);

response = await onRequestPost({
  request: makeRequest({ ...base, action: 'application_pack' }),
  env
});
assert.equal(response.status, 200, 'application pack returns validated sections');
payload = await response.json();
assert.equal(typeof payload.result.cover_letter, 'string');
assert.equal(typeof payload.result.email.body, 'string');

assert.equal(aiCalls, 3, 'exactly three mocked AI calls were made');
console.log('ApplySaathi API contract tests passed for both features (mock AI only; no live inference).');
