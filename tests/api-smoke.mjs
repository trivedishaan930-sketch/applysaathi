import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/generate.js';

const url = 'https://applysaathi.example/api/generate';
const session = '01234567-89ab-cdef-0123-456789abcdef';
const base = {
  resume_text: 'Synthetic B.Com graduate. Completed an accounting project and used Excel during coursework. This is fictional QA data only.',
  confirmed_profile: 'Education: Bachelor of Commerce. Project: college accounting project. Skills evidenced: Excel coursework.',
  job_description: 'Synthetic role description: support invoice records, organise spreadsheet data, check ledger entries, help with reconciliation and maintain accurate documentation. Fresh graduates may apply.',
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
const calls = [];
const env = {
  AI: {
    run: async (model, input) => {
      calls.push({ model, input });
      // Assertions are made after the handler returns so test failures cannot be hidden as provider errors.
      const system = input.messages[0].content;
      let result;
      if (system.includes('"candidate_profile_text"')) {
        result = {
          candidate_profile_text: 'Education: Bachelor of Commerce. Project: college accounting project. Skills evidenced: Excel coursework.',
          candidate_facts: [{ fact: 'Bachelor of Commerce', source_section: 'Education', source_excerpt: 'Bachelor of Commerce', confidence: 'high' }],
          job_requirements: [{ requirement: 'Excel', type: 'must_have', priority: 'high', status: 'supported', evidence: 'Excel coursework.', source_excerpt: 'spreadsheet data', next_step: 'Keep the coursework evidence.' }],
          resume_quality_checks: [{ category: 'clarity', severity: 'medium', finding: 'Project detail is brief.', why_it_matters: 'The reader may need more context.', suggested_fix: 'Add only verified project detail.' }]
        };
      } else if (system.includes('"resume_text"')) {
        result = {
          resume_text: 'BACHELOR OF COMMERCE\nEducation: Bachelor of Commerce.\nProject: College accounting project.\nSkills: Excel coursework.',
          change_summary: ['Used a clear single-column structure.'],
          evidence_notes: ['Education and project details came from the confirmed profile.'],
          items_to_confirm: [],
          omitted_requirements: [],
          formatting_notes: ['Keep headings conventional.']
        };
      } else {
        result = {
          role_briefing: [{ priority: 'API design', what_the_role_needs: 'Design and maintain APIs.', candidate_evidence: 'College project only; no professional API experience supplied.', gap_or_preparation: 'Prepare an API design example from your own work.' }],
          cover_letter: 'Dear Hiring Team, I am applying for the role. My supplied profile records a college project.',
          email: { subject: 'Application for the role', body: 'Dear Hiring Team, please find my application.' },
          linkedin_headlines: ['Candidate | Confirmed skills'],
          linkedin_about: 'Professional summary based on confirmed profile facts.',
          application_answers: [{ question: 'Describe relevant experience.', draft: 'My profile records a college project.', evidence_notes: 'Confirmed profile.' }],
          professional_introduction: 'I am a candidate with a confirmed academic background and a college project.',
          interview_preparation: [{ category: 'technical', question: 'How would you design an API?', what_it_tests: 'API fundamentals.', answer_outline: 'Explain requirements, routes, validation and errors.', evidence_notes: 'Study outline only; not a claim of experience.', preparation_tip: 'Practise with a personal example.' }],
          candidate_preparation_gaps: ['Prepare a real API project example if you have one.'],
          follow_up_email: { subject: 'Following up', body: 'Thank you for considering my application.', use_only_when: 'After an appropriate interval.' }
        };
      }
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
let payload;

const quotaEnv = { AI: { run: async () => ({
  errors: [{ code: 1000, message: 'InferenceUpstreamError: ERROR 3036: you have used up your daily free allocation of 10,000 neurons.' }]
}) } };
response = await onRequestPost({
  request: makeRequest({ ...base, action: 'resume_review' }),
  env: quotaEnv
});
assert.equal(response.status, 429, 'Cloudflare free-neuron allocation is surfaced as a quota limit');
payload = await response.json();
assert.equal(payload.reason, 'free_quota');

const capacityEnv = { AI: { run: async () => ({
  errors: [{ code: 3040, message: 'Capacity temporarily exceeded, please try again.' }]
}) } };
response = await onRequestPost({
  request: makeRequest({ ...base, action: 'resume_review' }),
  env: capacityEnv
});
assert.equal(response.status, 429, 'Cloudflare capacity errors are reported as temporary rate limits');
payload = await response.json();
assert.equal(payload.reason, 'provider_rate_limited');

response = await onRequestPost({
  request: makeRequest({ ...base, action: 'resume_review', instruction_language: 'Hinglish', output_language: 'Hinglish' }),
  env
});
assert.equal(response.status, 200, 'resume review returns structured evidence');
payload = await response.json();
assert.equal(payload.result.candidate_facts[0].source_excerpt, 'Bachelor of Commerce');
assert.equal(payload.result.resume_quality_checks[0].severity, 'medium');
assert.equal(calls.at(-1).model, '@cf/qwen/qwen3.8-27b');
assert.equal(calls.at(-1).input.messages.length, 2);
assert.equal(calls.at(-1).input.reasoning_effort, 'medium');
assert.ok(calls.at(-1).input.messages[0].content.includes('Hinglish'), 'Hinglish output instruction reaches the model');

response = await onRequestPost({
  request: makeRequest({ ...base, action: 'resume_rewrite' }),
  env
});
assert.equal(response.status, 200, 'resume rewrite returns a validated draft');
payload = await response.json();
assert.ok(payload.result.resume_text.includes('Bachelor of Commerce'));

response = await onRequestPost({
  request: makeRequest({ ...base, action: 'application_pack', role_title: 'Senior Software Engineer', company_name: 'Synthetic Example Ltd' }),
  env
});
assert.equal(response.status, 200, 'application pack returns validated role-specific sections');
payload = await response.json();
assert.equal(typeof payload.result.role_briefing[0].what_the_role_needs, 'string');
assert.equal(typeof payload.result.professional_introduction, 'string');
assert.equal(payload.result.interview_preparation[0].category, 'technical');
assert.equal(typeof payload.result.follow_up_email.body, 'string');

assert.equal(calls.length, 3, 'exactly three mocked AI calls were made');
console.log('ApplySaathi API contract tests passed: evidence-led Resume Fixer review, rewrite, Hinglish prompt routing and professional Job Application Assistant pack (mock AI only).');
