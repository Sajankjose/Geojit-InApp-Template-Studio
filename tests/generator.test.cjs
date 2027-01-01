const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ctx=vm.createContext({console,Date,Math});vm.runInContext(fs.readFileSync('dist/engine.js','utf8'),ctx);
const test=vm.runInContext(`Object.keys(CATEGORIES).map(k=>{const m=sampleCampaign(k);m.ctaUrl='https://example.com';m.approved=true;m.company='Company <script>alert(1)</script> {{ example }}';m.events[0].attrs.push({key:'test_number',type:'number',source:'static',value:'12'});return {k,html:generateHtml(m),issues:validate(m)}})`,ctx);
class Node{constructor(tag){this.tag=tag;this.children=[];this.textContent='';this.disabled=false;}appendChild(n){this.children.push(n);return n}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(){}get style(){return {}}}
const flat=n=>[n,...(n.children||[]).filter(x=>typeof x==='object').flatMap(flat)];
for(const t of test){
 assert.deepEqual(Array.from(t.issues),[]);
 assert(!/\{\{|\{%|\{#/.test(t.html),'Jinja delimiter');
 const code=t.html.match(/<script>([\s\S]+)<\/script>/)[1],root=new Node('div'),events=[];
 let ctx2=vm.createContext({document:{getElementById:()=>root,createElement:t=>new Node(t)},window:{location:{href:''},moengage:{trackEvent:(name,p)=>events.push({name,p}),dismissMessage:()=>{},trackClick:()=>{}}},console,Date,Math});
 vm.runInContext(code,ctx2);
 assert.equal(events[0].p.test_number,12);assert.equal(events[0].p.company_name,'Company <script>alert(1)</script> {{ example }}');
 const click=(name)=>{const b=flat(root).find(x=>x.tag==='button'&&x.textContent===name);assert(b,name);b.onclick();};
 const expected=t.k==='ipo'?'View IPO details':'Review & buy';click(expected);assert(events.some(e=>e.name==='Engage_CTA_Clicked'&&e.p.screen==='overview'&&e.p.cta_intent===(t.k==='ipo'?'details':'buy')));click('Details & risks');click(expected);assert(events.some(e=>e.name==='Engage_CTA_Clicked'&&e.p.screen==='details'));click('Not now');assert(events.some(e=>e.name==='Engage_Decision_Deferred'));
 const input=flat(root).find(x=>x.tag==='input');assert(input);input.checked=true;input.onchange();
 click('Submit preference');click('Done');
 assert(events.some(e=>e.name==='Engage_Preference_Submitted'&&!!e.p.interest));assert(events.some(e=>e.name==='Engage_Experience_Completed'));console.log(t.k,'OK —',events.length,'events, typed payload, safe interpolation');
}

// Verify an expired IPO cannot route to an application, even with an approved deep link.
const blocked=vm.runInContext(`(()=>{let m=sampleCampaign('ipo');m.stage='Open';m.ctaIntent='apply';m.ctaLabel='Review & apply';m.openDate='2000-01-01';m.closeDate='2000-01-05';return generateHtml(m)})()`,ctx);
const blockedRoot=new Node('div'), blockedEvents=[];const blockedWindow={location:{href:''},moengage:{trackEvent:(name,p)=>blockedEvents.push({name,p}),dismissMessage:()=>{},trackClick:()=>{}}};vm.runInContext(blocked.match(/<script>([\s\S]+)<\/script>/)[1],vm.createContext({document:{getElementById:()=>blockedRoot,createElement:t=>new Node(t)},window:blockedWindow,console,Date,Math}));const disabled=flat(blockedRoot).find(x=>x.tag==='button'&&x.textContent==='Action unavailable');assert(disabled&&disabled.disabled);disabled.onclick();assert(!blockedWindow.location.href);assert(!blockedEvents.some(e=>e.name==='Engage_CTA_Clicked'));console.log('Expired IPO action correctly disabled');
