// Cook mode: one step at a time in big text, with a timer for every time a step mentions.
(()=>{
const NUM={a:1,an:1,one:1,another:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,fifteen:15,twenty:20,thirty:30,half:.5},PART={'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3};
const AMOUNT='(?:\\d+(?:\\.\\d+)?\\s?[½¼¾⅓⅔]?|[½¼¾⅓⅔]|half|another|an?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty)';
const TIME=new RegExp(`(?<![\\w.\\d/])(${AMOUNT})(?:\\s*(?:to|or|–|-)\\s*${AMOUNT})?(?:\\s*(?:more|additional|full))?(?:\\s+an)?[\\s-]*(hours?|hrs?|minutes?|mins?|seconds?|secs?)\\b(?:\\s*(?:and\\s+)?(\\d+)\\s*(?:minutes?|mins?)\\b)?(?!\\s*per\\b)`,'gi');
const number=t=>{t=t.toLowerCase().trim();if(NUM[t])return NUM[t];const m=t.match(/^([\d.]*)\s?(.?)$/);return m?(+m[1]||0)+(PART[m[2]]||0):0};
// Seconds for each time in a step. A range such as "10 to 15 minutes" uses the shorter time, so you check early.
function times(step){const out=[];
 for(const m of step.matchAll(TIME)){if(/\b(every|each|within|last)\s*$/i.test(step.slice(0,m.index)))continue;
  const u=m[2][0].toLowerCase(),s=Math.round(number(m[1])*(u==='h'?3600:u==='m'?60:1)+(m[3]&&u==='h'?m[3]*60:0));
  if(s>=10&&s<=86400&&!out.includes(s))out.push(s)}
 return out.slice(0,4)}
const words=s=>[[Math.floor(s/3600),'hour'],[Math.floor(s%3600/60),'minute'],[s%60,'second']].filter(x=>x[0]).map(([n,w])=>`${n} ${w}${n>1?'s':''}`).join(' ');
const clock=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60),p=n=>String(n).padStart(2,'0');return (h?h+':'+p(m):m)+':'+p(s%60)};

let dish=null,at=0,timers=[],ticking=null,sound=null,awake=null;
const box=$('cook-mode'),left=t=>Math.max(0,Math.ceil((t.end-Date.now())/1000));
function drawStep(focus){
 const n=dish.steps.length,s=dish.steps[at],note=dish.saved?'':heat(dish);
 $('cook-name').textContent=dish.name;$('cook-count').textContent=`Step ${at+1} of ${n}`;$('cook-bar').style.width=(at+1)/n*100+'%';
 $('cook-step').textContent=s;$('cook-step').classList.toggle('long',s.length>220);
 $('cook-start').innerHTML=times(s).map(t=>`<button type="button" data-time="${t}">Start ${words(t).replace(/s\b/g,'')} timer</button>`).join('');
 $('cook-heat').innerHTML=note;$('cook-prev').disabled=!at;$('cook-next').textContent=at===n-1?'I cooked this':'Next step';
 if(focus){$('cook-step').focus({preventScroll:true});$('cook-body').scrollTop=0}}
function drawTimers(){
 $('cook-timers').innerHTML=timers.map(t=>`<li class="${t.done?'rang':''}"><b>${t.done?'Time\'s up':clock(left(t))}</b><span>${esc(t.dish)}, step ${t.step}</span><button type="button" data-stop="${t.id}">${t.done?'OK':'Stop'}</button></li>`).join('')}
// Three short beeps, made by the browser so there is no sound file to load
function beep(){try{for(let i=0;i<3;i++){const o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime+i*.35;o.frequency.value=880;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g).connect(sound.destination);o.start(t);o.stop(t+.3)}}catch{}try{navigator.vibrate?.([300,150,300,150,300])}catch{}}
function tick(){
 for(const t of timers)if(!t.done&&!left(t)){t.done=true;beep();$('cook-say').textContent=`Time's up: ${t.dish}, step ${t.step}.`;if(!box.open)say(`Time's up: ${t.dish}, step ${t.step}.`)}
 if(!box.open)timers=timers.filter(t=>!t.done);
 drawTimers();if(!timers.some(t=>!t.done)){clearInterval(ticking);ticking=null}}
function startTimer(s){
 try{sound??=new (window.AudioContext||window.webkitAudioContext)();sound.resume()}catch{}
 timers.push({id:newId(),end:Date.now()+s*1000,dish:dish.name,step:at+1});ticking??=setInterval(tick,500);drawTimers();$('cook-say').textContent=`${words(s).replace(/s\b/g,'')} timer started.`}
// Keeps the screen on where the browser allows it
async function stayAwake(){try{const w=await navigator.wakeLock?.request('screen');if(box.open)awake=w;else w?.release()}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&box.open)stayAwake()});
function go(by){
 if(by>0&&at===dish.steps.length-1){const r=dish;box.close();cookedIt(r);return}
 at=Math.min(dish.steps.length-1,Math.max(0,at+by));drawStep(true)}
window.openCook=r=>{
 if(dish?.id!==r.id)at=0;dish=r;if(at>=r.steps.length)at=0;
 $('cook-items').innerHTML=(r.saved?r.ingredients:r.ingredients.map(([k,much])=>r.auto?much:`${FOODS[k][0]}: ${much}`)).map(x=>`<li>${esc(x)}</li>`).join('');$('cook-list').open=false;$('cook-say').textContent='';
 drawStep();drawTimers();box.showModal();$('cook-step').focus();$('cook-body').scrollTop=0;stayAwake()};
$('cook-next').addEventListener('click',()=>go(1));$('cook-prev').addEventListener('click',()=>go(-1));
$('cook-close').addEventListener('click',()=>box.close());
$('cook-start').addEventListener('click',e=>{const b=e.target.closest('[data-time]');if(b)startTimer(+b.dataset.time)});
$('cook-timers').addEventListener('click',e=>{const b=e.target.closest('[data-stop]');if(b){timers=timers.filter(t=>t.id!==b.dataset.stop);drawTimers();$('cook-step').focus()}});
box.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&at<dish.steps.length-1)go(1);if(e.key==='ArrowLeft')go(-1)});
box.addEventListener('close',()=>{awake?.release().catch(()=>{});awake=null;timers=timers.filter(t=>!t.done);if(timers.length)say(`${timers.length} timer${timers.length>1?'s':''} still running.`);$('recipe').querySelector('[data-cook]')?.focus()});
window.cookTimes=times})();
