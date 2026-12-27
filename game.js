const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let state={energy:80,mood:70,hunger:65,coins:240,xp:38,level:7,streak:5,viewers:1200,trend:42,trendIndex:0,trendClaimed:false,day:1,goals:{breakfast:true,work:false,social:false}};
const names=['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'];
const trends=[
  {title:'14-секундный вайб',text:'Сними импровизированный танец'},
  {title:'Переход за один хлопок',text:'Придумай яркий переход в кадре'},
  {title:'Доброе утро, район!',text:'Поделись хорошим настроением'},
  {title:'Мини-история дня',text:'Расскажи одну позитивную историю'}
];
function save(){try{localStorage.setItem('vibe14-save',JSON.stringify(state))}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem('vibe14-save'));if(s&&typeof s.energy==='number')state={...state,...s}}catch(e){}}
load();
function clamp(n,min=0,max=100){return Math.max(min,Math.min(max,n))}
function update(){
  [['energy',state.energy],['mood',state.mood],['hunger',state.hunger]].forEach(([k,v])=>{$('#'+k+'Bar').style.width=v+'%';$('#'+k+'Num').textContent=v});
  $('#coins').textContent=state.coins;$('#xpBar').style.width=clamp(state.xp)+'%';$('#levelNum').textContent=state.level;$('#streakNum').textContent=state.streak;$('#viewerCount').textContent=formatViewers(state.viewers);
  const hour=8+(Object.values(state.goals).filter(Boolean).length*2);$('#dateLabel').textContent=names[(state.day-1)%7]+' · '+String(hour).padStart(2,'0')+':00';
  const done=Object.values(state.goals).filter(Boolean).length;$('#progressLabel').textContent=done+' / 3';
  const currentTrend=trends[state.trendIndex%trends.length];$('#trendTitle').textContent=currentTrend.title;$('#trendText').textContent=state.trendClaimed?'Готово! Новый челлендж скоро':' '+currentTrend.text;$('#trendBtn').setAttribute('aria-label',state.trendClaimed?'Челлендж выполнен':currentTrend.title);$('#trendBtn').classList.toggle('claimed',state.trendClaimed);$('#trendBtn .trend-reward b').textContent=state.trendClaimed?'ГОТОВО':'+250';
  $$('.goal').forEach(b=>{const k=b.dataset.goal;if(state.goals[k]){b.classList.add('done');b.querySelector('.check').textContent='✓'}else{b.classList.remove('done');b.querySelector('.check').textContent='○'}});save();
}
function formatViewers(n){return n>=1000?(n/1000).toFixed(n%1000===0?0:1)+'K':n}
function formatTrendTime(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function addXp(amount){state.xp+=amount;while(state.xp>=100){state.xp-=100;state.level++;toast('Новый уровень! LVL '+state.level)}}
function toast(text){const t=$('#toast');t.textContent=text;t.classList.add('show');clearTimeout(t.timer);t.timer=setTimeout(()=>t.classList.remove('show'),1400)}
function likes(){const b=$('#likeBurst');b.classList.remove('show');void b.offsetWidth;b.classList.add('show');state.viewers+=Math.floor(120+Math.random()*380);$('#viewerCount').textContent=formatViewers(state.viewers)}
function completeGoal(k,reward){if(!state.goals[k]){state.goals[k]=true;state.coins+=reward;addXp(12);state.streak++;likes()} }
const info={eat:['🥑','Заряд на весь день','Лёгкий ланч и короткая разминка.', '+10 монет',()=>{state.hunger=clamp(state.hunger+18);state.mood=clamp(state.mood+5);state.coins+=10;completeGoal('breakfast',0);toast('Крутое начало! Аппетит +18')}],create:['📹','Запиши вирусный ролик','14 секунд света, ритма и твоего вайба.','+250 просмотров',()=>{state.energy=clamp(state.energy-8);state.mood=clamp(state.mood+7);completeGoal('work',20);likes();state.coins+=25;toast('Ролик набирает популярность!')}],rest:['☾','Тихий перерыв','Закрой глаза, сделай паузу и дыши.','+15 монет',()=>{state.energy=clamp(state.energy+22);state.hunger=clamp(state.hunger-5);state.coins+=15;likes();toast('Энергия восстановлена!')}],social:['💬','Разговор с NPC','Узнай новую идею у жителей района.','+15 монет',()=>{state.mood=clamp(state.mood+16);completeGoal('social',15);changeNpcChat();toast('Новая идея разблокирована!')}]};
function changeNpcChat(){const chats=['Этот переход огонь!','Давай следующий челлендж!','Твой вайб уникальный 🔥','Собираем все лайки!'];$('#npcA .npc-chat').textContent=chats[Math.floor(Math.random()*chats.length)];$('#npcB .npc-chat').textContent='LIVE на '+formatViewers(state.viewers)+'!'}
$$('[data-action]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.action,d=info[k];$('#modalIcon').textContent=d[0];$('#modalTitle').textContent=d[1];$('#modalText').textContent=d[2];$('#reward').textContent=d[3];$('#modalAction').dataset.action=k;$('#modalAction').textContent=k==='create'?'Сделать запись':'Продолжить';$('#modal').classList.add('show')}));
$('#closeModal').onclick=()=>$('#modal').classList.remove('show');
$('#modal').onclick=e=>{if(e.target.id==='modal')e.target.classList.remove('show')};
$('#modalAction').onclick=()=>{const k=$('#modalAction').dataset.action;if(k==='trend'){if(state.trendClaimed){toast('Уже выполнено — скоро новый тренд!')}else{state.trendClaimed=true;state.coins+=250;state.viewers+=3500;state.energy=clamp(state.energy-8);state.mood=clamp(state.mood+10);addXp(25);completeGoal('work',20);likes();toast('Челлендж выполнен: +250 монет!')} }else info[k][4]();$('#modal').classList.remove('show');update()};
$$('.goal').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.goal;if(k==='breakfast')$('[data-action="eat"]').click();if(k==='work')$('[data-action="create"]').click();if(k==='social')$('[data-action="social"]').click()}));
$('#trendBtn').onclick=()=>{if(state.trendClaimed){toast('Новый тренд скоро появится!');return}const t=trends[state.trendIndex%trends.length];$('#modalIcon').textContent='⚡';$('#modalTitle').textContent=t.title;$('#modalText').textContent=t.text+' — выполни челлендж и собери награду.';$('#reward').textContent='+250 монет · +3.5K просмотров';$('#modalAction').dataset.action='trend';$('#modalAction').textContent='Принять челлендж';$('#modal').classList.add('show')};
$('#trendTime').textContent=formatTrendTime(state.trend);setInterval(()=>{state.trend=Math.max(0,state.trend-1);$('#trendTime').textContent=formatTrendTime(state.trend);if(state.trend===0){state.trend=60;state.trendIndex=(state.trendIndex+1)%trends.length;state.trendClaimed=false;update()}},1000);
setInterval(()=>{state.energy=clamp(state.energy-1);state.hunger=clamp(state.hunger-1);if(state.hunger<20)state.mood=clamp(state.mood-1);update()},300000);
setInterval(()=>{if(Math.random()<.45)changeNpcChat()},5000);
$('#soundBtn').onclick=e=>{e.currentTarget.textContent=e.currentTarget.textContent==='♫'?'×':'♫';toast(e.currentTarget.textContent==='×'?'Звук выключен':'Звук включён')};
$('#profileBtn').onclick=()=>toast('Профиль: VIBE7 · '+state.streak+' дней подряд');
$('#streakBtn').onclick=()=>toast(state.streak+' дней без перерыва!');
$('#shopBtn').onclick=()=>toast('Магазин обновится с новым трендом');
setTimeout(update,50);
