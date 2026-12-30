// Goals tab: count calories, protein and more against targets you set yourself.
// Everything is saved only in this browser. The height and weight you type are never saved at all.
const KINDS={min:'At least',about:'About',max:'At most'};
// id: [name, unit, starting target, kind, smallest and largest target allowed]. Same order as the numbers in nutrition.js.
const NUTRIENTS={k:['Calories','',2000,'about',1200,6000],p:['Protein','g',75,'min',20,400],c:['Carbs','g',250,'about',50,900],f:['Fat','g',65,'about',20,300],b:['Fibre','g',28,'min',5,80],n:['Sodium','mg',2300,'max',500,6000],i:['Iron','mg',18,'min',5,45],a:['Calcium','mg',1300,'min',300,2500],s:['Saturated fat','g',20,'max',5,100]};
const ORDER=Object.keys(NUTRIENTS);
const newGoals=()=>({on:['k','p','c','f'],aim:Object.fromEntries(ORDER.map(k=>[k,NUTRIENTS[k][2]])),kind:Object.fromEntries(ORDER.map(k=>[k,NUTRIENTS[k][3]])),set:false});
// One entry = {id, day, name, much: '2 × 1 cup', v: [calories, protein...], plan: id of the planned meal it came from}
let goals=newGoals(),eaten=[],myFoods=[],goalDay=dayAt(0),adding=null;
try{const g=JSON.parse(localStorage.getItem('goals')||'null');if(g)goals={...goals,...g,aim:{...goals.aim,...g.aim},kind:{...goals.kind,...g.kind}};
 eaten=JSON.parse(localStorage.getItem('eaten')||'[]').filter(e=>daysApart(e.day,dayAt(0))<=60);myFoods=JSON.parse(localStorage.getItem('my-foods')||'[]')}catch{}
const saveEaten=()=>store('eaten',eaten),saveGoals=()=>store('goals',goals);
const tracked=()=>ORDER.filter(k=>goals.on.includes(k));
const amount=(k,x)=>{const n=k==='i'&&x<10?Math.round(x*10)/10:Math.round(x);return n.toLocaleString('en-CA')+(NUTRIENTS[k][1]?' '+NUTRIENTS[k][1]:'')};
const eatenOn=day=>eaten.filter(e=>e.day===day);
// Adds up a day. "gap" means some food has no number for this nutrient, so the real total is higher.
const total=(day,k)=>{const i=ORDER.indexOf(k),list=eatenOn(day);return {sum:list.reduce((t,e)=>t+(e.v[i]??0),0),gap:list.some(e=>e.v[i]==null)}};
const scale=(v,by)=>v.map(x=>x==null?null:Math.round(x*by*100)/100);
const facts=r=>RECIPE_FACTS[r.id];
const brief=(v,keys=tracked())=>keys.map(k=>{const x=v[ORDER.indexOf(k)];return x==null?'':k==='k'?amount(k,x)+' calories':amount(k,x)+' '+NUTRIENTS[k][0].toLowerCase()}).filter(Boolean).join(', ');

function status(k){
 const {sum,gap}=total(goalDay,k),aim=goals.aim[k],left=aim-sum,kind=goals.kind[k];
 const near=kind==='about'&&Math.abs(left)<=aim*.05;
 const word=near||kind==='min'&&left<=0?'Goal reached':left>=0?amount(k,left)+(kind==='max'?' until your limit':' to go'):amount(k,-left)+(kind==='max'?' past your limit':' past your goal');
 return {sum,gap,aim,word,done:near||kind==='min'&&left<=0,part:Math.min(100,sum/aim*100)}}

// The big circle for the first thing you track
const ring=part=>`<svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50"/>${part>0?`<circle class="on" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${Math.max(1,part)} 100" transform="rotate(-90 60 60)"/>`:''}<text x="60" y="70" text-anchor="middle">${Math.round(part)}%</text></svg>`;
function drawGoals(){
 const keys=tracked(),days=[...Array(7)].map((_,i)=>dayAt(i-6)),list=eatenOn(goalDay),first=keys[0];
 $('goal-days').innerHTML=days.map(d=>{const s=first?total(d,first).sum:0;return `<button type="button" data-goal-day="${d}" aria-pressed="${d===goalDay}"><b>${d===dayAt(0)?'Today':asDate(d).toLocaleDateString('en-CA',{weekday:'short'})}</b><span>${eatenOn(d).length&&first?amount(first,s):'None'}</span></button>`}).join('');
 $('goal-now').innerHTML=(goals.set?'':'<p class="sub">These are general starting numbers. <a href="#targets">Set your own</a></p>')+keys.map((k,i)=>{const s=status(k);
  return `<div class="goal${i?'':' lead'}">${i?'':'<div>'}<div class="bar"><h3>${NUTRIENTS[k][0]}</h3><span class="${s.done?'best':'sub'}">${s.word}</span></div><p><strong>${s.gap?'<small>At least</small>':''}${amount(k,s.sum)}</strong> of ${KINDS[goals.kind[k]].toLowerCase()} ${amount(k,s.aim)}</p>${i?`<span class="track${s.done?' win':''}" aria-hidden="true"><i style="width:${s.part}%"></i></span>`:`</div>${ring(s.part)}`}</div>`}).join('')||'<p>Pick something to track in <a href="#targets">My goals</a>.</p>';
 // Meals from the plan for this day that have not been logged yet
 const due=plan.filter(e=>e.day===goalDay&&!eaten.some(x=>x.plan===e.id));
 $('goal-plan').innerHTML=due.length?`<h2>In your meal prep</h2><ul class="log">${due.map(e=>{const r=recipeById(e.r),f=facts(r);return `<li><div><strong>${esc(r.name)}</strong><div class="sub">${MEALS[e.meal]}${e.of?', leftovers':''}. ${f?'About '+brief(f):'No estimate for this one'}</div></div><button type="button" data-eat="${e.id}">${f?'I ate this':'Add numbers'}</button></li>`}).join('')}</ul>`:'';
 $('goal-log').innerHTML=`<h2>${goalDay===dayAt(0)?'Eaten today':'Eaten on '+asDate(goalDay).toLocaleDateString('en-CA',{weekday:'long',month:'short',day:'numeric'})}</h2>${list.length?`<ul class="log">${list.map(e=>`<li><div><strong>${esc(e.name)}</strong><div class="sub">${esc(e.much)}${brief(e.v)?(e.rough?', about ':', ')+brief(e.v):''}</div></div><button type="button" data-uneat="${e.id}" aria-label="Remove ${esc(e.name)}">Remove</button></li>`).join('')}</ul>`:'<p class="sub">Nothing yet. Search for a food or recipe above.</p>'}`;
 drawFound();drawIdeas()}

// ---------- Finding something to log ----------
function drawFound(){
 const q=$('food-q').value.trim().toLowerCase(),words=q.split(/\s+/),hit=n=>words.every(w=>n.toLowerCase().includes(w));
 if(!q){$('food-found').innerHTML='';return}
 const early=(a,b)=>b.name.toLowerCase().startsWith(words[0])-a.name.toLowerCase().startsWith(words[0]);
 const list=[...myFoods.map((f,i)=>({what:'my:'+i,name:f.name,note:'Your food. '+(f.group?'About '+brief(roundish(scale(f.v,1)))+` for ${f.size}`:brief(f.v))})),
  ...FOOD_FACTS.map(([id,name,v,p])=>({what:'food:'+id,name,note:p.length?`${p[0][0]}: ${brief(scale(v,p[0][1]/100))}`:`100 g: ${brief(v)}`})).sort(early),
  ...RECIPES.filter(r=>facts(r)).map(r=>({what:'recipe:'+r.id,name:r.name,note:`Recipe, 1 portion${GUESSED[r.id]?` (we guessed it makes ${GUESSED[r.id]})`:''}: about `+brief(facts(r))})).sort(early)].filter(x=>hit(x.name)).slice(0,12);
 $('food-found').innerHTML=list.map(x=>`<li><button type="button" data-add-food="${esc(x.what)}"><b>${esc(x.name)}</b><span class="sub">${esc(x.note)}</span></button></li>`).join('')+`<li><button type="button" data-add-food="new:"><b>${list.length?'Something else':'We don\'t have that one'}</b><span class="sub">Pick a food group for an estimate, or type the numbers from the label</span></button></li>`}
$('food-q').addEventListener('input',drawFound);

// ---------- Food the app doesn't know: an estimate from its food group ----------
const foodGroup=id=>FOOD_GROUPS.find(g=>g[0]===id);
// "mars bar" suggests chocolate. The last word usually says what it is ("chicken noodle soup" is a soup), then the longest hint wins.
function guessGroup(name){let end=0,size=0,found='';const n=name.toLowerCase();
 for(const g of FOOD_GROUPS)for(const h of g[2].split(',')){const m=n.match(new RegExp(`(^|[^a-z])(${h})(?![a-z])`));if(!m)continue;const stop=m.index+m[0].length,len=m[2].length;if(stop>end||stop===end&&len>size){end=stop;size=len;found=g[0]}}
 return found}
const groupSizes=g=>[...g[4].map(([l,w])=>[/mL/.test(l)?l:`${l} (${w} g)`,scale(g[3],w/100)]),[g[0]==='pop'?'mL':'grams',g[3].map(x=>x/100)]];
const roundish=v=>v.map((x,i)=>x==null?null:i?Math.round(x*10)/10:x<10?Math.round(x):Math.round(x/10)*10); // an estimate shouldn't look exact
const byWeight=l=>l==='grams'||l==='mL';
const sizeOptions=per=>per.map(([l],i)=>`<option value="${i}">${esc(l)}</option>`).join('');
// Switches between "Estimate it" and "I have the label"
function ownWay(way){adding.way=way;const est=way==='group';
 $('way-group').setAttribute('aria-pressed',est);$('way-label').setAttribute('aria-pressed',!est);$('by-group').hidden=!est;$('by-label').hidden=est;$('size-box').hidden=!est||!adding.group;pickGroup(adding.group)}
function pickGroup(id){const g=foodGroup(id),old=adding.group;adding.group=g?id:'';adding.per=g?groupSizes(g):[];$('own-group').value=adding.group;
 $('size-box').hidden=adding.way!=='group'||!g;if(old!==adding.group||!$('food-size').options.length){$('food-size').innerHTML=sizeOptions(adding.per);$('food-n').value=1}sumFood()}

// ---------- The box where you say how much ----------
// adding = {name, per: portions as [label, values], plan, own: true for food the app doesn't know, way: 'group' or 'label', group}
const ownBox=k=>`<label for="own-${k}">${NUTRIENTS[k][0]}${NUTRIENTS[k][1]?` (${NUTRIENTS[k][1]})`:''}<input id="own-${k}" type="number" inputmode="decimal" min="0" max="9999" step="any"></label>`;
function openFood(a){adding=a;choseGroup=false;$('food-title').textContent=a.own?'Add something else':a.name;
 $('food-body').innerHTML=(a.own?`<label for="own-name">What is it?<input id="own-name" maxlength="60" autocomplete="off" value="${esc(a.name||'')}"></label><div class="ctl ways"><button type="button" id="way-group">Estimate it</button><button type="button" id="way-label">I have the label</button></div>
 <label for="own-group" id="by-group">Food group<select id="own-group"><option value="">Choose the closest one</option>${FOOD_GROUPS.map(g=>`<option value="${g[0]}">${esc(g[1])}</option>`).join('')}</select></label>
 <div id="by-label"><p class="sub">Copy these from the label, for one portion. Leave blank what you don't know.</p><div class="own">${[...MAIN].map(ownBox).join('')}</div><details><summary>More</summary><div class="own">${extra.map(ownBox).join('')}</div></details></div>`:'')
 +`<div class="howmuch"><label for="food-n">How many<input id="food-n" type="number" inputmode="decimal" min="0.1" max="5000" step="any" value="1"></label><label for="food-size" id="size-box">Size<select id="food-size">${a.own?'':sizeOptions(a.per)}</select></label></div>
 <p id="food-sum" aria-live="polite"></p><p id="food-bad" class="best" role="alert"></p>${a.rough?'<p class="note">A rough estimate from the ingredient list. Salt, spices and what you change are not counted.</p>':''}
 <div class="ctl"><button type="button" class="main" id="food-add">Add to ${goalDay===dayAt(0)?'today':dayName(goalDay)}</button>${a.mine!=null?'<button type="button" id="food-forget">Delete from my foods</button>':''}</div>`;
 if(a.own){a.group=a.group||guessGroup(a.name||'');ownWay('group')}else sumFood();$('food-sheet').showModal()}
const ownNumbers=()=>ORDER.map(k=>{const t=$('own-'+k).value;return t===''?null:Math.min(9999,Math.max(0,+t))});
const chosen=()=>{const n=+$('food-n').value;if(!(n>0&&n<=5000))return null;if(adding.own&&adding.way==='group'){const size=adding.per[+$('food-size').value];return size?{n,label:size[0],v:roundish(scale(size[1],n)),rough:true}:{n,v:ORDER.map(()=>null)}}if(adding.own)return {n,label:'portion',v:scale(ownNumbers(),n)};const [label,v]=adding.per[+$('food-size').value],by=scale(v,n);return {n,label,v:adding.group?roundish(by):by}};
function sumFood(){const c=chosen();$('food-sum').textContent=c&&c.v.some(x=>x!=null)?`${adding.rough||c.rough?'About ':''}${brief(c.v)||'Nothing you track'}${c.rough?'. A rough estimate, since brands differ.':''}`:'';$('food-bad').textContent=''}
function openAny(what){const at=what.indexOf(':'),kind=what.slice(0,at),id=what.slice(at+1);
 if(kind==='food'){const [,name,v,p]=FOOD_FACTS.find(f=>f[0]===id);openFood({name,per:[...p.map(([l,g])=>[`${l} (${g} g)`,scale(v,g/100)]),['grams',v.map(x=>x==null?null:x/100)]]})}
 else if(kind==='recipe'){const r=recipeById(id);openFood({name:r.name,rough:true,per:[['portion',facts(r)]]})}
 else if(kind==='my'&&myFoods[id].group)openFood({name:myFoods[id].name,mine:+id,rough:true,group:myFoods[id].group,per:groupSizes(foodGroup(myFoods[id].group))});
 else if(kind==='my')openFood({name:myFoods[id].name,mine:+id,per:[['portion',myFoods[id].v]]});
 else openFood({own:true,name:$('food-q').value.trim()})}
function logFood(e){const entry={id:newId(),day:goalDay,...e};eaten.push(entry);saveEaten();draw();
 say(`${entry.name} added.`,()=>{eaten=eaten.filter(x=>x!==entry);saveEaten();draw();say('Removed.')})}
let choseGroup=false; // once someone picks a group themselves, typing the name no longer changes it
$('food-body').addEventListener('input',e=>{const t=e.target;
 if(t.id==='food-size')$('food-n').value=byWeight(adding.per[+t.value][0])?100:1;
 if(t.id==='own-group'){choseGroup=true;return pickGroup(t.value)}
 if(t.id==='own-name'&&adding.way==='group'&&!choseGroup)return pickGroup(guessGroup(t.value));
 sumFood()});
$('food-body').addEventListener('click',e=>{
 if(e.target.id==='way-group')return ownWay('group');
 if(e.target.id==='way-label')return ownWay('label');
 if(e.target.id==='food-forget'){const f=myFoods.splice(adding.mine,1)[0];store('my-foods',myFoods);$('food-sheet').close();draw();say('Food deleted.',()=>{myFoods.push(f);store('my-foods',myFoods);draw();say('Put back.')});return}
 if(e.target.id!=='food-add')return;
 const c=chosen(),name=adding.own?$('own-name').value.trim():adding.name;
 const bad=!name?'Give it a name.':!c?'Type how many you had, such as 1 or 0.5.':c.v.every(x=>x==null)?(adding.way==='group'?'Choose a food group.':'Fill in at least one number.'):'';
 if(bad){$('food-bad').textContent=bad;return}
 if(adding.own&&!adding.plan){myFoods=myFoods.filter(f=>f.name!==name);myFoods.push(c.rough?{name,group:adding.group,size:adding.per[0][0],v:adding.per[0][1]}:{name,v:ownNumbers()});store('my-foods',myFoods)}
 $('food-sheet').close();$('food-q').value='';
 logFood({name,much:byWeight(c.label)?`${c.n} ${c.label==='mL'?'mL':'g'}`:c.n===1?c.label.replace(/^portion$/,'1 portion'):c.label==='portion'?`${c.n} portions`:`${c.n} × ${c.label}`,v:c.v,...(c.rough||adding.rough?{rough:true}:{}),...(adding.plan?{plan:adding.plan}:{})})});
$('food-close').addEventListener('click',()=>$('food-sheet').close());
$('food-sheet').addEventListener('click',e=>{if(e.target===$('food-sheet'))$('food-sheet').close()});

// ---------- Recipes that fit what is left ----------
function drawIdeas(){
 const room=goals.on.includes('k')?goals.aim.k-total(goalDay,'k').sum:9999,short=goals.on.includes('p')?goals.aim.p-total(goalDay,'p').sum:0;
 const ok=goalDay===dayAt(0)?RECIPES.filter(r=>facts(r)&&!unfit(r)&&/[bld]/.test(r.meals)&&facts(r)[0]<=room+50):[];
 // Short on protein: most protein first. Otherwise use the same order as the Recipes tab.
 const list=short>10?ok.sort((a,b)=>Math.min(short,facts(b)[1])-(b.auto?15:0)-Math.min(short,facts(a)[1])+(a.auto?15:0)):rank(ok,'d');
 $('goal-ideas').innerHTML=list.length?`<h2>Recipes that fit what's left</h2><p class="sub">${short>10?`Picked for protein, since you have ${amount('p',short)} to go.`:'Picked from what fits your profile.'}</p><div class="cards">${list.slice(0,4).map(r=>`<a href="#recipe-${r.id}"><div><b>${esc(r.name)}</b><span>About ${brief(facts(r))}</span><span>${time(r.mins)}, ${gearText(r)}</span></div></a>`).join('')}</div>`:''}

// ---------- Changing the goals ----------
// Five things most people track. The rest wait under "More", which stays open if you use one of them.
const MAIN='kpcfb',extra=ORDER.filter(k=>!MAIN.includes(k));
function drawTargets(){const open=$('goal-more')?.open||extra.some(k=>goals.on.includes(k)),row=k=>{const [n,u]=NUTRIENTS[k],on=goals.on.includes(k);return `<div class="target"><label class="switch" for="on-${k}"><input type="checkbox" id="on-${k}" data-on="${k}"${on?' checked':''}>${n}</label>${on?`<select id="kind-${k}" data-kind="${k}" aria-label="${n}: at least, about or at most">${Object.entries(KINDS).map(([v,t])=>`<option value="${v}"${goals.kind[k]===v?' selected':''}>${t}</option>`).join('')}</select><span class="aim"><input id="aim-${k}" data-aim="${k}" type="number" inputmode="numeric" aria-label="${n} a day${u?' in '+u:''}" value="${goals.aim[k]}"> ${u||'a day'}</span>`:''}</div>`};
 $('goal-rows').innerHTML=[...MAIN].map(row).join('')+`<details id="goal-more"${open?' open':''}><summary>More: ${extra.map(k=>NUTRIENTS[k][0].toLowerCase()).join(', ')}</summary>${extra.map(row).join('')}</details>`}
$('goal-rows').addEventListener('change',e=>{const d=e.target.dataset;let note='';
 if(d.on)goals.on=ORDER.filter(k=>k===d.on?e.target.checked:goals.on.includes(k));
 if(d.kind)goals.kind[d.kind]=e.target.value;
 if(d.aim){const [n,,,,low,high]=NUTRIENTS[d.aim],v=Math.round(+e.target.value);
  if(!v){note='';}else{goals.aim[d.aim]=Math.min(high,Math.max(low,v));if(v<low)note=d.aim==='k'?`We set it to ${amount('k',low)}. Going lower needs a doctor or dietitian.`:`The lowest ${n.toLowerCase()} goal here is ${amount(d.aim,low)}.`;if(v>high)note=`The highest ${n.toLowerCase()} goal here is ${amount(d.aim,high)}.`}}
 goals.set=true;saveGoals();$('goal-note').textContent=note;const id=e.target.id;draw();$(id)?.focus()});

// Resting energy: Mifflin-St Jeor equation. Protein: International Society of Sports Nutrition, 1.4 to 2.0 g per kg for people who train.
// Fat is 30% of calories and carbs are the rest, inside Health Canada's ranges for adults.
function suggest({age,cm,kg,sex,move,want}){
 if(!(age>=19&&age<=80))return {no:'This calculator is for adults 19 to 80. If you are younger, ask a doctor or dietitian for numbers that suit you.'};
 if(!(cm>=130&&cm<=220&&kg>=35&&kg<=250))return {no:'Check your height in feet and inches (0 to 11), and your weight in pounds.'};
 const bmi=kg/(cm/100)**2,rest=10*kg+6.25*cm-5*age+{f:-161,m:5,x:-78}[sex],day=rest*move;let k=day,note='';
 if(want==='lose'){if(bmi<20)note='For your height, losing weight is not something we suggest, so these numbers are for staying the same.';else k=Math.max(day-Math.min(500,day*.2),rest,1500)}
 if(want==='lose'&&k>=day&&!note)note='We don\'t suggest going lower than this without a dietitian.';
 if(want==='muscle')k=day*1.1;
 k=Math.round(Math.min(k,6000)/50)*50;
 // Protein needs don't keep rising with extra body fat, so count kilograms only up to a BMI of 27.
 const p=Math.min(Math.max(Math.min(kg,27*(cm/100)**2)*(want==='same'?1:want==='muscle'?1.6:1.4),k*.12/4),k*.35/4),f=k*.3/9;
 return {k,p:Math.round(p/5)*5,f:Math.round(f/5)*5,c:Math.round((k-p*4-f*9)/4/5)*5,b:sex==='m'?38:sex==='f'?25:30,note}}
$('calc').addEventListener('submit',e=>{e.preventDefault();const inches=+$('calc-in').value,s=suggest({age:+$('calc-age').value,cm:inches<12?(+$('calc-ft').value*12+inches)*2.54:0,kg:+$('calc-lb').value*.45359237,sex:$('calc-sex').value,move:+$('calc-move').value,want:$('calc-want').value});
 if(s.no){$('calc-out').textContent=s.no;return}
 const before=JSON.stringify(goals);for(const k of 'kpcfb')goals.aim[k]=s[k];goals.set=true;saveGoals();draw();
 $('calc-out').textContent=`Your goals are now about ${brief([s.k,s.p,s.c,s.f],['k','p','c','f'])} a day. ${s.note||''}`;
 say('Goals updated.',()=>{goals=JSON.parse(before);saveGoals();draw();$('calc-out').textContent='';say('Put back.')})});

$('goals-view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.goalDay){goalDay=d.goalDay;draw();$('goal-days').querySelector('[aria-pressed=true]').focus()}
 else if(d.addFood)openAny(d.addFood);
 else if(b.id==='food-else')openAny('new:');
 else if(d.eat){const p=plan.find(x=>x.id===d.eat),r=recipeById(p.r),f=facts(r);if(f)logFood({name:r.name,much:'1 portion',v:f,plan:p.id});else openFood({own:true,name:r.name,plan:p.id})}
 else if(d.uneat){const i=eaten.findIndex(x=>x.id===d.uneat),[x]=eaten.splice(i,1);saveEaten();draw();say(`${x.name} removed.`,()=>{eaten.splice(i,0,x);saveEaten();draw();say('Put back.')})}});
// The nutrition line and "Log a portion" button on a recipe page
const recipeFacts=r=>{const f=!r.saved&&facts(r);return f?`<p class="facts"><strong>About ${brief(f,['k','p','c','f'])}</strong> per portion. A rough estimate, not counting salt or anything you change.${GUESSED[r.id]?` The recipe doesn't say how many it serves, so we guessed ${GUESSED[r.id]} portion${GUESSED[r.id]>1?'s':''} from the amount of food.`:''}</p>`:''};

