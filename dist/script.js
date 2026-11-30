const menuButton=document.querySelector('#menu-toggle'),menu=document.querySelector('#menu');
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let menuOpen=false,menuAnimation=null;
function setMenu(open,{restoreFocus=false}={}){
 if(open===menuOpen)return;menuOpen=open;
 const currentHeight=menu.hidden?0:menu.getBoundingClientRect().height;
 const oldPadding=menu.hidden?'0px':getComputedStyle(menu).paddingTop;
 menuAnimation?.cancel();menuAnimation=null;menu.hidden=false;menu.inert=!open;
 menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation');
 if(restoreFocus)menuButton.focus({preventScroll:true});
 if(motionPreference.matches){menu.hidden=!open;return}
 const css=getComputedStyle(menu),height=open?menu.scrollHeight:0;
 const animation=menu.animate([{height:`${currentHeight}px`,opacity:currentHeight?1:0,paddingTop:oldPadding,paddingBottom:currentHeight?css.paddingBottom:'0px'},{height:`${height}px`,opacity:open?1:0,paddingTop:open?css.paddingTop:'0px',paddingBottom:open?css.paddingBottom:'0px'}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
 menuAnimation=animation;animation.onfinish=()=>{if(menuAnimation!==animation)return;menu.hidden=!menuOpen;menuAnimation=null};
}
function closeMenu(options){setMenu(false,options)}
menuButton.addEventListener('click',()=>setMenu(!menuOpen));
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>closeMenu()));
document.addEventListener('click',e=>{if(!e.target.closest('.nav'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen)closeMenu({restoreFocus:true})});
const projects={ios:{title:'iOS Audio & AI Content Platform',date:'FEB 2026 — PRESENT',tags:['Manual QA','iOS','TestFlight','Linear','Agile'],intro:'My recent project at Alphabin Tech Consulting: hands-on manual QA for an iOS Audio & AI Content Platform across sprint releases. The work focuses on real user journeys, exploratory checks, regression coverage, and verifying fixes before release.',items:['Executed end-to-end manual checks for onboarding, premium paywalls, podcast playback, AI summaries, highlighting, and library management.','Executed regression, smoke, sanity, and exploratory testing across sprint releases.','Reported UI/UX issues with detailed reproduction steps, screen recordings, logs, and impact analysis in Linear.','Reproduced complex edge cases and collaborated with developers to verify fixes, perform PR validation testing, and confirm readiness across TestFlight, Xcode, and production builds.']},voice:{title:'AI Voice Generation System',date:'AUG 2025 — FEB 2026',tags:['Playwright','TypeScript','GitHub Actions','Linear'],intro:'Automated validation of voice generation, playback, and export workflows for an AI voice platform.',items:['Automated 200+ end-to-end tests covering critical voice generation, playback, and export journeys.','Used Playwright and TypeScript to build repeatable checks for consistent feature behaviour.','Investigated root causes, triaged failures, and stabilised flaky tests.','Collaborated with developers through sprint cycles to improve CI reliability.']},report:{title:'TestReport Tool',date:'OCT 2024 — AUG 2025',tags:['Manual Testing','Jira','Analytics'],intro:'End-to-end manual testing of Alphabin’s internal analytics platform.',items:['Validated dashboard workflows across multiple release cycles.','Reported 50+ defects through Jira.','Performed end-to-end manual checks to verify platform behaviour and validate fixes.']}};
const dialog=document.querySelector('#project-dialog');document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>{const p=projects[button.dataset.project];document.querySelector('#project-content').innerHTML=`<p class="eyebrow">${p.date}</p><h2 id="project-title">${p.title}</h2><div class="pills">${p.tags.map(t=>`<span>${t}</span>`).join('')}</div><h3>The work</h3><p>${p.intro}</p><ul>${p.items.map(t=>`<li>${t}</li>`).join('')}</ul><a class="text-link" href="assets/Kriti_Verma_Resume.pdf" target="_blank">Read my resume ↗</a>`;document.documentElement.classList.add('project-open');dialog.showModal()}));dialog.addEventListener('close',()=>document.documentElement.classList.remove('project-open'));document.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.querySelector('#contact-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);const subject=f.get('subject');const body=`Hi Kriti,\n\n${f.get('message')}\n\nFrom: ${f.get('name')}\nEmail: ${f.get('email')}${f.get('phone')?'\nPhone: '+f.get('phone'):''}`;location.href=`mailto:kriti.verma27153@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;document.querySelector('#form-status').textContent='Your email draft is ready in your email app. Send it there to contact Kriti.'});document.querySelector('#year').textContent=new Date().getFullYear();

// Expand one service row at a time, with keyboard and touch support.
const services=[...document.querySelectorAll('.service')];
function selectService(active){services.forEach((row,i)=>{const selected=row===active;row.classList.toggle('active',selected);const toggle=row.querySelector('.service-toggle'),description=row.querySelector('p'),tags=row.querySelector('.pills');description.id=`service-description-${i}`;toggle.setAttribute('aria-controls',description.id);toggle.setAttribute('aria-expanded',String(selected));description.setAttribute('aria-hidden',String(!selected));tags.setAttribute('aria-hidden',String(!selected))})}
services.forEach(row=>{row.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&matchMedia('(min-width:810px)').matches)selectService(row)});row.addEventListener('focusin',e=>{if(matchMedia('(min-width:810px)').matches&&e.target.matches(':focus-visible'))selectService(row)});row.querySelector('.service-toggle').addEventListener('click',()=>selectService(matchMedia('(max-width:809px)').matches&&row.classList.contains('active')?null:row))});
selectService(document.querySelector('.service.active'));
// Preserve native details semantics while easing between the measured heights.
const faqState=new Map();
document.querySelectorAll('.faq-list details').forEach(details=>{
 const summary=details.querySelector('summary');let animation=null,target=details.open;
 const settle=()=>{animation?.cancel();animation=null;details.open=target;details.style.overflow='';};faqState.set(details,settle);
 summary.addEventListener('click',event=>{
  event.preventDefault();target=!target;const from=details.getBoundingClientRect().height;animation?.cancel();
  if(motionPreference.matches){settle();return}
  details.open=true;const css=getComputedStyle(details);
  const collapsed=summary.getBoundingClientRect().height+parseFloat(css.paddingTop)+parseFloat(css.paddingBottom)+parseFloat(css.borderTopWidth)+parseFloat(css.borderBottomWidth);
  const to=target?details.getBoundingClientRect().height:collapsed;details.style.overflow='hidden';
  const next=details.animate([{height:`${from}px`},{height:`${to}px`}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'});animation=next;
  next.onfinish=()=>{if(animation===next){animation=null;details.open=target;details.style.overflow=''}};
 });
});
addEventListener('resize',()=>faqState.forEach(settle=>settle()));
motionPreference.addEventListener('change',()=>{faqState.forEach(settle=>settle());if(menuAnimation){menuAnimation.cancel();menuAnimation=null;menu.hidden=!menuOpen}});
// Local time in the navigation, following the reference's location card.
const updateClock=()=>{document.querySelector('#local-time').textContent=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date()).toUpperCase()};updateClock();setInterval(updateClock,30000);
// Fill the introduction word by word as its pinned section scrolls through view.
const copy=document.querySelector('.scroll-copy');const about=document.querySelector('#about');const words=copy.textContent.trim().split(/\s+/);copy.replaceChildren(...words.flatMap((text,i)=>{const span=document.createElement('span');span.className='word';span.textContent=text;return i?[document.createTextNode(' '),span]:[span]}));
const updateCopy=()=>{const r=about.getBoundingClientRect();const progress=Math.max(0,Math.min(1,(-r.top+innerHeight*.35)/(r.height-innerHeight*.25)));copy.querySelectorAll('.word').forEach((span,i)=>span.classList.toggle('filled',matchMedia('(prefers-reduced-motion: reduce)').matches||i/words.length<progress))};addEventListener('scroll',updateCopy,{passive:true});addEventListener('resize',updateCopy);updateCopy();
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal');observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.stack-grid>div,.timeline article').forEach(el=>observer.observe(el));const typed=document.querySelector('#typed');const name='Kriti Verma';let index=name.length,deleting=false;function typeName(){if(document.hidden){setTimeout(typeName,1500);return}typed.textContent=name.slice(0,index);if(!deleting&&index===name.length){deleting=true;setTimeout(typeName,3500);return}if(deleting&&index===0){deleting=false;setTimeout(typeName,600);return}index+=deleting?-1:1;setTimeout(typeName,deleting?65:120)}setTimeout(typeName,3500)}
