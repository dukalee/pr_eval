(() => {
'use strict';

/* ── 평가 기준 (점수: 1~5점 × 5항목 × 4 = 100점) ── */
const CRITERIA = [
  {id:'purpose', name:'명확한 목적과 문제 정의', desc:'프로젝트를 시작한 이유와 해결하려는 문제가 분명하고, 청중이 필요성에 공감할 수 있는가.'},
  {id:'flow',    name:'논리적인 구성', desc:'배경 → 목표 → 과정 → 결과 → 한계 → 결론으로 흐름이 자연스럽고 일관되는가.'},
  {id:'result',  name:'구체적인 결과와 성과', desc:'무엇이 달라졌는지 수치, 데이터, 사례로 보여 주고 목표 대비 달성 정도를 밝혔는가.'},
  {id:'deliver', name:'효과적인 전달력', desc:'쉬운 표현과 핵심 메시지, 알맞은 시각 자료, 자신감 있고 자연스러운 소통이 있는가.'},
  {id:'reflect', name:'성찰과 확장 가능성', desc:'배운 점, 예상 밖 문제의 해결, 아쉬운 점과 한계, 앞으로의 발전 방향을 다뤘는가.'}
];

/* ── 체크리스트 (좋은 발표에 포함된 요소) ── */
const CHECKS = [
  {title:'명확한 목적과 문제 정의', items:[
    ['p1','프로젝트를 시작한 이유가 분명하다','동기가 개인 취향에 그치지 않고 이유로 설명되는지 봅니다.'],
    ['p2','어떤 문제를 해결하려 했는지 설명했다','해결하려던 문제를 한두 문장으로 말할 수 있는지 봅니다.'],
    ['p3','프로젝트의 필요성과 중요성에 청중이 공감할 수 있다','듣는 사람이 "나도 필요하겠다"고 느낄 만한 이유가 있는지 봅니다.']]},
  {title:'논리적인 구성', items:[
    ['f1','배경 및 문제 제기로 시작했다','기능 설명 전에 배경과 문제 제기가 먼저 나오는지 봅니다.'],
    ['f2','프로젝트 목표를 밝혔다','무엇을 이루려 했는지 목표가 따로 언급되는지 봅니다.'],
    ['f3','진행 과정과 주요 활동을 설명했다','단계별로 무엇을 했는지 흐름이 이어지는지 봅니다.'],
    ['f4','결과와 성과를 보여 줬다','과정 다음에 결과와 성과가 이어지는지 봅니다.'],
    ['f5','한계점과 개선 방향을 다뤘다','부족한 점과 앞으로 고칠 방향을 함께 말했는지 봅니다.'],
    ['f6','결론과 향후 계획으로 마무리했다','핵심을 요약하고 향후 계획으로 끝맺었는지 봅니다.']]},
  {title:'구체적인 결과와 성과', items:[
    ['r1','무엇을 했는지가 아니라 무엇이 달라졌는지 보여 줬다','만들기 전과 후가 어떻게 달라졌는지 비교가 있는지 봅니다.'],
    ['r2','수치, 데이터, 사례, 시각 자료를 활용했다','숫자, 화면, 실제 사례 같은 근거가 함께 나오는지 봅니다.'],
    ['r3','목표 대비 달성 정도를 명확히 제시했다','처음 세운 목표와 비교해 얼마나 이뤘는지 말했는지 봅니다.']]},
  {title:'효과적인 전달력', items:[
    ['d1','어려운 전문용어 대신 이해하기 쉬운 표현을 썼다','전공자가 아니어도 이해할 수 있는 말로 설명했는지 봅니다.'],
    ['d2','핵심 메시지를 중심으로 간결하게 설명했다','곁가지 없이 전하려는 메시지가 한눈에 들어오는지 봅니다.'],
    ['d3','글보다 이미지, 도표, 그래프를 적절히 활용했다','슬라이드가 글 위주가 아니라 그림과 도표로 이해를 돕는지 봅니다.'],
    ['d4','발표자가 자신감 있고 자연스럽게 소통했다','발표 자료만 읽지 않고 청중을 보며 말했는지 봅니다.']]},
  {title:'성찰과 확장 가능성', items:[
    ['s1','프로젝트를 하며 얻은 교훈을 말했다','이번 프로젝트에서 새로 알게 된 것이 구체적으로 나오는지 봅니다.'],
    ['s2','예상하지 못한 문제를 어떻게 해결했는지 설명했다','막혔던 순간과 그것을 풀어낸 방법이 소개되는지 봅니다.'],
    ['s3','아쉬웠던 점과 한계를 솔직하게 밝혔다','잘된 점만이 아니라 부족했던 점도 인정했는지 봅니다.'],
    ['s4','앞으로 어떻게 발전시킬지 제시했다','다음에 무엇을 더 해 볼지 구체적으로 말했는지 봅니다.']]}
];
const CHECK_TOTAL = CHECKS.reduce((n,g)=>n+g.items.length,0);
const KEY = 'aishift-eval-db-v2';       // 모든 평가를 담는 저장소
const OLD_KEY = 'aishift-eval-sheet-v1';  // 이전 버전(평가 1개만 저장) → 자동으로 옮겨 온다
const $ = s => document.querySelector(s);
const FIELDS = ['presenter','project','evaluator','date','fb'];

function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function blank(){ const n=Date.now(); return {id:uid(), created:n, updated:n, fields:{}, scores:{}, checks:{}}; }
function isEmpty(e){
  return !Object.keys(e.scores||{}).some(k=>e.scores[k]) && !Object.keys(e.checks||{}).some(k=>e.checks[k])
      && !Object.keys(e.fields||{}).some(k=>k!=='date' && (e.fields[k]||'').trim());
}
function loadDb(){
  try{
    const db = JSON.parse(localStorage.getItem(KEY));
    if(db && db.items) return db;
  }catch(e){}
  const db = {cur:null, items:{}};
  try{                                               // v1 평가가 있으면 이전 평가로 가져오기
    const old = JSON.parse(localStorage.getItem(OLD_KEY));
    if(old){ const e = Object.assign(blank(), old); if(!isEmpty(e)){ db.items[e.id]=e; db.cur=e.id; } }
  }catch(e){}
  return db;
}
let db = loadDb();
let state = db.items[db.cur] || blank();
function writeDb(){
  try{ localStorage.setItem(KEY, JSON.stringify(db)); return true; }
  catch(e){ toast('저장 공간이 부족하거나 막혀 있어 기록하지 못했습니다'); return false; }
}
function save(){
  state.updated = Date.now();
  db.items[state.id] = state; db.cur = state.id;
  writeDb(); updateHistCount(); queueFolder(state);
}
function dropIfEmpty(){ if(isEmpty(state)) delete db.items[state.id]; }

function today(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

/* ── 화면 그리기 ── */
function renderScores(){
  $('#scores').innerHTML = CRITERIA.map((c,i)=>`
    <div class="crit" data-id="${c.id}">
      <div><h3><span class="n">${i+1}</span>${c.name}</h3><p>${c.desc}</p></div>
      <div class="pick">
        <div class="btns" role="group" aria-label="${c.name} 점수">
          ${[1,2,3,4,5].map(n=>`<button type="button" data-v="${n}" aria-pressed="${state.scores[c.id]===n}" aria-label="${n}점">${n}</button>`).join('')}
        </div>
        <div class="ends"><span>아쉬움</span><span>매우 좋음</span></div>
      </div>
    </div>`).join('');
}
function renderChecks(){
  $('#checks').innerHTML = CHECKS.map((g,gi)=>`
    <div class="grp"><h3>${g.title}<small data-g="${gi}"></small></h3>
      <ul>${g.items.map(([id,t,sub])=>`
        <li><label class="chk"><input type="checkbox" data-id="${id}" ${state.checks[id]?'checked':''}><span class="box"></span>
        <span class="t">${t}${sub?`<em>${sub}</em>`:''}</span></label></li>`).join('')}
      </ul></div>`).join('');
}
function gradeOf(total, answered){
  if(answered<CRITERIA.length) return '';
  return total>=90?'매우 우수':total>=80?'우수':total>=70?'양호':total>=60?'보통':'보완 필요';
}
function totals(st=state){
  const vals = CRITERIA.map(c=>st.scores[c.id]).filter(Boolean);
  return {sum: vals.reduce((a,b)=>a+b,0)*4, answered: vals.length};
}
function checked(st=state){ return CHECKS.reduce((n,g)=>n+g.items.filter(([id])=>st.checks[id]).length,0); }
function refresh(){
  const t = totals();
  $('#total').textContent = t.sum;
  $('#grade').textContent = gradeOf(t.sum, t.answered) || (t.answered?`${t.answered}/${CRITERIA.length} 항목`:'');
  $('#prog').textContent = `체크 ${checked()} / ${CHECK_TOTAL}`;
  CHECKS.forEach((g,gi)=>{
    const n = g.items.filter(([id])=>state.checks[id]).length;
    document.querySelector(`small[data-g="${gi}"]`).textContent = `${n} / ${g.items.length}`;
  });
}
function fillFields(){
  FIELDS.forEach(id=>{ $('#'+id).value = state.fields[id] ?? (id==='date'?today():''); });
  if(!state.fields.date) state.fields.date = today();
}

/* ── 이벤트 ── */
document.addEventListener('input', e=>{
  if(FIELDS.includes(e.target.id)){ state.fields[e.target.id] = e.target.value; save(); }
});
$('#scores').addEventListener('click', e=>{
  const b = e.target.closest('button[data-v]'); if(!b) return;
  const id = b.closest('.crit').dataset.id, v = +b.dataset.v;
  state.scores[id] = state.scores[id]===v ? undefined : v;   // 같은 점수를 다시 누르면 해제
  b.closest('.btns').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed', String(state.scores[id]===+x.dataset.v)));
  save(); refresh();
});
$('#checks').addEventListener('change', e=>{
  if(e.target.matches('input[type=checkbox]')){ state.checks[e.target.dataset.id] = e.target.checked; save(); refresh(); }
});
function rerender(){ fillFields(); renderScores(); renderChecks(); refresh(); updateFsUi(); }

$('#reset').addEventListener('click', ()=>{
  if(isEmpty(state)){ toast('지금 평가지가 비어 있습니다'); return; }
  save(); flushFolder(); state = blank(); db.cur = state.id; writeDb();   // 지금 평가는 기록에 남기고 새 평가지 시작
  rerender(); updateHistCount(); scrollTo({top:0});
  toast('새 평가지를 시작했습니다. 이전 평가는 "이전 평가"에서 볼 수 있습니다');
});

/* ── 이전 평가 ── */
const hist = $('#hist');
function fmtTime(ts){
  const d = new Date(ts), p = n=>String(n).padStart(2,'0');
  return `${d.getMonth()+1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function savedItems(){
  return Object.values(db.items).filter(e=>e.id===state.id ? !isEmpty(e) : true).sort((a,b)=>b.updated-a.updated);
}
function updateHistCount(){
  const n = Object.values(db.items).filter(e=>!isEmpty(e)).length;
  $('#histBtn').textContent = n ? `이전 평가 (${n})` : '이전 평가';
}
function renderHist(){
  const list = savedItems();
  $('#histList').innerHTML = list.length ? list.map(e=>{
    const t = totals(e), cur = e.id===state.id;
    return `<li class="hi ${cur?'cur':''}">
      <button type="button" class="hi-open" data-id="${e.id}">
        <span class="hi-top"><b>${esc((e.fields.presenter||'').trim()||'이름 없음')}</b>${cur?'<em>보는 중</em>':''}</span>
        <span class="hi-pj">${esc((e.fields.project||'').trim()||'프로젝트 이름 없음')}</span>
        <span class="hi-meta">${t.answered?`<strong>${t.sum}점</strong>`:'채점 전'} · 체크 ${checked(e)}/${CHECK_TOTAL} · ${esc(e.fields.date||'')} · 수정 ${fmtTime(e.updated)}</span>
      </button>
      <button type="button" class="hi-del" data-id="${e.id}" aria-label="이 평가 삭제">삭제</button>
    </li>`;
  }).join('') : '<li class="hi-empty">아직 기록된 평가가 없습니다. 점수나 체크를 입력하면 자동으로 기록됩니다.</li>';
}
function openHist(){ renderHist(); hist.hidden = false; document.body.classList.add('noscroll'); $('#histClose').focus(); }
function closeHist(){ hist.hidden = true; document.body.classList.remove('noscroll'); $('#histBtn').focus(); }
$('#histBtn').addEventListener('click', openHist);
$('#histClose').addEventListener('click', closeHist);
hist.addEventListener('click', e=>{ if(e.target===hist) closeHist(); });
document.addEventListener('keydown', e=>{ if(e.key==='Escape' && !hist.hidden) closeHist(); });
$('#histList').addEventListener('click', async e=>{
  const del = e.target.closest('.hi-del'), open = e.target.closest('.hi-open');
  if(del){
    const it = db.items[del.dataset.id]; if(!it) return;
    if(!confirm(`${(it.fields.presenter||'').trim()||'이름 없음'}의 평가를 삭제할까요?${dir&&it.file?' 폴더의 JSON 파일도 함께 삭제됩니다.':''} 되돌릴 수 없습니다.`)) return;
    delete db.items[it.id]; pending.delete(it.id);
    if(dir && it.file){ try{ await dir.removeEntry(it.file); }catch(x){} }
    if(it.id===state.id){ state = blank(); db.cur = state.id; rerender(); }
    writeDb(); updateHistCount(); renderHist(); toast('평가를 삭제했습니다');
  } else if(open){
    const it = db.items[open.dataset.id]; if(!it) return;
    if(it.id!==state.id){
      save(); flushFolder(); dropIfEmpty();
      state = it; db.cur = it.id; writeDb(); rerender(); updateHistCount(); scrollTo({top:0});
      toast('이전 평가를 불러왔습니다');
    }
    closeHist();
  }
});

function toast(msg, ms=2600){ const t=$('#toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(toast.t); toast.t=setTimeout(()=>t.classList.remove('on'),ms); }

/* ── 폴더 저장: 평가 1개 = JSON 파일 1개 (File System Access API) ── */
const FS_OK = 'showDirectoryPicker' in window;
let dir = null;            // 권한이 허용된 폴더 핸들
let pendingDir = null;     // 저장돼 있지만 아직 권한을 다시 받지 못한 폴더
const pending = new Map(); // 아직 파일에 쓰지 않은 평가
let flushTimer = null;

function idb(){ return new Promise((res,rej)=>{ const r=indexedDB.open('aishift-eval-fs',1); r.onupgradeneeded=()=>r.result.createObjectStore('kv'); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
async function idbGet(k){ try{ const d=await idb(); return await new Promise((res,rej)=>{ const q=d.transaction('kv').objectStore('kv').get(k); q.onsuccess=()=>res(q.result); q.onerror=()=>rej(q.error); }); }catch(e){ return null; } }
async function idbSet(k,v){ try{ const d=await idb(); await new Promise((res,rej)=>{ const t=d.transaction('kv','readwrite'); t.objectStore('kv').put(v,k); t.oncomplete=res; t.onerror=()=>rej(t.error); }); }catch(e){} }
async function perm(h, ask){
  if(!h.queryPermission) return true;
  const o = {mode:'readwrite'};
  if(await h.queryPermission(o)==='granted') return true;
  return !!ask && (await h.requestPermission(o))==='granted';
}
const clean = t => (t||'').trim().replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,' ');
function fileNameFor(e){
  return `${clean(e.fields.presenter)||'발표자'}_${clean(e.fields.project)||'프로젝트'}_${e.id.slice(-4)}.json`;
}
function toFileJson(e){
  const {file, sv, ...rest} = e;
  return JSON.stringify({app:'aishift-eval', version:1, ...rest}, null, 2);
}
function parseEval(text){
  const o = JSON.parse(text);
  if(!o || o.app!=='aishift-eval' || !o.id || typeof o.fields!=='object') throw new Error('평가 파일이 아닙니다');
  const {app, version, ...rest} = o;
  return Object.assign(blank(), rest, {scores:rest.scores||{}, checks:rest.checks||{}});
}
async function writeFolder(e){
  const name = fileNameFor(e);
  const fh = await dir.getFileHandle(name, {create:true});
  const w = await fh.createWritable();
  await w.write(toFileJson(e)); await w.close();
  if(e.file && e.file!==name){ try{ await dir.removeEntry(e.file); }catch(x){} }  // 이름이 바뀌면 옛 파일 정리
  e.file = name; e.sv = Date.now();
}
function queueFolder(e){
  if(!dir || isEmpty(e)) { updateFsUi(); return; }
  pending.set(e.id, e); updateFsUi();
  clearTimeout(flushTimer); flushTimer = setTimeout(flushFolder, 700);
}
async function flushFolder(){
  clearTimeout(flushTimer);
  if(!dir) return true;
  const list = [...pending.values()]; pending.clear();
  let ok = true;
  for(const e of list){
    try{ await writeFolder(e); }catch(x){ console.error(x); ok = false; pending.set(e.id, e); }
  }
  writeDb(); fsError = !ok; updateFsUi();
  return ok;
}
let fsError = false;

function updateFsUi(){
  let t, cls = '';
  if(dir){
    if(fsError){ t = '폴더에 저장하지 못했습니다. 저장 버튼을 다시 눌러 주세요.'; cls = 'err'; }
    else if(isEmpty(state)) t = `"${dir.name}" 폴더에 자동으로 저장됩니다. 입력을 시작하세요.`;
    else if(pending.has(state.id) || !state.sv) t = '폴더에 저장하는 중…';
    else { t = `✓ "${dir.name}" 폴더에 저장됨 · ${fmtTime(state.sv)}`; cls = 'ok'; }
  } else if(FS_OK){ t = '저장 폴더가 지정되지 않아 이 브라우저에만 기록됩니다.'; cls = 'warn'; }
  else { t = '이 브라우저는 폴더 저장을 지원하지 않습니다(Chrome, Edge 사용). 저장 버튼을 누르면 JSON 파일을 내려받습니다.'; cls = 'warn'; }
  const el = $('#fsStatus'); el.textContent = t; el.className = 'fsstatus '+cls;
  $('#fsName').textContent = dir ? dir.name : (FS_OK ? '지정 안 됨' : '지원 안 되는 브라우저');
  $('#fsChange').hidden = !FS_OK;
  $('#fsChange').textContent = dir ? '폴더 변경' : '폴더 선택';
}

function mergeItem(it){   // 같은 평가는 더 최근에 수정한 쪽을 남긴다
  const cur = db.items[it.id];
  if(!cur || (it.updated||0) > (cur.updated||0)){
    if(cur && cur.file && !it.file) it.file = cur.file;
    db.items[it.id] = it; return true;
  }
  if(it.file) cur.file = it.file;
  return false;
}
async function loadFolder(){
  let n = 0;
  for await (const [name, h] of dir.entries()){
    if(h.kind!=='file' || !name.toLowerCase().endsWith('.json')) continue;
    try{
      const it = parseEval(await (await h.getFile()).text());
      it.file = name; it.sv = it.updated;
      if(mergeItem(it)) n++;
    }catch(x){ /* 평가 파일이 아니면 건너뜀 */ }
  }
  if(db.items[state.id] && db.items[state.id]!==state) state = db.items[state.id];   // 폴더에 더 최신이 있으면 그것을 사용
  // 폴더에 아직 없는 기록(이 브라우저에만 있던 것)은 폴더로 옮긴다
  for(const e of Object.values(db.items)) if(!isEmpty(e) && !e.file) pending.set(e.id, e);
  writeDb(); await flushFolder();
  rerender(); updateHistCount(); if(!hist.hidden) renderHist();
  return n;
}
async function useDir(h){
  dir = h; pendingDir = null; fsError = false;
  await idbSet('dir', h);
  const n = await loadFolder();
  toast(`"${h.name}" 폴더를 사용합니다` + (n ? ` · 기록 ${n}개를 불러왔습니다` : ''));
}
function folderErrorMsg(e){
  if(e.name==='SecurityError') return '브라우저가 이 폴더를 허용하지 않습니다. 문서, 바탕화면, 다운로드 같은 기본 폴더 자체는 고를 수 없으니, 그 안에 새 폴더(예: 평가기록)를 만들어 선택해 주세요.';
  if(e.name==='NotAllowedError') return '폴더 접근이 허용되지 않았습니다. 폴더를 선택한 뒤 나오는 "파일 보기/편집 허용" 창에서 허용을 눌러 주세요.';
  return `폴더를 열지 못했습니다 (${e.name}: ${e.message}). 다른 폴더를 선택해 주세요.`;
}
function showStartErr(msg){ const el=$('#startErr'); el.textContent = msg||''; el.hidden = !msg; }
async function pickFolder(){
  showStartErr('');
  try{
    const h = await showDirectoryPicker({id:'aishift-eval', mode:'readwrite'});
    await useDir(h); return true;
  }catch(e){
    if(e.name!=='AbortError'){ console.error(e); const m = folderErrorMsg(e); showStartErr(m); toast(m, 8000); }
    return false;
  }
}
function downloadJson(e){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([toFileJson(e)], {type:'application/json'}));
  a.download = fileNameFor(e); a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
}
async function manualSave(){
  if(isEmpty(state)){ toast('저장할 내용이 없습니다. 이름이나 점수를 입력해 주세요'); return; }
  save();
  if(!dir && FS_OK){ if(!(await pickFolder())) return; }
  if(dir){
    const ok = await flushFolder();
    toast(ok ? `폴더에 저장했습니다: ${state.file}` : '폴더에 저장하지 못했습니다. 폴더 권한을 확인해 주세요');
  } else { downloadJson(state); toast('JSON 파일을 내려받았습니다'); }
}
async function importFiles(files){
  let n = 0;
  for(const f of files){
    try{ const it = parseEval(await f.text()); delete it.file; if(mergeItem(it)){ n++; if(!isEmpty(it)) pending.set(it.id, db.items[it.id]); } }
    catch(x){ toast(`${f.name}: 평가 파일이 아닙니다`); }
  }
  if(n){
    if(db.items[state.id] && db.items[state.id]!==state){ state = db.items[state.id]; rerender(); }
    writeDb(); await flushFolder(); updateHistCount(); renderHist(); toast(`평가 ${n}개를 가져왔습니다`);
  }
}

/* 시작 화면: 폴더 지정 */
const startEl = $('#start');
async function initFolder(){
  if(!FS_OK){ updateFsUi(); return; }
  const h = await idbGet('dir');
  if(h){
    try{ if(await perm(h, false)){ dir = h; await loadFolder(); updateFsUi(); return; } }catch(e){}
    pendingDir = h;
  }
  updateFsUi();
  if(!sessionStorage.getItem('aishift-eval-skip')) showStart();
}
function showStart(){
  const b = $('#startResume');
  b.hidden = !pendingDir;
  if(pendingDir) b.textContent = `"${pendingDir.name}" 폴더 계속 사용`;
  startEl.hidden = false; document.body.classList.add('noscroll');
  (pendingDir ? b : $('#startPick')).focus();
}
function hideStart(){ startEl.hidden = true; document.body.classList.remove('noscroll'); }
$('#startPick').addEventListener('click', async()=>{ if(await pickFolder()) hideStart(); });
$('#startResume').addEventListener('click', async()=>{
  showStartErr('');
  try{ if(await perm(pendingDir, true)){ await useDir(pendingDir); hideStart(); } else showStartErr('폴더 접근이 허용되지 않았습니다. 허용을 누르거나 폴더를 다시 선택해 주세요.'); }
  catch(e){ console.error(e); showStartErr('저장된 폴더를 열지 못했습니다. 폴더 선택을 눌러 다시 지정해 주세요.'); }
});
$('#startSkip').addEventListener('click', ()=>{ sessionStorage.setItem('aishift-eval-skip','1'); hideStart(); updateFsUi(); });
$('#fsChange').addEventListener('click', pickFolder);
$('#saveBtn').addEventListener('click', manualSave);
$('#imp').addEventListener('change', e=>{ importFiles([...e.target.files]); e.target.value=''; });
addEventListener('pagehide', ()=>{ if(pending.size) flushFolder(); });

/* ── PDF ── */
function buildReport(st=state){
  const f = st.fields, t = totals(st);
  const val = k => esc(f[k]||'').trim();
  const fb = (title,k) => `<div class="r-fb"><h4>${title}</h4>${val(k)?`<p>${val(k)}</p>`:'<p class="empty">작성하지 않음</p>'}</div>`;
  const rows = CRITERIA.map((c,i)=>{
    const s = st.scores[c.id]||0;
    return `<tr><td><b>${i+1}. ${c.name}</b></td><td><span class="dots">${[1,2,3,4,5].map(n=>`<i class="${n<=s?'on':''}"></i>`).join('')}</span></td><td style="text-align:right"><b>${s?s+' / 5':'-'}</b></td></tr>`;
  }).join('');
  const cards = CHECKS.map(g=>{
    const n = g.items.filter(([id])=>st.checks[id]).length;
    return `<div class="r-chk"><h4><b>${g.title}</b><span>${n} / ${g.items.length}</span></h4><ul>${
      g.items.map(([id,txt])=>`<li class="${st.checks[id]?'on':''}"><span class="mk"></span><span>${txt}</span></li>`).join('')}</ul></div>`;
  });
  const chksL = cards.filter((_,i)=>[0,1].includes(i)).join(''), chksR = cards.filter((_,i)=>i>1).join('');
  const brand = `<div class="brand"><img src="${window.LOGO}" alt="AISHIFT"><span>All rights reserved.</span></div>`;
  return `
  <div class="pg">
    <div class="r-head"><h1><span class="hl">프로젝트 발표 평가</span></h1>${brand}</div>
    <div class="r-meta">
      <div><small>발표자</small><b>${val('presenter')||'-'}</b></div>
      <div><small>프로젝트</small><b>${val('project')||'-'}</b></div>
      <div><small>평가자</small><b>${val('evaluator')||'-'}</b></div>
      <div><small>평가 날짜</small><b>${val('date')||'-'}</b></div>
    </div>
    <div class="r-total"><span class="big">${t.sum}</span><span class="sm">/ 100점<br>${t.answered}/${CRITERIA.length}개 항목 평가 · 체크 ${checked(st)}/${CHECK_TOTAL}</span><span class="gr">${gradeOf(t.sum,t.answered)}</span></div>
    <h3 class="r-h">항목별 점수</h3>
    <table class="r-tbl"><thead><tr><th>항목</th><th>점수</th><th style="text-align:right">1~5점</th></tr></thead><tbody>${rows}</tbody></table>
    <h3 class="r-h">좋은 발표 체크리스트</h3>
    <div class="r-cols"><div>${chksL}</div><div>${chksR}</div></div>
    <h3 class="r-h">피드백</h3>
    <div class="r-fb">${val('fb')?`<p>${val('fb')}</p>`:'<p class="empty">작성하지 않음</p>'}</div>
  </div>`;
}

const safeName = t => (t||'').trim().replace(/[\\/:*?"<>|]/g,'');
async function renderPdf(list){   // 평가 하나 = A4 한 페이지
  const host = $('#report'), W = 210, H = 297;
  const pdf = new jspdf.jsPDF({unit:'mm', format:'a4', orientation:'portrait'});
  try{
    for(let i=0;i<list.length;i++){
      host.innerHTML = buildReport(list[i]);
      await document.fonts.ready;
      await Promise.all([...host.querySelectorAll('img')].map(im=>im.decode().catch(()=>{})));
      const cv = await html2canvas(host.querySelector('.pg'), {scale:2, backgroundColor:'#FAFBFF', useCORS:true, logging:false});
      // 한 페이지 고정: 내용이 A4보다 길면 비율을 유지한 채 축소해서 맞춘다
      let w = W, h = cv.height * W / cv.width;
      if(h > H){ w = W * H / h; h = H; }
      if(i) pdf.addPage();
      pdf.addImage(cv.toDataURL('image/jpeg',.95),'JPEG',(W-w)/2,0,w,h);
    }
  } finally { host.innerHTML = ''; }
  return pdf;
}
async function savePdf(){
  if(!window.html2canvas || !window.jspdf){ toast('PDF 라이브러리를 불러오지 못했습니다. lib 폴더를 확인하세요'); return; }
  const btn = $('#pdf'); btn.disabled = true; btn.textContent = 'PDF 만드는 중…';
  try{
    const pdf = await renderPdf([state]);
    pdf.save(`${safeName(state.fields.presenter)||'발표자'}_${safeName(state.fields.project)||'프로젝트'}.pdf`);
    toast('PDF를 저장했습니다');
  }catch(err){
    console.error(err); toast('PDF 저장에 실패했습니다. 다시 시도해 주세요');
  }finally{
    btn.disabled = false; btn.textContent = 'PDF로 저장';
  }
}
async function saveAllPdf(){   // 기록된 평가를 각각 PDF로 만들어, 이름을 정한 폴더에 모아서 저장한다
  if(!window.html2canvas || !window.jspdf){ toast('PDF 라이브러리를 불러오지 못했습니다. lib 폴더를 확인하세요'); return; }
  save();
  const list = savedItems();
  if(!list.length){ toast('PDF로 저장할 평가가 없습니다'); return; }
  const d = new Date(), p = n=>String(n).padStart(2,'0');
  let target = null;
  if(FS_OK){
    let parent;
    try{ parent = await showDirectoryPicker({id:'aishift-eval-pdf', mode:'readwrite'}); }   // 클릭 직후에 호출해야 허용됨
    catch(e){ if(e.name!=='AbortError'){ console.error(e); toast(folderErrorMsg(e), 8000); } return; }
    const def = `평가_PDF_${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}`;
    const input = prompt(`"${parent.name}" 안에 만들 폴더 이름을 입력하세요.`, def);
    if(input===null) return;
    const name = clean(input).replace(/^\.+/,'') || def;
    try{ target = await parent.getDirectoryHandle(name, {create:true}); }
    catch(e){ console.error(e); toast(`폴더를 만들지 못했습니다: ${e.message}`, 6000); return; }
  }
  const btn = $('#histPdf'); btn.disabled = true;
  const names = new Map();
  let done = 0;
  try{
    for(const e of list){
      btn.textContent = `PDF 만드는 중… (${done+1}/${list.length})`;
      const pdf = await renderPdf([e]);
      let base = `${safeName(e.fields.presenter)||'발표자'}_${safeName(e.fields.project)||'프로젝트'}`;
      const c = (names.get(base)||0)+1; names.set(base, c);
      if(c>1) base += `_${c}`;                       // 이름이 같으면 번호를 붙여 덮어쓰기 방지
      if(target){
        const fh = await target.getFileHandle(base+'.pdf', {create:true});
        const w = await fh.createWritable(); await w.write(pdf.output('blob')); await w.close();
      } else {
        pdf.save(base+'.pdf');
        await new Promise(r=>setTimeout(r, 400));    // 폴더 저장을 못 쓰는 브라우저: 연속 다운로드 간격
      }
      done++;
    }
    toast(target ? `평가 ${done}개를 "${target.name}" 폴더에 PDF로 저장했습니다`
                 : `평가 ${done}개를 각각 PDF로 저장했습니다. 브라우저가 여러 파일 다운로드를 물으면 허용해 주세요`, 5000);
  }catch(err){
    console.error(err); toast(`PDF 저장에 실패했습니다 (${done}/${list.length}개 저장됨)`);
  }finally{
    btn.disabled = false; btn.textContent = '전체 PDF로 저장';
  }
}
$('#histPdf').addEventListener('click', saveAllPdf);
$('#pdf').addEventListener('click', savePdf);

/* ── 시작 ── */
$('#logo').src = window.LOGO;
rerender(); updateHistCount(); initFolder();
})();
