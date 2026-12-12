(() => {
"use strict";
const $ = id => document.getElementById(id), KEY="medstudy.portal.v1", STATUS={todo:"Do zrobienia",doing:"W trakcie",done:"Ukończony"};
const paths={book:'<path d="M12 6c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v15"/>',layers:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',checklist:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m8 9 2 2 4-4M8 15h8"/>',check:'<path d="m5 12 4 4L19 6"/>',conversation:'<path d="M4 4h12a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-6l-5 4v-4H4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM6 9h9M6 13h6M22 9v7a4 4 0 0 1-4 4h-2"/>',molecule:'<circle cx="12" cy="12" r="3"/><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="4" cy="20" r="2"/><circle cx="20" cy="20" r="2"/><path d="m6 7 4 3m4 0 4-3M6 18l4-4m4 0 4 4"/>',heart:'<path d="M12 21 3 12C-2 6 5 1 12 7c7-6 14-1 9 5Z"/><path d="M3 12h5l2-5 4 9 2-4h5"/>',flask:'<path d="M9 3h6M10 3v7l-6 9a1.8 1.8 0 0 0 1.5 2.8h13A1.8 1.8 0 0 0 20 19l-6-9V3M7 16h10"/>',microbe:'<circle cx="12" cy="12" r="7"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="13" r="1"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',star:'<path d="m12 3 2.8 5.8 6.5.9-4.7 4.6 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.7-4.6 6.5-.9Z"/>',moon:'<path d="M20.8 14.8A9.2 9.2 0 0 1 9.2 3.2a9 9 0 1 0 11.6 11.6Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+(Object.hasOwn(paths,n)?paths[n]:paths.book)+'</svg>';
function E(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=String(txt);return e}
function I(name,cls){const e=E("span",cls);e.innerHTML=icon(name);return e}
function read(key){try{return JSON.parse(localStorage.getItem(key)||"null")}catch{return null}}
function text(x){return typeof x==="string"?x:""}
function object(x){return x!==null&&typeof x==="object"&&!Array.isArray(x)}
const num=x=>Number.isFinite(x)&&x>=0?Math.floor(x):0;
const dateValid=x=>/^\d{4}-\d{2}-\d{2}$/.test(text(x))&&Number.isFinite(Date.parse(x+"T12:00:00"));
let raw=read(KEY);if(!object(raw))raw={};
const ids=new Set();
const catalog=(Array.isArray(window.MED_STUDY_CATALOG)?window.MED_STUDY_CATALOG:[]).filter(m=>{
 if(!object(m)||!/^[a-z0-9][a-z0-9-]*$/.test(text(m.id))||ids.has(m.id)||!text(m.subject)||!text(m.title)||!/^modules\/[a-z0-9][a-z0-9-]*\/index\.html$/.test(text(m.path)))return false;
 ids.add(m.id);return true;
}).map(m=>({...m,edition:m.edition==="legacy"?"legacy":"platform",added:dateValid(m.added)?m.added:dateValid(m.updated)?m.updated:"",tags:Array.isArray(m.tags)?m.tags.filter(t=>typeof t==="string"):[],counts:Object.fromEntries(["lessons","questions","cards","cases"].map(k=>[k,num(m.counts?.[k])]))}));
// Version 2 stored "doing" even on a plain link click. It cannot be distinguished
// from a manual choice; let real course activity determine those old statuses.
// From version 3 onward statuses are explicit user overrides only.
const assignStatuses=(r,legacy=false)=>{const out=Object.create(null);if(object(r))for(const id of ids){if(Object.hasOwn(STATUS,r[id])&&!(legacy&&r[id]==="doing"))out[id]=r[id]}return out};
const state={version:3,favorites:Array.isArray(raw.favorites)?[...new Set(raw.favorites.filter(id=>ids.has(id)))]:[],last:ids.has(raw.last)?raw.last:"",theme:["light","dark"].includes(raw.theme)?raw.theme:(window.matchMedia?.("(prefers-color-scheme: dark)").matches?"dark":"light"),statuses:assignStatuses(raw.statuses,raw.version!==3),sort:["newest","oldest","subject","az","progress"].includes(raw.sort)?raw.sort:"newest",view:raw.view==="list"?"list":"grid"};
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
if(raw.version!==3)save();
function msg(s){const t=$("toast");t.textContent=s;t.hidden=false;clearTimeout(msg.timer);msg.timer=setTimeout(()=>t.hidden=true,2800)}
const normalize=s=>text(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ł/g,"l").replace(/Ł/g,"L").toLocaleLowerCase("pl").trim();
const subjectList=[...new Set(catalog.map(m=>m.subject))].sort((a,b)=>a.localeCompare(b,"pl"));
let subject="all",statusFilter="all",editionFilter="all",cache=new Map();
function progress(m){
 const none={done:0,total:0,label:"",last:0,pct:0,tracked:false};
 const key=m.progress?.storageKey, adapter=m.progress?.adapter;
 if(!key||typeof key!=="string")return none;
 const d=read(key);
 let done=0,total=m.counts.questions,last=0,label="Zadania",keys=[];
 if(adapter==="clinical-v1"){
  total=m.counts.questions;done=object(d?.attempts)?Object.values(d.attempts).filter(a=>a&&num(a.total)>0).length:0;last=num(d?.lastActivity);
  if(!done&&total===0){total=m.counts.lessons;done=object(d?.read)?Object.values(d.read).filter(x=>x===true).length:0;label="Lekcje"}
  return {done:Math.min(done,total),total,label,last,pct:total?Math.min(100,Math.round(done/total*100)):0,tracked:true,activity:done>0||object(d?.read)&&Object.values(d.read).some(v=>v===true)};
 }
 if(adapter==="clinical-questions"){
  const valid = d?.v === 1;
  const attempts = valid && object(d.questions)
   ? Object.values(d.questions).filter(record => object(record) && num(record.n) > 0) : [];
  const cards = valid && object(d.cards)
   ? Object.values(d.cards).filter(record => object(record) && num(record.n) > 0) : [];
  const lessonRead = valid && object(d.read) && Object.values(d.read).some(value => value === true);
  const recent = valid && Array.isArray(d.activity) ? d.activity : [];
  const done = Math.min(attempts.length, total);
  const last = [...attempts, ...cards, ...recent].reduce((latest, record) => Math.max(latest, num(record?.t)), 0);
  return {done, total, label, last, pct:total ? Math.round(done/total*100) : 0, tracked:true, activity:done>0 || lessonRead || cards.length>0};
 }
 if(adapter==="microbiology-v1"){
  const valid = d?.version === 1;
  const attempts = valid && object(d.attempts)
   ? Object.values(d.attempts).filter(record => object(record) && num(record.n) > 0) : [];
  const cards = valid && object(d.cards)
   ? Object.values(d.cards).filter(record => object(record) && num(record.n) > 0) : [];
  const readDates = valid && object(d.read) ? Object.values(d.read).filter(date => num(date) > 0) : [];
  const simulationDone = valid && object(d.sim) && Object.values(d.sim).some(value => value === true);
  const done = Math.min(attempts.length, total);
  const last = [...attempts, ...cards].reduce((latest, record) => Math.max(latest, num(record.at)), 0);
  const lastRead = readDates.reduce((latest, date) => Math.max(latest, num(date)), 0);
  return {done, total, label, last:Math.max(last,lastRead), pct:total ? Math.round(done/total*100) : 0,
   tracked:true, activity:done>0 || cards.length>0 || readDates.length>0 || simulationDone};
 }
 if(adapter==="records-v1"||adapter==="records-v3"){
  const isV3=adapter==="records-v3", valid=d?.version===(isV3?3:1);
  const timestamp=isV3?"time":"at";
  if(valid&&object(d.records)){
   const rows=Object.values(d.records).filter(r=>object(r)&&num(r.attempts)>0);
   done=rows.length;last=rows.reduce((latest,record)=>Math.max(latest,num(record[timestamp])),0);
  }
  const lessonRead=isV3&&valid&&object(d.lessons)&&Object.values(d.lessons).some(v=>v===true);
  return {done:Math.min(done,total),total,label,last,pct:total?Math.min(100,Math.round(done/total*100)):0,tracked:true,activity:done>0||lessonRead};
 }
 if(adapter==="learned"){
  total=20;done=Array.isArray(d)?new Set(d.filter(v=>Number.isInteger(v)&&v>=0&&v<20)).size:0;label="Opanowane aminokwasy";
 }else if(adapter==="answers"||adapter==="checked"){
  const field=adapter==="answers"?"answers":"checked", a=d?.[field]; if(object(a)){keys=Object.keys(a).filter(k=>adapter==="checked"?a[k]===true:object(a[k])&&typeof a[k].correct==="boolean"&&Object.hasOwn(a[k],"value"));done=keys.length;if(adapter==="answers")last=keys.reduce((v,k)=>Math.max(v,num(a[k]?.ts)),0)}
 }else if(["events","attempts","history"].includes(adapter)){
  const entries=d?.[adapter];
  if(Array.isArray(entries)){
   const attempts=entries.filter(entry=>object(entry)&&(typeof entry.id==="string"||typeof entry.id==="number"));
   done=new Set(attempts.map(entry=>String(entry.id))).size;
   last=entries.reduce((latest,entry)=>Math.max(latest,num(entry?.at??entry?.time??entry?.t??entry?.ts)),0);
  }
 }else return none;
 done=Math.min(done,total);return {done,total,label,last,pct:total?Math.round(done/total*100):0,tracked:true,activity:done>0};
}
function snapshot(){cache=new Map(catalog.map(m=>[m.id,progress(m)]))}
function p(m){return cache.get(m.id)||progress(m)}
function status(m){return state.statuses[m.id]||(p(m).activity?"doing":"todo")}
function setStatus(m,value){if(value==="auto")delete state.statuses[m.id];else if(Object.hasOwn(STATUS,value))state.statuses[m.id]=value;else return;save();renderAll();msg(value==="auto"?"Status automatyczny: "+STATUS[status(m)]:value==="done"?"Kurs oznaczony jako ukończony.":"Zapisano status: "+STATUS[value])}
function link(m,label){const a=E("a","button primary",label);a.href=m.path;a.append(E("span","","→"));a.addEventListener("click",()=>{state.last=m.id;save()});return a}
function statusBadge(value){const b=E("span","status");b.dataset.status=value;b.append(E("span","status-dot"),E("span","",STATUS[value]));return b}
function fmtDate(s){if(!dateValid(s))return "Data nieznana";const [y,m,d]=s.split("-");return d+"."+m+"."+y}
function applyTheme(){document.documentElement.dataset.theme=state.theme;$("theme").innerHTML=icon(state.theme==="dark"?"sun":"moon");$("theme").setAttribute("aria-label",state.theme==="dark"?"Włącz jasny motyw":"Włącz ciemny motyw")}
function pill(label,selected,fn){const b=E("button","pill",label);b.type="button";b.setAttribute("aria-pressed",String(selected));b.addEventListener("click",fn);return b}
function focusCatalog(){document.getElementById("catalog").scrollIntoView({block:"start",behavior:"smooth"})}
function renderFilters(){
 $("subject-filters").replaceChildren(...[{id:"all",label:"Wszystkie ("+catalog.length+")"},...subjectList.map(s=>({id:s,label:s+" ("+catalog.filter(m=>m.subject===s).length+")"}))].map(x=>pill(x.label,subject===x.id,()=>{subject=x.id;renderAll()})));
 const editions=[["all","Wszystkie"],["platform","Platformy nauki"],["legacy","Starsze materiały"]];
 $("edition-filters").replaceChildren(...editions.map(([id,label])=>pill(label+(id==="all"?"":" ("+catalog.filter(m=>m.edition===id).length+")"),editionFilter===id,()=>{editionFilter=id;renderAll()})));
 const filters=[["all","Wszystkie"],...Object.entries(STATUS),["favorites","★ Ulubione"]];
 $("status-filters").replaceChildren(...filters.map(([id,label])=>pill(label,statusFilter===id,()=>{statusFilter=id;renderAll()})));
}
function bar(pct){const b=E("div","bar"),f=E("span");f.style.width=String(Math.max(0,Math.min(100,pct)))+"%";b.append(f);return b}
function stat(m,label,value){const d=E("div");d.append(E("strong","",value),E("small","",label));return d}
function overview(){
 const done=catalog.filter(m=>status(m)==="done").length,pct=catalog.length?Math.round(100*done/catalog.length):0;
 $("stat-courses").textContent=catalog.length;$("stat-subjects").textContent=subjectList.length;$("stat-questions").textContent=catalog.reduce((n,m)=>n+m.counts.questions,0);$("stat-done").textContent=done;
 $("overall-pct").textContent=pct+"%";$("donut").style.setProperty("--pct",pct);$("donut").setAttribute("aria-label","Ukończone kursy: "+pct+"%");$("overview-count").textContent=done+" z "+catalog.length+" kursów";
 const d=$("resume");d.replaceChildren();
 const ordered=[...catalog].sort((a,b)=>Number(b.edition==="platform")-Number(a.edition==="platform")||b.added.localeCompare(a.added));
 const last=catalog.find(m=>m.id===state.last&&status(m)==="doing");
 const recent=[...catalog].filter(m=>status(m)==="doing"&&p(m).activity).sort((a,b)=>p(b).last-p(a).last)[0];
 const next=last||recent||ordered.find(m=>status(m)==="doing")||ordered.find(m=>status(m)==="todo")||ordered[0];
 d.append(E("span","eyebrow",last||recent?"KONTYNUUJ NAUKĘ":next&&status(next)==="done"?"CZAS NA POWTÓRKĘ":"NASTĘPNY KURS"));
 if(next){d.append(E("h2","",next.title),E("p","resume-desc",next.description));const bottom=E("div","resume-bottom");bottom.append(link(next,status(next)==="todo"?"Rozpocznij kurs":status(next)==="done"?"Powtórz kurs":"Kontynuuj"),statusBadge(status(next)));d.append(bottom)}else d.append(E("h2","","Brak kursów w katalogu"));
 const list=$("subject-summary");list.replaceChildren(...subjectList.map(s=>{const ms=catalog.filter(m=>m.subject===s),n=ms.filter(m=>status(m)==="done").length, b=E("button","subject-tile");b.type="button";const words=E("div");words.append(E("strong","",s),E("small","",n+" / "+ms.length+" ukończonych"));b.append(I(ms[0].icon,"subject-icon"),words);b.addEventListener("click",()=>{subject=s;statusFilter="all";editionFilter="all";$("search").value="";renderAll();focusCatalog()});return b}));
}
function makeCourse(m){
 const st=status(m),pr=p(m),card=E("article","course"+(st==="done"?" completed":"")),head=E("div","course-head");head.dataset.color=["teal","blue","plum","coral","amber"].includes(m.color)?m.color:"teal";
 const meta=E("div","head-meta");
 if(m.edition==="platform"){
  meta.append(E("strong","",m.format||"Platforma nauki"));
 }else{
  meta.append(E("strong","",m.subject),E("small","",m.format||m.category));
 }
 const fav=E("button","favorite");fav.type="button";fav.innerHTML=icon("star");const favorite=state.favorites.includes(m.id);fav.setAttribute("aria-pressed",String(favorite));fav.setAttribute("aria-label",(favorite?"Usuń z ulubionych: ":"Dodaj do ulubionych: ")+m.title);fav.title=favorite?"Usuń z ulubionych":"Dodaj do ulubionych";fav.addEventListener("click",()=>{state.favorites=favorite?state.favorites.filter(x=>x!==m.id):[...state.favorites,m.id];save();renderAll();msg(favorite?"Usunięto z ulubionych.":"Dodano do ulubionych.")});
 head.append(I(m.icon,"course-icon"),meta,fav);
 const body=E("div","course-body"),row=E("div","meta-row");row.append(E("span","date","Dodano "+fmtDate(m.added)),statusBadge(st));body.append(row,E(m.edition==="platform"?"h5":"h4","course-title",m.title),E("p","desc",m.description));
 const tags=E("div","tags");for(const v of m.tags)tags.append(E("span","tag",v));body.append(tags);
 const counts=E("div","course-counts");counts.append(stat(m,m.progress?.adapter==="learned"?"Aminokwasy":"Działy",m.counts.lessons||"—"),stat(m,m.progress?.adapter==="learned"?"Quiz losowy":"Zadania",m.progress?.adapter==="learned"?"10 / sesję":m.counts.questions||"—"),stat(m,"Fiszki",m.counts.cards||"—"));body.append(counts);
 const progressEl=E("div","module-progress");if(pr.tracked){progressEl.append(E("span","",pr.label+": "+pr.done+" / "+pr.total),E("strong","",pr.pct+"%"),bar(pr.pct))}else progressEl.append(E("span","","Samodzielny kurs"));body.append(progressEl);
 const actions=E("div","actions");const completed=E("button","complete-btn");completed.type="button";completed.innerHTML=icon("check");completed.setAttribute("aria-pressed",String(st==="done"));completed.setAttribute("aria-label",st==="done"?"Cofnij ukończenie: "+m.title:"Oznacz jako ukończony: "+m.title);completed.title=st==="done"?"Cofnij ukończenie":"Oznacz jako ukończony";completed.addEventListener("click",()=>setStatus(m,st==="done"?"auto":"done"));actions.append(link(m,st==="done"?"Powtórz kurs":st==="doing"?"Kontynuuj":"Otwórz kurs"),completed);body.append(actions);
 const pick=E("label","status-picker");pick.append(E("span","","Status kursu"));const sel=E("select");sel.setAttribute("aria-label","Status: "+m.title);for(const [val,label] of [["auto","Automatycznie"],...Object.entries(STATUS)]){const o=E("option","",label);o.value=val;sel.append(o)}sel.value=state.statuses[m.id]||"auto";sel.addEventListener("change",()=>setStatus(m,sel.value));pick.append(sel);body.append(pick);card.append(head,body);return card;
}
function renderCards(){
 const q=normalize($("search").value),f=catalog.filter(m=>(subject==="all"||m.subject===subject)&&(editionFilter==="all"||editionFilter===m.edition)&&(statusFilter==="all"||statusFilter==="favorites"&&state.favorites.includes(m.id)||status(m)===statusFilter)&&(!q||normalize([m.subject,m.title,m.category,m.description,...m.tags].join(" ")).includes(q)));
 const newest=(a,b)=>b.added.localeCompare(a.added)||a.title.localeCompare(b.title,"pl");
 f.sort((a,b)=>state.sort==="oldest"?a.added.localeCompare(b.added)||a.title.localeCompare(b.title,"pl"):state.sort==="subject"?a.subject.localeCompare(b.subject,"pl")||newest(a,b):state.sort==="az"?a.title.localeCompare(b.title,"pl"):state.sort==="progress"?(Number(status(b)==="done")-Number(status(a)==="done"))||p(b).pct-p(a).pct||newest(a,b):newest(a,b));
 const cards=$("cards");cards.replaceChildren();
 for(const [edition,title,description] of [
  ["platform","Platformy nauki","Kompendia, trening i egzaminy pogrupowane według przedmiotu."],
  ["legacy","Wcześniejsze materiały","Pozostałe kursy, atlasy i zestawy ćwiczeń — nadal dostępne do nauki i powtórek."]
 ]){
  const modules=f.filter(m=>m.edition===edition);if(!modules.length)continue;
  const group=E("section","course-group "+edition);group.setAttribute("aria-label",title);
  const h=E("div","group-heading"),heading=E("div","group-title"),titleRow=E("div","group-title-row");
  titleRow.append(I(edition==="platform"?"layers":"book","group-icon"),E("h3","",title),E("span","group-count",String(modules.length)));
  heading.append(titleRow,E("p","",description));h.append(heading);group.append(h);
  const gridClass = "course-grid" + (state.view==="list" ? " list" : "");
  if(edition==="platform"){
   const subjects = E("div","platform-subjects");
   const sortedSubjects = [...new Set(modules.map(module => module.subject))]
    .sort((a,b) => a.localeCompare(b,"pl"));
   for(const name of sortedSubjects){
    const courses = modules.filter(module => module.subject===name);
    const section = E("section","platform-subject");
    section.setAttribute("aria-label",name);
    const heading = E("div","subject-heading");
    heading.append(E("h4","subject-name",name));
    const count = E("span","subject-count",courses.length);
    count.setAttribute("aria-label","Liczba widocznych kursów: "+courses.length);
    heading.append(count);
    const grid = E("div",gridClass);
    grid.replaceChildren(...courses.map(makeCourse));
    section.append(heading,grid);
    subjects.append(section);
   }
   group.append(subjects);
  }else{
   const grid = E("div",gridClass);
   grid.replaceChildren(...modules.map(makeCourse));
   group.append(grid);
  }
  cards.append(group);
 }
 $("filter-count").textContent=f.length+" z "+catalog.length+" kursów";$("empty").hidden=!!f.length;$("grid-view").setAttribute("aria-pressed",String(state.view==="grid"));$("list-view").setAttribute("aria-pressed",String(state.view==="list"));
}
function renderAll(){snapshot();overview();renderFilters();renderCards()}
function clear(){subject="all";statusFilter="all";editionFilter="all";$("search").value="";renderAll()}
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
$("theme").addEventListener("click",()=>{state.theme=state.theme==="dark"?"light":"dark";save();applyTheme()});
$("sort").value=state.sort;$("sort").addEventListener("change",()=>{state.sort=$("sort").value;save();renderCards()});
$("search").addEventListener("input",renderCards);$("clear").addEventListener("click",clear);
$("quick-todo").addEventListener("click",()=>{subject="all";statusFilter="todo";editionFilter="all";$("search").value="";renderAll();focusCatalog()});
for(const type of ["grid","list"])$(type+"-view").addEventListener("click",()=>{state.view=type;save();renderCards()});
document.addEventListener("keydown",e=>{if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName)&&!document.activeElement?.isContentEditable){e.preventDefault();$("search").focus()}});
$("export").addEventListener("click",()=>{const b=new Blob([JSON.stringify({format:"medstudy-statuses",version:2,statuses:state.statuses,favorites:state.favorites,last:state.last},null,2)],{type:"application/json"}),u=URL.createObjectURL(b),a=E("a");a.href=u;a.download="medstudy-statusy.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);msg("Wyeksportowano statusy i ulubione.")});
$("import").addEventListener("click",()=>$("import-file").click());
$("import-file").addEventListener("change",async()=>{const f=$("import-file").files?.[0];if(!f)return;try{if(f.size>500000)throw new Error();const d=JSON.parse(await f.text());if(d?.format!=="medstudy-statuses"||![1,2].includes(d.version)||!object(d.statuses)||!Array.isArray(d.favorites))throw new Error();if(!confirm("Zastąpić obecne statusy i ulubione zapisanymi w kopii?"))return;state.statuses=assignStatuses(d.statuses,d.version===1);state.favorites=[...new Set(d.favorites.filter(x=>ids.has(x)))];state.last=ids.has(d.last)?d.last:"";save();renderAll();msg("Zaimportowano statusy i ulubione.")}catch{msg("Nieprawidłowy plik kopii statusów.")}finally{$("import-file").value=""}});
window.addEventListener("pageshow",renderAll);window.addEventListener("storage",e=>{if(e.key===KEY){const d=read(KEY);if(object(d)){state.statuses=assignStatuses(d.statuses,d.version!==3);state.favorites=Array.isArray(d.favorites)?d.favorites.filter(x=>ids.has(x)):[];state.last=ids.has(d.last)?d.last:""}}renderAll()});
applyTheme();renderAll();
})();
