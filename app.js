'use strict';
const $ = selector => document.querySelector(selector);
const {line, icon, medal} = Art;
const {tasks, badges, colleagues, projects} = Game;
const main = $('#main'), dialog = $('#dialog');
const api = document.documentElement.dataset.store === 'server';
const key = 'growth-isle-v1';
const pages = {home:'我的岛屿', tasks:'任务大厅', badges:'徽章图鉴', guide:'成长攻略'};
const filters = ['全部','每日','每周','已完成'];
const badgeById = id => badges.find(b => b.id === id);
const taskById = id => tasks.find(t => t.id === id);
const escapeHTML = text => String(text).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const formatDay = day => new Date(day * 86400000).toISOString().slice(5,10).replace('-', '/');
const xp = value => `<span class="xp">${icon('star',19)}<b>+${value}</b> EXP</span>`;
const more = (path, label) => `<a class="more" href="#${path}">${label}${line('right',16)}</a>`;
const heading = (pic,text,aside='') => `<div class="heading"><h2>${icon(pic,29)}${text}</h2>${aside}</div>`;
const title = (id, text) => `<h1 class="page-title">${line(id,30)}${text}</h1>`;
let state, stat, page, filter = '全部', busy = false, transient = false;
let sound = true, audio, toastTimer, tipTimer, lastFocus;
let revision;

function toast(text) {
  clearTimeout(toastTimer);
  $('#status').textContent = text;
  $('#status').classList.add('visible');
  toastTimer = setTimeout(()=>$('#status').classList.remove('visible'), 2800);
}

async function request(action) {
  const response = await fetch('/api/game', action ? {method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...action, revision})} : {cache:'no-store'});
  const data = await response.json();
  if (!response.ok) throw Error(data.error || '存档读取失败，请刷新重试。');
  revision = data.revision;
  return data.state;
}

function readLocal() {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const data = JSON.parse(saved);
      Game.view(data);
      return data;
    }
  } catch { transient = true; }
  return Game.create();
}
function saveLocal(next) {
  if (transient) return;
  try { localStorage.setItem(key, JSON.stringify(next)); }
  catch { transient = true; }
}

async function commit(id, payload) {
  if (busy) return;
  busy = true;
  const action = { id, payload, day:stat.day };
  try {
    const next = api ? await request(action) : Game.apply(state, action);
    if (!api) saveLocal(next);
    state = next;
    render();
    if (id === 'read') return;
    if (id === 'next' || id === 'reset') {
      dialog.close();
      location.hash = 'home';
      window.scrollTo(0,0);
      toast(id === 'next' ? `已进入 ${formatDay(stat.day)}，可以继续签到啦` : '已恢复初始演示进度');
    } else {
      reward(state.events.at(-1));
    }
  } catch (error) {
    const errorBox = dialog.open && ($('#form-error') || $('#dialog-error'));
    if (errorBox) errorBox.textContent = error.message;
    else toast(error.message);
  } finally { busy = false; }
}

function levelBar() {
  return `<div class="level-line"><span class="level">Lv.${stat.lv}</span><strong>${stat.title}</strong>
    <span class="numbers"><b>${stat.progress}</b> / ${stat.cost} EXP</span></div>
    <div class="meter" role="progressbar" aria-label="当前等级经验" aria-valuemin="0" aria-valuenow="${stat.progress}" aria-valuemax="${stat.cost}">
    <div style="width:${stat.progress/stat.cost*100}%"></div></div>`;
}
function hero() {
  return `<section class="hero">
    <div class="landscape"></div>
    <div class="profile">
      <h1>你好，林小满！${icon('spark',36)}</h1>
      ${levelBar()}
      <p>再获得 <b>${stat.left} EXP</b> 即可升至 <b>Lv.${stat.lv+1}</b></p>
    </div>
    <button class="cat-touch" data-act="tip" aria-label="和小橘对话"><span hidden id="tip"></span></button>
    <button class="sound" data-act="sound" aria-label="${sound?'关闭':'开启'}音效" title="${sound?'关闭':'开启'}音效">${line(sound?'sound':'mute',19)}</button>
  </section>`;
}

function taskRows(list) {
  return list.map(t => {
    const done = stat.done.includes(t.id);
    return `<article class="task${done?' completed':''}">
      <div class="tile ${t.id}">${icon(t.art,37)}</div>
      <div class="task-copy"><h3>${t.name}${page==='tasks'?`<small>${t.cycle}</small>`:''}</h3>
      <p>${t.desc}</p></div>${xp(t.xp)}
      <button class="btn ${done?'done':'primary'}" data-act="task" data-id="${t.id}" aria-label="${t.name}，${done?'查看完成记录':t.action}">
        ${done?line('check',16)+'已完成':t.action}</button>
    </article>`;
  }).join('') || '<p class="empty">还没有完成的任务。去「全部」挑一项开始吧。</p>';
}
function checkin() {
  const cells = Array.from({length:7},(_,i) => {
    const checked = i < stat.position;
    const current = !stat.signed && i === stat.position;
    return `<div class="day ${checked?'checked':current?'current':''}">
      <span>${checked?line('check',17):i===6?icon('chest',32):current?icon('star',18):''}</span>
      <small>${current?'今天':`第${i+1}天`}</small></div>`;
  }).join('');
  return `<section class="panel sign">
    ${heading('calendar','每日签到',`<span class="streak">${icon('flame',19)}连续 <b>${stat.streak}</b> 天</span>`)}
    <div class="week" aria-label="连续签到七天可得宝箱">${cells}</div>
    <button data-act="sign" class="btn wide ${stat.signed?'done':'yellow'}" ${stat.signed?'disabled':''}>${stat.signed ?
      `${line('check',18)}今日已签到${stat.position===7?'，宝箱已开启':''}` :
      `${stat.position===6?'签到开宝箱':'立即签到'} <b>+${stat.signXP} EXP</b>`}</button>
    </section>`;
}
function badgeButton(b, full=false) {
  const locked = !stat.earned.includes(b.id);
  return `<button class="badge ${locked?'locked':''}" data-act="badge" data-id="${b.id}">
    ${medal(b,full?88:65)}<strong>${b.name}</strong>${full?`<small>${locked?line('lock',13):''}${b.rule}</small>`:''}
    </button>`;
}
function home() {
  return `${hero()}<div class="columns">
    <section class="panel task-panel">${heading('scroll',`我的任务 <span class="count">${stat.done.length}/${tasks.length}</span>`,more('tasks','全部任务'))}
      ${taskRows(tasks)}</section>
    <aside>${checkin()}
      <section class="panel collection">${heading('medal',`我的徽章`,more('badges',`查看全部`))}
      <div class="badge-strip">${stat.earned.slice(-4).map(id=>badgeButton(badgeById(id))).join('')}</div></section>
    </aside>
  </div>`;
}
function taskPage() {
  const list = tasks.filter(t => filter==='全部'||t.cycle===filter||(filter==='已完成'&&stat.done.includes(t.id)));
  return `${title('tasks',pages.tasks)}<div class="columns"><section class="panel task-panel">
    <div class="filters">${filters.map(f=>`<button data-act="filter" data-id="${f}" aria-pressed="${filter===f}">${f}</button>`).join('')}</div>
    ${taskRows(list)}</section>
    <aside>${checkin()}<section class="panel info">${heading('scroll','任务规则')}
    <p>每日任务在零点刷新，每周任务在周一零点刷新。每项任务在当前周期只能领取一次奖励。</p>
    ${more('guide','查看成长攻略')}</section></aside></div>`;
}
function badgePage() {
  return `${title('badges',pages.badges)}
    <section class="panel album">
    ${heading('medal',`已收集 ${stat.earned.length} / ${badges.length}`)}
    <div class="badge-grid">${badges.map(b=>badgeButton(b,true)).join('')}</div></section>`;
}
function guidePage() {
  let total = 0, rows = '';
  for (let n=1; n<=Math.max(6, stat.lv+1); n++) {
    const {title,cost} = Game.level(total);
    rows += `<tr class="${n===stat.lv?'now':''}"><td>Lv.${n}</td><td>${title}</td><td>${total}</td><td>${cost}</td></tr>`;
    total += cost;
  }
  return `${title('guide',pages.guide)}
  <div class="columns guide"><section class="panel">
    ${heading('book','岛民成长手册',more('tasks','前往任务大厅'))}
    <h3>从一节微课开始</h3><p>读完培训要点，答对随堂题就能获得 50 EXP。答错时可以查看提示，重新选择。</p>
    <h3>记录和同事一起做成的事</h3><p>每天可以送一张感谢卡，获得 30 EXP。每周提名一次 AI 先行者可得 80 EXP，回顾一次工作目标可得 30 EXP。演示中的卡片和提名只保存在本地。</p>
    <h3>连续签到，开启宝箱</h3><p>每天签到可得 10 EXP。每连续签到 7 天，额外获得 80 EXP。中断后重新计数，已得经验和徽章会保留。</p>
    <h3>收集徽章</h3><p>达到指定等级或任务条件就会自动获得永久徽章。打开「徽章图鉴」查看解锁条件。</p>
    ${more('badges','查看图鉴')}
    </section><aside><section class="panel levels">${heading('star','升级路线')}
    <table><thead><tr><th>等级</th><th>称号</th><th>累计经验</th><th>升级所需</th></tr></thead><tbody>${rows}</tbody></table>
    <p>升级后多出的经验自动计入下一级。</p>
    </section><button class="btn neutral wide" data-act="profile">${line('history',18)}成长记录与演示设置</button></aside></div>`;
}

function render() {
  stat = Game.view(state);
  const dest = location.hash.slice(1);
  page = Object.hasOwn(pages, dest) ? dest : 'home';
  document.title = `成长岛 · ${pages[page]}`;
  $('#nav').innerHTML = Object.entries(pages).map(([id,name]) => `<a href="#${id}" ${page===id?'aria-current="page"':''}>${line(id,20)}${name}</a>`).join('');
  $('#account').innerHTML = `<button data-act="inbox" class="bell" aria-label="消息中心">${line('bell',22)}${state.read<state.events.length?'<i></i>':''}</button>
    <button class="user" data-act="profile" aria-label="林小满，成长记录与演示设置">
    <span class="avatar">${icon('cat',35)}</span><b>林小满</b>${line('down',16)}</button>`;
  main.innerHTML = (state.offset?`<div class="notice">模拟日期 ${formatDay(stat.day)}<button data-act="reset">重置进度</button></div>`:'')
    + (transient?'<div class="notice">浏览器存储不可用，本次进度仅在页面打开时保留。</div>':'')
    + ({home, tasks:taskPage, badges:badgePage, guide:guidePage})[page]();
}

function openModal(name, body, cls='') {
  if (!dialog.open) lastFocus = document.activeElement;
  dialog.className = cls;
  dialog.innerHTML = `<button aria-label="关闭" data-act="close" class="close">${line('close',22)}</button>
    <h2 id="dialog-title">${name}</h2><p id="dialog-error" role="alert"></p>${body}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('.close').focus({preventScroll:true});
}
function details(event) {
  return `<article class="record"><div><strong>${escapeHTML(event.name)}</strong><span>${formatDay(event.day)}</span>${xp(event.xp)}</div>
    ${event.detail?`<p>${escapeHTML(event.detail)}</p>`:''}
    ${event.level?`<p>升至 Lv.${event.level}</p>`:''}
    ${event.badges.length?`<p>获得徽章 · ${event.badges.map(id=>badgeById(id).name).join('、')}</p>`:''}</article>`;
}
function profile() {
  const todayXP = state.events.filter(e=>e.day===stat.day).reduce((a,e)=>a+e.xp,0);
  openModal('林小满的成长记录',`
    <div class="profile-box">${levelBar()}
    <p>累计 ${stat.experience} EXP　今日 +${todayXP} EXP　已获 ${stat.earned.length} 枚徽章</p></div>
    <div class="controls"><h3>演示设置 <small>${formatDay(stat.day)} · ${api?'本地服务':'浏览器存档'}</small></h3>
    <div class="actions"><button class="btn neutral" data-act="next">${line('next',16)}模拟下一天</button>
      <button class="btn neutral" data-act="reset">${line('reset',16)}重置进度</button></div></div>
    <div class="records">${state.events.slice().reverse().map(details).join('')}</div>`);
}
function openBadge(id) {
  const b = badgeById(id), event = state.events.find(e=>e.badges.includes(id));
  openModal('徽章详情',`<div class="badge-detail ${event?'':'locked'}">${medal(b,120)}
    <h3>${b.name}</h3><p>${b.rule}</p><b>${event?`${formatDay(event.day)} 已获得`:'尚未解锁'}</b></div>
    <button class="btn wide primary" data-act="close">知道了</button>`,'center');
}
function select(label,name,options) {
  return `<label>${label}<select required name="${name}"><option value="">请选择</option>${options.map(t=>`<option>${t}</option>`).join('')}</select></label>`;
}
function notes(label,placeholder) {
  return `<label>${label}<textarea name="text" required maxlength="120" minlength="4" rows="3" placeholder="${placeholder}"></textarea></label>`;
}
function taskModal(id) {
  const task = taskById(id), q = stat.course;
  if (stat.done.includes(id)) {
    const event = state.events.filter(e=>e.id===id).at(-1);
    return openModal('完成记录',`${details(event)}<button class="btn primary wide" data-act="close">知道了</button>`);
  }
  const forms = {
    learn:`<div class="lesson"><h3>${q.title}</h3><p>${q.note}</p></div>
      <fieldset><legend>${q.question}</legend>${q.options.map((answer,i)=>`<label class="choice"><input type="radio" name="answer" required value="${i}">${answer}</label>`).join('')}</fieldset>`,
    thanks:select('感谢哪位同事？','who',colleagues)+notes('写一张感谢卡','例如，谢谢你帮我梳理了新员工培训流程。'),
    ai:select('提名同事','who',colleagues)+select('AI 应用场景','project',projects)+notes('提名理由','写下同事的做法和实际效果。'),
    review:`<div class="lesson"><h3>本周目标 · 新人培训</h3><p>计划更新 3 节微课，已完成 2 节。最后一节待同事审核。</p></div>`+notes('下周可以怎样改进？','记录一条可执行的计划。')
  };
  openModal(`${icon(task.art,31)}${task.name}`,`<form data-id="${id}">${forms[id]}
    ${id==='thanks'||id==='ai'?'<p class="local-note">演示内容仅在本地保存，不会发送给同事。</p>':''}
    <p id="form-error" role="alert"></p>
    <button type="submit" class="btn primary wide">${({learn:'提交答案',thanks:'送出感谢卡',ai:'确认提名',review:'完成回顾'})[id]}　+${task.xp} EXP</button></form>`);
}

function chime() {
  if (!sound) return;
  try {
    audio ||= new AudioContext();
    if (audio.state==='suspended') audio.resume();
    [523,659,784,1047].forEach((hz,i)=>{
      const o = audio.createOscillator(), v = audio.createGain();
      const t = audio.currentTime+i*.085;
      o.type='triangle';
      o.frequency.value = hz;
      v.gain.setValueAtTime(.055,t);
      v.gain.exponentialRampToValueAtTime(.0001,t+.22);
      o.connect(v).connect(audio.destination);
      o.start(t);
      o.stop(t+.23);
    });
  } catch { /* 部分浏览器会禁用音效 */ }
}
function reward(event) {
  chime();
  const isLevel = Boolean(event.level);
  const headline = isLevel?'恭喜升级！':event.id==='sign'?(event.xp===90?'宝箱已开启！':'签到成功！'):'任务完成！';
  const prize = event.badges.map(id=>{
    const b = badgeById(id);
    return `<div>${medal(b,76)}<strong>${b.name}</strong></div>`;
  }).join('');
  openModal(headline,`<div class="prize">
    ${isLevel?`<h3>Lv.${stat.lv}　${stat.title}</h3>`:''}
    <p>${event.id==='learn'?'回答正确':event.name}</p>${xp(event.xp)}
    ${prize?`<p>解锁新徽章</p><div class="new-badges">${prize}</div>`:''}
    ${levelBar()}</div>
    <button class="btn yellow wide" data-act="close">继续探索</button>`, 'reward center');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i=0;i<24;i++) {
      const piece=document.createElement('i');
      piece.className='confetti';
      piece.style.left=(i*29%100)+'%';
      piece.style.background=['#fabc31','#36cc8a','#ff8697','#60b0ff'][i%4];
      piece.style.animationDelay=`${i%6*.06}s`;
      dialog.append(piece);
    }
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-act]');
  if (!button || busy) return;
  const {act,id} = button.dataset;
  switch (act) {
    case 'close': dialog.close(); break;
    case 'task': taskModal(id); break;
    case 'badge': openBadge(id); break;
    case 'sign': case 'next': commit(act); break;
    case 'filter': filter=id; render(); break;
    case 'profile': profile(); break;
    case 'reset':
      openModal('重置演示进度？',`<p>将清除本次演示记录，回到 Lv.3 和连续签到 3 天的初始状态。</p>
        <div class="actions"><button class="btn neutral" data-act="close">取消</button><button class="btn primary" data-act="confirm-reset">确认重置</button></div>`);
      break;
    case 'confirm-reset': commit('reset'); break;
    case 'inbox':
      openModal('消息中心',`<div class="records">${state.events.slice(-5).reverse().map(details).join('')}</div>`);
      commit('read'); break;
    case 'sound':
      sound=!sound;
      button.innerHTML=line(sound?'sound':'mute',19);
      button.title=`${sound?'关闭':'开启'}音效`;
      button.setAttribute('aria-label',button.title);
      if (sound) chime();
      break;
    case 'tip': {
      clearTimeout(tipTimer);
      const tip = $('#tip');
      tip.textContent = !stat.done.includes('learn')?'答对微课小测就有 50 EXP 喵！':!stat.signed?'记得领取签到奖励喵！':stat.done.length===tasks.length?'今天的任务都完成啦！':'去任务大厅看看吧！';
      tip.hidden=false;
      tipTimer=setTimeout(()=>tip.hidden=true,3400);
      break;
    }
  }
});
dialog.addEventListener('submit', event => {
  event.preventDefault();
  const form=event.target;
  const payload=Object.fromEntries(new FormData(form));
  if ('answer' in payload) payload.answer=Number(payload.answer);
  commit(form.dataset.id,payload);
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
});
dialog.addEventListener('close',()=> {
  if (lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
});
window.addEventListener('hashchange',()=>{
  dialog.close();
  filter='全部';
  render();
  window.scrollTo(0,0);
});
window.addEventListener('storage',e=>{
  if (!api && e.key===key && e.newValue) {
    state=readLocal();
    dialog.close();
    render();
  }
});
async function boot() {
  state=api?await request():readLocal();
  if (!api) saveLocal(state);
  render();
  setInterval(()=>{
    if (Game.today()+state.offset!==stat.day && !busy) {
      dialog.close();
      render();
      toast('新的一天开始了，任务已刷新。');
    }
  },15000);
}
boot().catch(()=>main.innerHTML='<p class="notice">暂时无法读取存档，请检查本地服务并刷新页面。</p>');
