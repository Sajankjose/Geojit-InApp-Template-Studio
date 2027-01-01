const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ctx=vm.createContext({console,Date,Math});vm.runInContext(fs.readFileSync('dist/engine.js','utf8'),ctx);
const test=vm.runInContext(`Object.keys(CATEGORIES).map(k=>{const m=sampleCampaign(k);m.ctaUrl='https://example.com';m.approved=true;m.company='Company <script>alert(1)</script> {{ example }}';m.events[0].attrs.push({key:'test_number',type:'number',source:'static',value:'12'});return {k,html:generateHtml(m),issues:validate(m)}})`,ctx);
class Node{constructor(tag){this.tag=tag;this.children=[];this.textContent='';this.disabled=false;}appendChild(n){this.children.push(n);return n}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(){}get style(){return {}}}
const flat=n=>[n,...(n.children||[]).filter(x=>typeof x==='object').flatMap(flat)];
for(const t of test){
 assert.deepEqual(Array.from(t.issues),[]);
 assert(!/\{\{|\{%|\{#/.test(t.html),'Jinja delimiter');
 const code=t.html.match(/<script>([\s\S]+)<\/script>/)[1],root=new Node('div'),events=[];
 let ctx2=vm.createContext({document:{getElementById:()=>root,createElement:t=>new Node(t)},window:{moengage:{trackEvent:(name,p)=>events.push({name,p}),dismissMessage:()=>{},trackClick:()=>{}}},console,Date,Math});
 vm.runInContext(code,ctx2);
 assert.equal(events[0].p.test_number,12);assert.equal(events[0].p.company_name,'Company <script>alert(1)</script> {{ example }}');
 const click=(name)=>{const b=flat(root).find(x=>x.tag==='button'&&x.textContent===name);assert(b,name);b.onclick();};
 click('Continue');click('Continue');
 const input=flat(root).find(x=>x.tag==='input');assert(input);input.checked=true;input.onchange();
 click('Submit preference');click('Done');
 assert(events.some(e=>e.name==='Engage_Preference_Submitted'&&!!e.p.interest));assert(events.some(e=>e.name==='Engage_Experience_Completed'));console.log(t.k,'OK —',events.length,'events, typed payload, safe interpolation');
}
