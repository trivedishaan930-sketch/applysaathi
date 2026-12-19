import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseURL = process.env.APPLYSAATHI_BASE_URL || 'https://applysaathi.pages.dev';
const browser = await chromium.launch({ headless: true });
const pageErrors = [];
const newPage = async (width, height = 900) => {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
    isMobile: width <= 430,
    hasTouch: width <= 430
  });
  page.on('pageerror', error => pageErrors.push(error.message));
  return page;
};
try {
  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    const page = await newPage(width);
    const response = await page.goto(baseURL, { waitUntil: 'networkidle' });
    assert(response && response.ok(), 'homepage failed at ' + width + 'px');
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      robots: document.querySelector('meta[name="robots"]')?.content || '',
      title: document.title
    }));
    assert(dimensions.document <= dimensions.viewport + 1, 'horizontal overflow at ' + width + 'px');
    assert(!/noindex/i.test(dimensions.robots), 'homepage still has noindex at ' + width + 'px');
    assert(dimensions.title.includes('ApplySaathi'), 'homepage title missing brand');
    if (width === 360) {
      const menu = page.locator('.menu-toggle');
      await menu.click();
      assert.equal(await menu.getAttribute('aria-expanded'), 'true');
      await menu.click();
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    }
    await page.close();
  }

  const resume = await newPage(360, 800);
  let resumeApiCalls = 0;
  resume.on('request', request => { if (new URL(request.url()).pathname === '/api/generate') resumeApiCalls++; });
  await resume.goto(new URL('/resume-fixer', baseURL).toString(), { waitUntil: 'networkidle' });
  assert.equal(await resume.locator('meta[name="robots"]').count(), 0, 'Resume Fixer must be indexable');
  assert.equal(await resume.locator('#output-language option[value="Hinglish"]').count(), 1, 'Hinglish output option is required');
  await resume.locator('#resume-file').setInputFiles({
    name: 'synthetic-resume.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Synthetic candidate resume. Bachelor of Commerce. Completed a college accounting project and Excel coursework. Fictional QA data only.')
  });
  await resume.waitForFunction(() => document.querySelector('#resume-text')?.value.includes('Synthetic candidate resume'));
  await resume.locator('#job-description').fill('Synthetic QA job: accounts assistant supporting invoice records, Excel spreadsheets, ledger checks, documentation and month-end reconciliation.');
  await resume.locator('#analyze-button').click();
  assert.match(await resume.locator('#input-status').textContent(), /consent/i);
  assert.equal(resumeApiCalls, 0, 'Resume Fixer must not send text before consent');
  await resume.close();

  const assistant = await newPage(360, 800);
  let assistantApiCalls = 0;
  assistant.on('request', request => { if (new URL(request.url()).pathname === '/api/generate') assistantApiCalls++; });
  await assistant.goto(new URL('/job-application-assistant', baseURL).toString(), { waitUntil: 'networkidle' });
  assert.equal(await assistant.locator('meta[name="robots"]').count(), 0, 'Job Application Assistant must be indexable');
  assert.equal(await assistant.locator('#output-language option').count(), 3, 'English, Hindi and Hinglish output options are required');
  await assistant.locator('#candidate-profile').fill('Synthetic QA profile: Software engineer with a computer science degree, a college Python project and SQL coursework. Fictional test data only.');
  await assistant.locator('#job-description').fill('Synthetic QA role: software engineer responsible for Python services, SQL data workflows, API design, testing, code review and cross-functional collaboration.');
  await assistant.locator('#confirm-profile').check();
  await assistant.locator('#generate-button').click();
  assert.match(await assistant.locator('#input-status').textContent(), /consent/i);
  assert.equal(assistantApiCalls, 0, 'Job Application Assistant must not send text before consent');
  await assistant.close();

  assert.equal(pageErrors.length, 0, 'browser runtime errors: ' + pageErrors.join(' | '));
  console.log('ApplySaathi Playwright checks passed: 7 responsive widths, mobile menu, TXT parsing, Hinglish controls and both consent gates.');
} finally {
  await browser.close();
}
