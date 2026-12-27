const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let state={energy:80,mood:70,hunger:65,coins:240,xp:35,day:1,goals:{breakfast:true,work:false,social:false}};
const names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function save(){try{localStorage.setItem('life14-save',JSON.stringify(state))}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem('life14-save'));if(s&&typeof s.energy==='number')state=s}catch(e){}}
load();
function clamp(n){return Math.max(0,Math.min(100,n))}
function update(){
  [['energy',state.energy],['mood',state.mood],['hunger',state.hunger]].forEach(([k,v])=>{$('#'+k+'Bar').style.width=v+'%';$('#'+k+'Num').textContent=v});
  $('#coins').textContent=state.coins;$('#xpBar').style.width=state.xp+'%';
  $('#dayType').textContent=names[(state.day-1)%7]; $('#dateLabel').textContent=names[(state.day-1)%7].slice(0,3).toUpper?' '+'' : '';
  const hour=8+(Object.values(state.goals).filter(Boolean).length*2); $('#dateLabel').textContent=names[(state.day-1)%7].slice(0,3).toUpperCase()+' · '+String(hour).padStart(2,'0')+':00';
  let done=Object.values(state.goals).filter(Boolean).length;
  $$('.goal').forEach(b=>{const k=b.dataset.goal;if(state.goals[k]){b.classList.add('done');b.querySelector('.check').textContent='✓'}else{b.classList.remove('done');b.querySelector('.check').textContent='○'}});
  $('#progressLabel').textContent=done+' / 3';save();
}
function toast(text){const t=$('#toast');t.textContent=text;t.classList.add('show');clearTimeout(t.timer);t.timer=setTimeout(()=>t.classList.remove('show'),1400)}
function burst(){const c=$('#character');c.classList.remove('coin-pop');void c.offsetWidth;c.classList.add('coin-pop')}
function completeGoal(k,reward){if(!state.goals[k]){state.goals[k]=true;state.coins+=reward;state.xp=clamp(state.xp+12);burst()} }
const info={eat:['🍳','Breakfast club','A warm meal brings the morning back.','+10 coins',()=>{state.hunger=clamp(state.hunger+18);state.mood=clamp(state.mood+5);state.coins+=10;completeGoal('breakfast',0);toast('Delicious! Hunger +18')}],work:['💻','Focus session','Small steps become big projects.','+20 coins',()=>{state.energy=clamp(state.energy-8);state.mood=clamp(state.mood+3);completeGoal('work',20);toast('Work complete! +20 coins')}],rest:['☾','Quiet recharge','Close the day, breathe, and recharge.','+15 coins',()=>{state.energy=clamp(state.energy+22);state.hunger=clamp(state.hunger-5);state.coins+=15;toast('Restored! Energy +22')}],social:['💬','Check in','Send a message to someone you care about.','+15 coins',()=>{state.mood=clamp(state.mood+16);completeGoal('social',15);toast('Friend replied! Mood +16')}]};
$$('[data-action]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.action;const d=info[k];$('#modalIcon').textContent=d[0];$('#modalTitle').textContent=d[1];$('#modalText').textContent=d[2];$('#reward').textContent=d[3];$('#modalAction').dataset.action=k;$('#modal').classList.add('show')}));
$('#closeModal').onclick=()=>$('#modal').classList.remove('show');
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')e.target.classList.remove('show')});
$('#modalAction').onclick=()=>{const k=$('#modalAction').dataset.action;info[k][4]();$('#modal').classList.remove('show');update();};
$$('.goal').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.goal;if(k==='breakfast')$('[data-action="eat"]').click();if(k==='work')$('[data-action="work"]').click();if(k==='social')$('[data-action="social"]').click()}));
$('#soundBtn').onclick=e=>{e.currentTarget.textContent=e.currentTarget.textContent==='♪'?'×':'♪'};
setInterval(()=>{state.energy=clamp(state.energy-1);state.hunger=clamp(state.hunger-1);if(state.hunger<20)state.mood=clamp(state.mood-1);update()},30000);
setTimeout(update,50);
