document.addEventListener('DOMContentLoaded', () => {
  const A = window.ApplySaathi;
  const $ = (id) => document.getElementById(id);
  const fileInput = $('resume-file'), resumeText = $('resume-text'), jd = $('job-description');
  const statusNode = $('input-status'), reviewStatus = $('review-status');
  let currentAnalysis = null, confirmedProfile = '';
  const showBusy = (button, busy, label) => { button.disabled = busy; if (busy) { button.dataset.original = button.textContent; button.textContent = label; } else if (button.dataset.original) button.textContent = button.dataset.original; };
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0]; if (!file) return;
    try { A.status(statusNode, `Reading ${file.name} locally…`); resumeText.value = await A.extractFileText(file); A.status(statusNode, `Text extracted from ${file.name}. Review it below before analysis.`); }
    catch (error) { A.status(statusNode, error.message, 'error'); fileInput.value = ''; }
  });
  $('analyze-button').addEventListener('click', async () => {
    const resume = A.clean(resumeText.value, 24000), job = A.clean(jd.value, 12000);
    if (resume.length < 80) return A.status(statusNode, 'Please paste or upload a resume with enough readable text (at least 80 characters).', 'error');
    if (job.length < 80) return A.status(statusNode, 'Please paste one real job description (at least 80 characters).', 'error');
    if (!$('privacy-consent').checked) return A.status(statusNode, 'Please read the privacy notice and give consent before any text is sent for AI analysis.', 'error');
    const button = $('analyze-button'); showBusy(button, true, 'Reviewing your materials…');
    try {
      currentAnalysis = await A.callAI({ action:'resume_review', resume_text:resume, job_description:job, instruction_language:$('instruction-language').value, output_language:$('output-language').value, privacy_consent:true, honeypot:'' });
      if (!currentAnalysis || typeof currentAnalysis.candidate_profile_text !== 'string') throw new Error('The AI response could not be read safely. Please try again or use pasted resume text.');
      $('candidate-profile').value = currentAnalysis.candidate_profile_text;
      const evidence = $('profile-evidence'); evidence.replaceChildren();
      (Array.isArray(currentAnalysis.candidate_facts) ? currentAnalysis.candidate_facts : []).slice(0,30).forEach(item => {
        const card = document.createElement('article'); card.className = 'evidence-item';
        const title = document.createElement('strong'); title.textContent = item.fact || 'Candidate fact';
        const meta = document.createElement('span'); meta.className = 'flow-tag' + (item.confidence === 'needs_confirmation' ? ' warn' : ''); meta.textContent = String(item.confidence || 'review').replaceAll('_',' ');
        const source = document.createElement('p'); source.className = 'flow-note'; source.textContent = item.source_excerpt ? ('Source: “' + item.source_excerpt + '” · ' + (item.source_section || 'Resume')) : 'No exact source excerpt returned. Confirm this fact manually.';
        card.append(title,meta,source); evidence.append(card);
      });
      if (!evidence.childElementCount) evidence.textContent = 'No source-linked fact register was returned. Review the editable Candidate Profile against your original resume.';
      const quality = $('resume-quality'); quality.replaceChildren();
      (Array.isArray(currentAnalysis.resume_quality_checks) ? currentAnalysis.resume_quality_checks : []).slice(0,12).forEach(item => {
        const card = document.createElement('article'); card.className = 'quality-item';
        const severity = document.createElement('span'); severity.className = 'flow-tag' + (item.severity === 'high' ? ' warn' : ''); severity.textContent = String(item.severity || 'review');
        const title = document.createElement('strong'); title.textContent = item.finding || item.category || 'Resume review';
        const why = document.createElement('p'); why.className = 'flow-note'; why.textContent = item.why_it_matters || '';
        const fix = document.createElement('p'); fix.className = 'flow-note'; fix.textContent = item.suggested_fix ? ('Suggested action: ' + item.suggested_fix) : '';
        card.append(severity,title,why,fix); quality.append(card);
      });
      if (!quality.childElementCount) quality.textContent = 'No separate quality checks were returned. Review the evidence map and resume text carefully.';
      const map = $('job-map'); map.replaceChildren();
      (Array.isArray(currentAnalysis.job_requirements) ? currentAnalysis.job_requirements : []).slice(0,40).forEach(item => {
        const div = document.createElement('div'); div.className = 'job-map-item';
        const tag = document.createElement('span'); tag.className = 'flow-tag' + (item.status === 'not_evidenced' || item.status === 'needs_confirmation' ? ' warn' : ''); tag.textContent = String(item.status || 'needs review').replaceAll('_',' ');
        const title = document.createElement('strong'); title.textContent = ` ${item.requirement || 'Requirement'}`;
        const evidence = document.createElement('p'); evidence.className = 'flow-note'; evidence.textContent = item.evidence || 'No supporting text was identified in the supplied resume.';
        const next = document.createElement('p'); next.className = 'flow-note'; next.textContent = item.next_step ? ('Next step: ' + item.next_step) : '';
        div.append(tag,title,evidence,next); map.append(div);
      });
      if (!map.childElementCount) map.textContent = 'No requirements were returned. Review the job description and try again.';
      $('confirm-profile').checked = false; $('rewrite-button').disabled = true;
      $('review-section').hidden = false; $('resume-result').hidden = true;
      A.status(reviewStatus, 'Analysis is ready. Review the profile and job-match evidence below. No resume output has been created yet.');
      $('review-section').scrollIntoView({behavior:'smooth',block:'start'});
    } catch (error) { A.status(statusNode, error.message, 'error'); }
    finally { showBusy(button,false); }
  });
  $('confirm-profile').addEventListener('change', e => { $('rewrite-button').disabled = !e.target.checked; });
  $('rewrite-button').addEventListener('click', async () => {
    confirmedProfile = A.clean($('candidate-profile').value,10000);
    if (!confirmedProfile || !$('confirm-profile').checked) return A.status(reviewStatus,'Please review and confirm your profile first.','error');
    if (!$('privacy-consent').checked) return A.status(reviewStatus,'Consent is required before sending text for AI rewriting.','error');
    A.setProfile({ profileText:confirmedProfile, jobDescription:A.clean(jd.value,12000), instructionLanguage:$('instruction-language').value, outputLanguage:$('output-language').value });
    const button = $('rewrite-button'); showBusy(button,true,'Preparing your resume…');
    try {
      const result = await A.callAI({ action:'resume_rewrite', resume_text:A.clean(resumeText.value,24000), confirmed_profile:confirmedProfile, job_description:A.clean(jd.value,12000), instruction_language:$('instruction-language').value, output_language:$('output-language').value, privacy_consent:true, honeypot:'' });
      if (!result || typeof result.resume_text !== 'string' || result.resume_text.length < 80) throw new Error('The resume draft was incomplete. Please try again.');
      $('resume-output').textContent = result.resume_text;
      $('resume-warnings').replaceChildren();
      const warning = document.createElement('p'); warning.className='flow-status show warn'; warning.textContent = 'AI-assisted draft. Verify each line against your original resume and confirmed profile before using it.'; $('resume-warnings').append(warning);
      const fillList = (id,items,fallback) => { const ul=$(id); ul.replaceChildren(); (Array.isArray(items)&&items.length?items:[fallback]).slice(0,20).forEach(value=>{const li=document.createElement('li'); li.textContent=typeof value==='string'?value:JSON.stringify(value); ul.append(li);}); };
      fillList('change-list',result.change_summary,'No change summary was provided.');
      fillList('evidence-list',[...(result.evidence_notes||[]),...(result.items_to_confirm||[])],'Review all claims against your original materials.');
      $('resume-result').hidden=false; $('resume-result').scrollIntoView({behavior:'smooth',block:'start'});
    } catch(error) { A.status(reviewStatus,error.message,'error'); }
    finally { showBusy(button,false); }
  });
  $('copy-resume').addEventListener('click',()=>A.copyText($('resume-output').textContent,reviewStatus));
  $('download-resume').addEventListener('click',()=>A.downloadText('applysaathi-resume-draft.txt',$('resume-output').textContent));
  $('print-resume').addEventListener('click',()=>window.print());
  $('clear-button').addEventListener('click',()=>{ A.clearSession(); resumeText.value='';jd.value='';fileInput.value='';$('candidate-profile').value='';$('privacy-consent').checked=false;$('confirm-profile').checked=false;$('review-section').hidden=true;$('resume-result').hidden=true;A.status(statusNode,'This browser-tab session has been cleared.'); });
  $('reset-output').addEventListener('click',()=>{ $('review-section').hidden=true;$('resume-result').hidden=true;resumeText.value='';jd.value='';fileInput.value='';$('privacy-consent').checked=false;currentAnalysis=null;A.clearSession();window.scrollTo({top:0,behavior:'smooth'}); });
});
