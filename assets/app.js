(() => {
  "use strict";
  const KEY = "medstudy.portal.v1";
  const $ = id => document.getElementById(id);
  const icons = {
    conversation: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M5 7h18a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-9l-6 5v-5H5a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4Z"/><path d="M7 13h14M7 17h10M28 12h1a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-3"/></svg>',
    book: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M16 8C12 5 7 5 3 7v20c4-2 9-2 13 1 4-3 9-3 13-1V7c-4-2-9-2-13 1v20Z"/><path d="M7 12h5M7 17h5M20 12h5M20 17h5"/></svg>',
    heart: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 28 4 16C-3 8 7 0 16 9c9-9 19-1 12 7Z"/><path d="M5 16h7l3-7 4 13 3-6h5"/></svg>',
    flask: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3h8M14 3v10L5 26a2 2 0 0 0 2 3h18a2 2 0 0 0 2-3l-9-13V3M9 22h14"/><circle cx="15" cy="19" r="1"/></svg>'
  };
  const star = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.8 5.8 6.5.9-4.7 4.6 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.7-4.6 6.5-.9Z"/></svg>';
  const sun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>';
  const moon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M20.8 14.8A9.2 9.2 0 0 1 9.2 3.2a9 9 0 1 0 11.6 11.6Z"/></svg>';
  const safeParse = (value, fallback) => { try { return value ? JSON.parse(value) : fallback; } catch { return fallback; } };
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  let persisted = safeParse(read(KEY), {});
  if (!persisted || typeof persisted !== "object" || Array.isArray(persisted)) persisted = {};
  const state = {
    favorites: Array.isArray(persisted.favorites) ? persisted.favorites.filter(x => typeof x === "string") : [],
    last: typeof persisted.last === "string" ? persisted.last : "",
    theme: ["light","dark"].includes(persisted.theme) ? persisted.theme : (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  };
  function save() { try { localStorage.setItem(KEY,JSON.stringify(state)); } catch {} }
  const text = x => typeof x === "string" ? x : "";
  const number = x => Number.isSafeInteger(x) && x >= 0 ? x : 0;
  const safePath = x => typeof x === "string" && /^modules\/[a-z0-9][a-z0-9-]*\/(?:index\.html)?$/.test(x);
  const seen = new Set();
  const catalog = (Array.isArray(window.MED_STUDY_CATALOG) ? window.MED_STUDY_CATALOG : []).filter(m => {
    if (!m || !/^[a-z0-9][a-z0-9-]*$/.test(text(m.id)) || seen.has(m.id) || !text(m.title) || !text(m.subject) || !safePath(m.path)) return false;
    seen.add(m.id); return true;
  }).map(m => ({...m, category: text(m.category) || "Pozostałe", tags:Array.isArray(m.tags)?m.tags.filter(t=>typeof t==="string"):[], counts: {lessons:number(m.counts?.lessons),questions:number(m.counts?.questions),cards:number(m.counts?.cards),cases:number(m.counts?.cases)}}));
  function progress(m) {
    const none = {read:0,answered:0,last:0,pct:0,tracked:false};
    if (m.progress?.adapter !== "clinical-v1" || !text(m.progress.storageKey)) return none;
    const data = safeParse(read(m.progress.storageKey), null);
    if (!data || typeof data !== "object" || data.version!==1) return {...none,tracked:true};
    const done = Math.min(m.counts.lessons, Object.values(data.read && typeof data.read==="object" ? data.read : {}).filter(v=>v===true).length);
    const answered = Math.min(m.counts.questions,Object.values(data.attempts && typeof data.attempts==="object" ? data.attempts : {}).filter(v=>v && Number(v.total)>0).length);
    return {read:done,answered,last:Number.isFinite(data.lastActivity)?Math.max(0,data.lastActivity):0,pct:m.counts.lessons?Math.round(done/m.counts.lessons*100):0,tracked:true};
  }
  const normalize = str => text(str).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ł/g,"l").replace(/Ł/g,"L").toLocaleLowerCase("pl").trim();
  const el = (tag, className, content) => {const e=document.createElement(tag);if(className)e.className=className;if(content!==undefined)e.textContent=content;return e;};
  function moduleLink(m,label) {
    const a=el("a","btn primary",label);
    a.href=m.path;
    a.append(el("span","","→"));
    a.addEventListener("click",()=>{state.last=m.id;save();});
    return a;
  }
  function applyTheme() {document.documentElement.dataset.theme=state.theme;$("theme").innerHTML=state.theme==="dark"?sun:moon;$("theme").setAttribute("aria-label",state.theme==="dark"?"Włącz motyw jasny":"Włącz motyw ciemny");}
  $("theme").addEventListener("click",()=>{state.theme=state.theme==="dark"?"light":"dark";save();applyTheme();});
  function updateStats() {
    $("stat-subjects").textContent=new Set(catalog.map(m=>m.subject)).size;
    for (const key of ["lessons","questions","cards"]) $("stat-"+key).textContent=catalog.reduce((n,m)=>n+m.counts[key],0);
    const tracked=catalog.filter(m=>progress(m).tracked);
    const total=tracked.reduce((n,m)=>n+m.counts.lessons,0);
    const done=tracked.reduce((n,m)=>n+progress(m).read,0);
    const answered=tracked.reduce((n,m)=>n+progress(m).answered,0);
    const pct=total?Math.round(done/total*100):0;
    $("progress-percent").textContent=pct+"%";$("progress-circle").style.setProperty("--pct",pct);$("progress-circle").setAttribute("aria-label","Postęp: "+pct+"%");
    $("overall-bar").style.width=pct+"%";$("progress-count").textContent=done+" / "+total+" lekcji";$("answered-count").textContent=answered+" rozwiązanych zadań";
    $("progress-detail").textContent=tracked.length===catalog.length?"Wszystkie moduły z pomiarem postępów":"Moduły z obsługą postępów";
    const dest=$("continue-card");dest.replaceChildren();
    const latest=[...catalog].sort((a,b)=>progress(b).last-progress(a).last)[0];
    const active=catalog.find(m=>m.id===state.last) || (latest && progress(latest).last>0?latest:null);
    const next=active||catalog[0];
    dest.append(el("span","label",active?"WRÓĆ DO NAUKI":"ZACZNIJ TUTAJ"));
    if (!next){dest.append(el("h3","","Nie ma jeszcze modułów"),el("p","","Nowe przedmioty pojawią się w katalogu."));return}
    dest.append(el("h3","",next.title),el("p","",active?"Kontynuuj swój ostatni moduł. Postępy są zapisane w tej przeglądarce.":"Twój pierwszy dostępny moduł jest gotowy do nauki."),moduleLink(next,active?"Kontynuuj naukę":"Rozpocznij naukę"));
  }
  let filter="all";
  const special = [{id:"all",label:"Wszystkie"},{id:"favorites",label:"★ Ulubione"}];
  function filters() {
    const dest=$("filters");dest.replaceChildren();
    const categories=[...new Set(catalog.map(m=>m.category))].sort((a,b)=>a.localeCompare(b,"pl"));
    for(const f of [...special,...categories.map(c=>({id:"cat:"+c,label:c}))]){
      const b=el("button","filter"+(filter===f.id?" active":""),f.label);b.type="button";b.setAttribute("aria-pressed",String(filter===f.id));b.addEventListener("click",()=>{filter=f.id;filters();render();}); dest.append(b);
    }
  }
  function makeCard(m) {
    const article=el("article","module"), head=el("div","module-head");
    head.dataset.color=["teal","blue","plum","amber"].includes(m.color)?m.color:"teal";
    const icon=el("div","module-icon");icon.setAttribute("aria-hidden","true");icon.innerHTML=Object.prototype.hasOwnProperty.call(icons,m.icon)?icons[m.icon]:icons.book;
    const group=el("span","module-type",m.category);
    const favorite=el("button","favorite"+(state.favorites.includes(m.id)?" active":""));
    favorite.type="button";favorite.innerHTML=star;
    favorite.setAttribute("aria-pressed",String(state.favorites.includes(m.id)));favorite.setAttribute("aria-label",(state.favorites.includes(m.id)?"Usuń z ulubionych: ":"Dodaj do ulubionych: ")+m.title);
    favorite.addEventListener("click",()=>{state.favorites=state.favorites.includes(m.id)?state.favorites.filter(id=>id!==m.id):[...state.favorites,m.id];save();render();});
    head.append(icon,group,favorite);
    const body=el("div","module-body");
    body.append(el("h3","",m.title),el("p","",text(m.description)));
    if(m.tags.length){const tags=el("div","tags");for(const t of m.tags)tags.append(el("span","tag",t));body.append(tags)}
    const counts=el("div","module-counts");
    for(const [key,label] of [["lessons","Lekcje"],["questions","Zadania"],["cards","Fiszki"]]) {const block=el("div");block.append(el("strong","",m.counts[key]),el("span","",label));counts.append(block)}
    body.append(counts);
    const p=progress(m), status=el("div","module-progress");
    if(p.tracked){const bar=el("div","progress-bar"), fill=el("span");fill.style.width=p.pct+"%";bar.append(fill);status.append(el("span","",p.read+" / "+m.counts.lessons+" lekcji"),bar,el("span","",p.pct+"%"))}
    else status.textContent="Samodzielny moduł";
    body.append(status,moduleLink(m,p.read||p.answered?"Kontynuuj moduł":"Otwórz moduł"));
    article.append(head,body);
    return article;
  }
  function render() {
    const q=normalize($("search").value), sorting=$("sort").value;
    const list=catalog.filter(m=>(filter==="all" || filter==="favorites" && state.favorites.includes(m.id) || filter==="cat:"+m.category) && (!q||normalize([m.subject,m.title,m.description,m.category,...m.tags].join(" ")).includes(q)));
    list.sort((a,b)=>sorting==="az"?a.title.localeCompare(b.title,"pl"):sorting==="progress"?progress(b).pct-progress(a).pct:a.updated===b.updated?a.title.localeCompare(b.title,"pl"):text(b.updated).localeCompare(text(a.updated)));
    $("cards").replaceChildren(...list.map(makeCard));
    $("result-count").textContent=list.length+" / "+catalog.length+" modułów";
    $("no-results").hidden=list.length>0;
  }
  $("search").addEventListener("input",render);$("sort").addEventListener("change",render);
  $("clear").addEventListener("click",()=>{$("search").value="";filter="all";filters();render();});
  document.addEventListener("keydown",e=>{if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName)&&!document.activeElement?.isContentEditable){e.preventDefault();$("search").focus();}});
  window.addEventListener("pageshow",()=>{updateStats();render();});
  window.addEventListener("storage",()=>{updateStats();render();});
  applyTheme();updateStats();filters();render();
})();
