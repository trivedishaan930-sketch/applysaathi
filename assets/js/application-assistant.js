document.addEventListener('DOMContentLoaded', () => {
  const A=window.ApplySaathi, $=id=>document.getElementById(id), inputStatus=$('input-status');
  const saved=A.getProfile(); if(saved?.profileText) $('candidate-profile').value=saved.profileText;
  if(saved?.jobDescription) $('job-description').value=saved.jobDescription;
  if(saved?.outputLanguage) $('output-language').value=saved.outputLanguage;
  if(saved?.instructionLanguage) $('instruction-language').value=saved.instructionLanguage;
  const sections=[]; let activeIndex=0;
  const definitions=[['role_briefing','Role-fit briefing'],['cover_letter','Cover letter'],['email','Application email'],['application_answers','Application answers'],['professional_introduction','Professional introduction'],['linkedin_headlines','LinkedIn headlines'],['linkedin_about','LinkedIn About'],['interview_preparation','Interview preparation'],['candidate_preparation_gaps','Preparation gaps'],['follow_up_email','Follow-up email']];
  const stringify=(key,value)=>{
    if(Array.isArray(value)) return value.map((item,i)=>{
      if(typeof item==='string') return `${i+1}. ${item}`;
      return (i+1) + '. ' + (item.question||item.title||item.priority||item.category||'Draft') + '\n' + (item.draft||item.answer_outline||item.what_the_role_needs||item.fact||item.text||'') + (item.what_it_tests?'\nWhat it tests: '+item.what_it_tests:'') + (item.evidence_notes?'\nEvidence: '+item.evidence_notes:'') + (item.preparation_tip?'\nPreparation tip: '+item.preparation_tip:'') + (item.gap_or_preparation?'\nGap/preparation: '+item.gap_or_preparation:'');
    }).join('\n\n');
    if((key==='email' || key==='follow_up_email') && value && typeof value==='object') return 'Subject: ' + (value.subject||'') + '\n\n' + (value.body||'') + (value.use_only_when ? '\n\nUse only when: ' + value.use_only_when : '');
    if(value && typeof value==='object' && !Array.isArray(value)) return Object.entries(value).map(([k,v])=>k.replaceAll('_',' ').toUpperCase() + '\n' + (typeof v==='string'?v:JSON.stringify(v,null,2))).join('\n\n');
    return typeof value==='string'?value:JSON.stringify(value,null,2);
  };
  const renderTabs=()=>{
    const tabs=$('result-tabs');tabs.replaceChildren();
    sections.forEach((section,index)=>{const button=document.createElement('button');button.type='button';button.className='flow-tab';button.textContent=section.title;button.setAttribute('role','tab');button.setAttribute('aria-selected',String(index===activeIndex));button.addEventListener('click',()=>{activeIndex=index;renderTabs();renderActive();});tabs.append(button);});
  };
  const renderActive=()=>{const section=sections[activeIndex];$('active-output').textContent=section?.text||'No content was returned for this section.';};
  $('generate-button').addEventListener('click',async()=>{
    const profile=A.clean($('candidate-profile').value,10000),job=A.clean($('job-description').value,12000),role=A.clean($('role-title').value,120),company=A.clean($('company-name').value,120);
    if(profile.length<40) return A.status(inputStatus,'Please add your real education, skills, projects or experience first. You can start with Resume Fixer.','error');
    if(job.length<80) return A.status(inputStatus,'Please paste one target job description (at least 80 characters).','error');
    if(!$('confirm-profile').checked) return A.status(inputStatus,'Please review and confirm that these are your facts.','error');
    if(!$('privacy-consent').checked) return A.status(inputStatus,'Please read the privacy notice and give consent before sending any text.','error');
    const btn=$('generate-button');btn.disabled=true;btn.dataset.old=btn.textContent;btn.textContent='Preparing role-specific drafts…';
    A.setProfile({profileText:profile,jobDescription:job,instructionLanguage:$('instruction-language').value,outputLanguage:$('output-language').value});
    try{
      const result=await A.callAI({action:'application_pack',confirmed_profile:profile,job_description:job,role_title:role,company_name:company,instruction_language:$('instruction-language').value,output_language:$('output-language').value,privacy_consent:true,honeypot:''});
      sections.length=0;
      definitions.forEach(([key,title])=>{const text=stringify(key,result?.[key]);if(text && text!=='undefined' && text!=='null') sections.push({key,title,text});});
      if(!sections.length) throw new Error('The application pack was incomplete. Please try again.');
      activeIndex=0;renderTabs();renderActive();$('application-results').hidden=false;$('application-results').scrollIntoView({behavior:'smooth',block:'start'});
      A.status(inputStatus,'Your role-specific drafts are ready. Check every factual claim, then personalise each answer before using it.');
    }catch(error){A.status(inputStatus,error.message,'error');}
    finally{btn.disabled=false;btn.textContent=btn.dataset.old||'Prepare my application pack →';}
  });
  $('copy-active').addEventListener('click',()=>A.copyText(sections[activeIndex]?.text||'',inputStatus));
  $('download-pack').addEventListener('click',()=>A.downloadText('applysaathi-application-pack.txt',sections.map(s=>`${s.title.toUpperCase()}\n${'='.repeat(s.title.length)}\n${s.text}`).join('\n\n\n')));
  $('clear-button').addEventListener('click',()=>{A.clearSession();$('candidate-profile').value='';$('job-description').value='';$('role-title').value='';$('company-name').value='';$('privacy-consent').checked=false;$('confirm-profile').checked=false;$('application-results').hidden=true;sections.length=0;A.status(inputStatus,'This browser-tab session has been cleared.');});
});
