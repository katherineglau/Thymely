// Meal prep tab: plan a week, drag recipes into days and meals, and stretch one cook into leftovers.
// The plan is saved only in this browser.
const MEALS={b:'Breakfast',l:'Lunch',d:'Dinner',s:'Snack'};
const KEEP_DAYS=4; // Health Canada: use refrigerated leftovers within 2 to 4 days
// One entry = {id, r: recipe id, day: '2026-12-29', meal: 'd', of: id of the cooked meal if this is leftovers}
// Things put on the shopping list by hand or from a recipe: {k: food, r: recipe id, much} or {id, t: typed words}
let basket=[];
try{basket=JSON.parse(localStorage.getItem('basket')||'[]').filter(b=>b.t||FOODS[b.k])}catch{}
const keepBasket=()=>store('basket',basket);
function basketChange(next,text){const before=basket;basket=next;keepBasket();draw();say(text,()=>{basket=before;keepBasket();draw();say('Undone.')})}
const dropFrom=(which,text)=>basketChange(basket.filter(b=>!which(b)),text);
function addRecipe(r){const need=missing(r);basketChange([...basket.filter(b=>b.r!==r.id),...r.ingredients.filter(([k])=>need.includes(k)).map(([k,much])=>({k,r:r.id,much}))],`${need.length} item${need.length>1?'s':''} added to your shopping list.`)}
function addTyped(t){const k=Object.keys(FOODS).find(k=>!FREE.includes(k)&&FOODS[k][0].toLowerCase()===t.toLowerCase());
 if(k&&basket.some(b=>b.k===k&&!b.r)){say(`${FOODS[k][0]} is already on your list.`);return}
 if(k)have(k,false); // putting it on the list means you ran out
 basketChange([...basket,k?{k}:{id:newId(),t}],`${k?FOODS[k][0]:t} added.`)}
let plan=[],weekStart=0,held=null,trayMeal='d';
try{plan=JSON.parse(localStorage.getItem('plan')||'[]')}catch{}
const savePlan=()=>store('plan',plan);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dayAt=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return iso(d)};
const asDate=s=>new Date(s+'T12:00:00');
const daysApart=(a,b)=>Math.round((asDate(b)-asDate(a))/864e5);
const dayName=s=>s===dayAt(0)?'Today':s===dayAt(1)?'Tomorrow':asDate(s).toLocaleDateString('en-CA',{weekday:'long'});
const dayShort=s=>asDate(s).toLocaleDateString('en-CA',{month:'short',day:'numeric'});
const SAME_RECIPE={'wk-nachos':'wk-easy-nachos'}; // removed duplicates, so older plans and links still open
const recipeById=id=>RECIPES.find(r=>r.id===(SAME_RECIPE[id]||id))||mine.find(r=>r.id===id);
const slotNo=(day,meal)=>daysApart(dayAt(0),day)*4+'blds'.indexOf(meal);
const after=(a,b)=>slotNo(b.day,b.meal)>slotNo(a.day,a.meal);
const lasts=(cook,x)=>after(cook,x)&&daysApart(cook.day,x.day)<=KEEP_DAYS;
const extras=e=>plan.filter(x=>x.of===e.id);
const isHot=r=>!!r.saved||r.gear.some(g=>g!=='blender');
const reheaters=()=>['microwave','stove','oven','airfryer'].filter(g=>!profile.gear||profile.gear.includes(g));
const portions=r=>r.saved?null:r.wiki?parseInt(r.serves)||null:2;
const batches=e=>{const p=portions(recipeById(e.r));return p?Math.ceil((extras(e).length+1)/p):1};
const unfit=r=>!r.saved&&(clashes(r).length>0||!canCook(r));
plan=plan.filter(e=>recipeById(e.r)&&daysApart(e.day,dayAt(0))<=14&&MEALS[e.meal]);
plan=plan.filter(e=>!e.of||plan.some(x=>x.id===e.of));
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
// Every change goes through here, so every change can be undone.
function change(text,fn){const before=JSON.stringify(plan);fn();savePlan();draw();say(text,()=>{plan=JSON.parse(before);savePlan();draw();say('Put back.')})}
function place(rid,day,meal){const r=recipeById(rid);held=null;change(`${r.name} added to ${dayName(day)}, ${MEALS[meal].toLowerCase()}.`,()=>plan.push({id:newId(),r:rid,day,meal}))}
function move(id,day,meal){
 const e=plan.find(x=>x.id===id);if(!e||e.day===day&&e.meal===meal)return;
 const cook=e.of&&plan.find(x=>x.id===e.of);
 if(cook&&!lasts(cook,{day,meal})){say(after(cook,{day,meal})?`Leftovers keep up to ${KEEP_DAYS} days in the fridge. Cook it again for that day instead.`:'Leftovers have to come after the day you cook.');return}
 const lost=extras(e).filter(x=>!lasts({day,meal},x));
 change(`Moved to ${dayName(day)}, ${MEALS[meal].toLowerCase()}.${lost.length?` ${lost.length} leftover meal${lost.length>1?'s':''} no longer fit and came off.`:''}`,()=>{e.day=day;e.meal=meal;plan=plan.filter(x=>!lost.includes(x))})}
function remove(id){const e=plan.find(x=>x.id===id),n=extras(e).length;change(`${recipeById(e.r).name} removed${n?', with its leftovers':''}.`,()=>{plan=plan.filter(x=>x!==e&&x.of!==id)})}

function drawPlan(){
 const days=[...Array(7)].map((_,i)=>dayAt(weekStart+i)),h=held&&recipeById(held);
 $('planner').classList.toggle('holding',!!h);
 $('week').textContent=`${dayShort(days[0])} to ${dayShort(days[6])}`;$('week-back').disabled=weekStart<=-7;
 $('held').hidden=!h;$('held-text').textContent=h?`Now pick a day and meal for ${h.name}.`:'';
 const q=$('tray-q').value.trim().toLowerCase();
 for(const b of $('tray-meals').children)b.setAttribute('aria-pressed',b.dataset.tray===trayMeal);
 const tray=[...rank(RECIPES.filter(r=>!unfit(r)&&(q?matches(r,q):r.meals.includes(trayMeal))),trayMeal).sort((a,b)=>isFave(b)-isFave(a)),...mine.filter(r=>!q||r.name.toLowerCase().includes(q))].slice(0,40);
 $('tray').innerHTML=tray.map(r=>`<button type="button" class="chip" data-drag="new:${r.id}" data-hold="${r.id}" aria-pressed="${held===r.id}">${esc(r.name)}<span>${r.saved?'Saved by you':time(r.mins)}</span></button>`).join('')||'<p class="sub">No recipe matches.</p>';
 $('days').innerHTML=days.map(d=>`<section class="day${d===dayAt(0)?' now':''}"><h3>${dayName(d)}<span>${dayShort(d)}</span></h3>${Object.entries(MEALS).map(([m,n])=>`<div class="slot" data-day="${d}" data-meal="${m}"><h4>${n}</h4>${plan.filter(e=>e.day===d&&e.meal===m).map(e=>{const r=recipeById(e.r),x=extras(e).length,k=batches(e);
  return `<button type="button" class="meal${e.of?' left':''}" id="e-${e.id}" data-entry="${e.id}" data-drag="move:${e.id}">${e.of?'<span>Leftovers</span>':''}${esc(r.name)}${x?`<span>+ ${x} leftover${x>1?'s':''}${k>1?`, make ${k} times the recipe`:''}</span>`:''}${unfit(r)?'<span class="best">Does not fit your profile now</span>':''}</button>`}).join('')}<button type="button" class="add" data-add aria-label="Add ${n.toLowerCase()} for ${dayName(d)}">${h?'Put here':'+ Add'}</button></div>`).join('')}</section>`).join('');
 const n=toBuy(days).keys.length+basket.filter(b=>b.t).length;$('to-list').innerHTML=n?`<a class="go" href="#list">See shopping list (${n} item${n>1?'s':''})</a>`:''}

// What to buy: meals you cook in the days on screen, plus things added by hand or from a recipe. Leftovers need nothing new.
function toBuy(days){
 const cooks=plan.filter(e=>!e.of&&days.includes(e.day)),need={};
 for(const e of cooks){const r=recipeById(e.r);if(r.saved)continue;const k=batches(e);for(const [f,much] of r.ingredients)if(!pantry.includes(f)&&!FREE.includes(f))(need[f]??=[]).push(`${much}${k>1?` (times ${k})`:''} for ${r.name}`)}
 for(const b of basket)if(b.k&&!pantry.includes(b.k)&&!(b.r&&cooks.some(e=>e.r===b.r)))(need[b.k]??=[]).push(b.r?`${b.much} for ${recipeById(b.r)?.name||'a recipe'}`:'Added by you');
 return {cooks,need,keys:Object.keys(need).sort((a,b)=>(lowest(b)!==null)-(lowest(a)!==null))}}
const priceButton=k=>lowest(k)===null?'<span class="sub none">No price yet</span>':`<button type="button" class="from" data-prices="${k}" aria-label="Best prices for ${FOODS[k][0].toLowerCase()}">from ${money(lowest(k))}</button>`;
const dropButton=(what,name)=>`<button type="button" class="drop" data-drop="${what}" aria-label="Take ${esc(name)} off the list">×</button>`;
// What the whole list costs at each store: one pack of the cheapest thing that fits, for every item it sells.
// Stores with the most of your list come first, then the lowest total.
function storeTotals(keys){
 const found=keys.map(k=>[k,pricesFor(k).list]).filter(([,l])=>l.length);
 return {of:found.length,cheapest:found.reduce((t,[k])=>t+lowest(k),0),stops:new Set(found.map(([,l])=>l[0].store)).size,
  shops:SHOPS.map(([id,s])=>{const got=found.map(([k,l])=>[k,l.find(o=>o.store===id)]);return {id,name:s[0],got:got.filter(x=>x[1]),miss:got.filter(x=>!x[1]).map(x=>x[0]),total:got.reduce((t,x)=>t+(x[1]?.price||0),0)}}).filter(x=>x.got.length).sort((a,b)=>b.got.length-a.got.length||a.total-b.total)}}
let openShop=null;
function totalsHtml(keys){
 const t=storeTotals(keys),win=t.shops[0];if(t.of<2||!win)return '';
 const name=k=>FOODS[k][0].toLowerCase(),all=!win.miss.length,rival=all&&t.shops.slice(1).filter(x=>!x.miss.length).pop();
 return `<section class="totals" aria-labelledby="totals-title"><h2 id="totals-title">Your whole list at one store</h2><div class="winner"><span>${all?'Cheapest for everything':'Has the most of your list'}</span><strong>${esc(win.name)}, ${money(win.total)}</strong><p>${all?rival&&rival.total-win.total>=.01?`${money(rival.total-win.total)} less than ${esc(rival.name)}${t.shops.filter(x=>!x.miss.length).length>2?', the priciest':''}.`:t.shops.length>1?'No other store has everything.':'':`${win.got.length} of ${t.of} items. Missing ${win.miss.map(name).join(', ')}.`}</p></div>
 ${t.shops.map(x=>`<details data-shop-open="${x.id}"${openShop===x.id?' open':''}><summary><b>${esc(x.name)}</b><span>${x.miss.length?`${x.got.length} of ${t.of} items`:t.of===2?'Both items':`All ${t.of} items`}</span><strong>${money(x.total)}</strong></summary><ul>${x.got.map(([k,o])=>`<li><span>${esc(FOODS[k][0])}<span class="sub">${named(o)}, ${sizeOf(o)}${o.ok?'':'. Not verified: '+unsure(o)}</span></span><b>${money(o.price)}</b></li>`).join('')}</ul>${x.miss.length?`<p class="sub">No price here for ${x.miss.map(name).join(', ')}, so the total leaves ${x.miss.length>1?'them':'it'} out.</p>`:''}${maps(x.id)}</details>`).join('')}
 <p class="sub">${t.stops>1&&t.cheapest<win.total-.005&&all?`Buying each thing where it is cheapest would cost ${money(t.cheapest)}, but takes ${t.stops} stops. `:''}One pack of each priced item, and pack sizes differ between stores. Toronto prices from ${day(PRICE_DATE)}.</p></section>`}
$('shopping').addEventListener('toggle',e=>{const id=e.target.dataset?.shopOpen;if(!id)return;if(e.target.open)openShop=id;else if(openShop===id)openShop=null},true);
function drawShopping(){
 const days=[...Array(7)].map((_,i)=>dayAt(weekStart+i)),{cooks,need,keys}=toBuy(days),typed=basket.filter(b=>b.t),withPrice=keys.filter(k=>lowest(k)!==null);
 drawBudget(keys);
 const rows=keys.map(k=>`<li><label for="s-${k}"><input type="checkbox" id="s-${k}" data-shop="${k}"><span><strong>${FOODS[k][0]}</strong> <span class="sub">${esc(need[k].join('; '))}</span></span></label>${priceButton(k)}${basket.some(b=>b.k===k)&&!cooks.some(e=>recipeById(e.r).ingredients.some(x=>x[0]===k))?dropButton(k,FOODS[k][0]):''}</li>`).join('')
  +typed.map(b=>`<li><label for="s-${b.id}"><input type="checkbox" id="s-${b.id}" data-typed="${b.id}"><span><strong>${esc(b.t)}</strong> <span class="sub">Added by you</span></span></label>${dropButton(b.id,b.t)}</li>`).join('');
 $('shopping').innerHTML=(rows?`<p class="sub">Tick things as you get them.${withPrice.length?` Big batches may need more than one pack.`:''}</p><ul>${rows}</ul>${totalsHtml(keys)}`:`<p class="empty">${cooks.length?'You have everything for the meals you planned.':'Your list is empty. Type something above, add what a <a href="#recipes">recipe</a> needs, or <a href="#plan">plan some meals</a> and we fill it in.'}</p>`)
  +(cooks.length?`<p class="sub">Includes meals planned for ${dayShort(days[0])} to ${dayShort(days[6])}. <a href="#plan">Open meal prep</a></p>`:'')+(cooks.some(e=>recipeById(e.r).saved)?'<p class="sub">Ingredients of recipes you saved from other sites are not on this list.</p>':'')}

// ---------- One planned meal: leftovers, open, remove ----------
let openEntry=null;
function drawEntry(){
 let e=plan.find(x=>x.id===openEntry);if(!e){$('meal-sheet').close();return}
 const r=recipeById(e.r),cook=e.of?plan.find(x=>x.id===e.of):e,hot=isHot(r),with_=reheaters();
 $('meal-title').textContent=r.name;
 const days=[...Array(KEEP_DAYS+1)].map((_,i)=>{const d=asDate(cook.day);d.setDate(d.getDate()+i);return iso(d)});
 const p=portions(r),n=extras(cook).length+1,k=batches(cook);
 $('meal-body').innerHTML=`<p>${e.of?'Leftovers. ':''}Cooked ${dayName(cook.day).toLowerCase().replace(/^(?!today|tomorrow)/,'on ').replace(/on (\w)/,(_,c)=>'on '+c.toUpperCase())}, ${MEALS[cook.meal].toLowerCase()}. <a href="#recipe-${r.id}">Open recipe</a></p>
 ${hot&&!with_.length?'<p class="need">Leftovers of a hot meal need a way to reheat them, and your profile has no microwave, stovetop, oven or air fryer. <a href="#profile">Change your kitchen</a></p>':`<h3>Eat the leftovers at</h3><div class="grid">${days.map(d=>`<b>${dayName(d)}</b><div class="pills">${Object.entries(MEALS).filter(([m])=>lasts(cook,{day:d,meal:m})).map(([m,l])=>`<label class="pill" for="l-${d}-${m}"><input type="checkbox" id="l-${d}-${m}" data-left="${d}|${m}"${extras(cook).some(x=>x.day===d&&x.meal===m)?' checked':''}>${l}</label>`).join('')||'<span class="sub">Cooking</span>'}</div>`).join('')}</div>
 <p class="need"><strong>${n} meal${n>1?'s':''} for one person.</strong> ${p?`The recipe makes about ${p} portion${p>1?'s':''}${k>1?`, so make ${k} times the amounts`:''}.`:'The recipe does not say how many it serves, so check that you make enough.'}</p>
 <p class="note">Put leftovers in the fridge within 2 hours and eat them within ${KEEP_DAYS} days.${hot?` Reheat until steaming hot, 74 °C in the middle${with_[0]==='microwave'?', and stir partway through in the microwave':', on the stove or in the oven'}.`:''} From <a target="_blank" rel="noopener" href="https://www.canada.ca/en/health-canada/services/general-food-safety-tips/food-safety-tips-leftovers.html">Health Canada</a>.</p>`}
 <div class="ctl"><button type="button" data-remove="${e.id}">${e.of?'Remove these leftovers':'Remove from plan'}</button></div>`}
$('meal-body').addEventListener('change',ev=>{const v=ev.target.dataset.left;if(!v)return;
 const [day,meal]=v.split('|'),e=plan.find(x=>x.id===openEntry),cook=e.of?plan.find(x=>x.id===e.of):e;openEntry=cook.id;
 plan=ev.target.checked?[...plan,{id:newId(),r:cook.r,day,meal,of:cook.id}]:plan.filter(x=>!(x.of===cook.id&&x.day===day&&x.meal===meal));
 savePlan();draw();drawEntry();$(ev.target.id)?.focus()});
$('meal-body').addEventListener('click',ev=>{const b=ev.target.closest('[data-remove]');if(b){$('meal-sheet').close();remove(b.dataset.remove)}else if(ev.target.closest('a[href^="#"]'))$('meal-sheet').close()});
$('meal-close').addEventListener('click',()=>$('meal-sheet').close());
$('meal-sheet').addEventListener('click',e=>{if(e.target===$('meal-sheet'))$('meal-sheet').close()});
$('meal-sheet').addEventListener('close',()=>$('e-'+openEntry)?.focus());

// ---------- Picking a recipe for one slot ----------
let target=null;
function drawPick(){
 const q=$('pick-q').value.trim().toLowerCase(),ok=RECIPES.filter(r=>!unfit(r)&&(q?matches(r,q):r.meals.includes(target.meal)||target.meal==='s'&&r.meals.includes('t')));
 $('pick-list').innerHTML=[...rank(ok,target.meal),...mine.filter(r=>!q||r.name.toLowerCase().includes(q))].slice(0,40).map(r=>`<li><button type="button" data-pick="${r.id}"><b>${esc(r.name)}</b><span class="sub">${r.saved?'Saved by you':time(r.mins)+', '+gearText(r)}</span></button></li>`).join('')||'<li>No recipe matches.</li>'}
$('pick-q').addEventListener('input',drawPick);
$('pick-list').addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(!b)return;$('pick').close();place(b.dataset.pick,target.day,target.meal)});
$('pick-close').addEventListener('click',()=>$('pick').close());
$('pick').addEventListener('click',e=>{if(e.target===$('pick'))$('pick').close()});

let dragged=false;
$('plan-view').addEventListener('click',e=>{
 if(dragged){dragged=false;return}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.hold){held=held===d.hold?null:d.hold;drawPlan();[...$('tray').children].find(x=>x.dataset.hold===d.hold)?.focus()}
 else if(d.tray){trayMeal=d.tray;$('tray-q').value='';drawPlan()}
 else if(d.entry){openEntry=d.entry;drawEntry();$('meal-sheet').showModal()}
 else if('add' in d){const s=b.closest('.slot').dataset;if(held)place(held,s.day,s.meal);else{target={day:s.day,meal:s.meal};$('pick-q').value='';$('pick-title').textContent=`${MEALS[s.meal]}, ${dayName(s.day)}`;drawPick();$('pick').showModal()}}
 else if(b.id==='week-back'){weekStart-=7;drawPlan()}else if(b.id==='week-next'){weekStart+=7;drawPlan()}
 else if(b.id==='held-stop'){held=null;drawPlan()}});
$('shopping').addEventListener('click',e=>{const b=e.target.closest('[data-prices]');if(b)openPrices(b.dataset.prices);const d=e.target.closest('[data-drop]')?.dataset.drop;if(d)dropFrom(b=>b.k===d||b.id===d,'Taken off your list.')});
$('list-add').addEventListener('submit',e=>{e.preventDefault();const t=$('list-q').value.trim();if(!t)return;$('list-q').value='';addTyped(t)});
$('shopping').addEventListener('change',e=>{const k=e.target.dataset.shop,id=e.target.dataset.typed,before=basket;
 if(id)dropFrom(b=>b.id===id,'Got it.');
 if(k){const paid=budget.limit?lowest(k):0;have(k,true);addSpend(paid);basket=basket.filter(b=>b.k!==k);keepBasket();draw();say(`${FOODS[k][0]} is in your kitchen now.`,()=>{have(k,false);addSpend(-paid);basket=before;keepBasket();draw();say('Put back.')})}});
$('tray-q').addEventListener('input',drawPlan);

// ---------- Dragging. Mouse: just drag. Touch: press and hold first, so scrolling still works. ----------
let drag=null;
const slotAt=(x,y)=>document.elementFromPoint(x,y)?.closest('.slot');
function lift(){drag.on=true;dragged=true;const g=drag.el.cloneNode(true);g.removeAttribute('id');g.classList.add('ghost');g.style.width=drag.el.offsetWidth+'px';document.body.append(g);drag.ghost=g;drag.el.classList.add('lifted');$('plan-view').classList.add('dragging');navigator.vibrate?.(15);follow()}
function follow(){const {x,y,ghost}=drag;ghost.style.transform=`translate(${x-ghost.offsetWidth/2}px,${y-ghost.offsetHeight-8}px)`;
 const s=slotAt(x,y);if(s!==drag.over){drag.over?.classList.remove('over');s?.classList.add('over');drag.over=s}}
function edge(){if(!drag?.on)return;const y=drag.y,h=innerHeight,v=y<110?-(110-y)/6:y>h-130?(y-h+130)/6:0;if(v){scrollBy(0,v);follow()}drag.frame=requestAnimationFrame(edge)}
function drop(cancel){if(!drag)return;const d=drag;drag=null;clearTimeout(d.timer);if(!d.on)return;cancelAnimationFrame(d.frame);d.ghost.remove();d.el.classList.remove('lifted');d.over?.classList.remove('over');$('plan-view').classList.remove('dragging');
 setTimeout(()=>{dragged=false},50);
 if(cancel||!d.over)return;const [kind,id]=d.what.split(':'),{day,meal}=d.over.dataset;kind==='new'?place(id,day,meal):move(id,day,meal)}
$('plan-view').addEventListener('pointerdown',e=>{const el=e.target.closest('[data-drag]');if(!el||e.button||drag||innerWidth<900)return; // on a phone, + Add does the job
 drag={el,what:el.dataset.drag,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,id:e.pointerId,touch:e.pointerType==='touch'};
 if(drag.touch)drag.timer=setTimeout(()=>{if(drag){lift();edge()}},300)});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;drag.x=e.clientX;drag.y=e.clientY;const far=Math.hypot(drag.x-drag.sx,drag.y-drag.sy)>7;
 if(drag.on)follow();else if(far){if(drag.touch)drop(true);else{lift();edge()}}});
addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.id)drop()});
addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id)drop(true)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&drag)drop(true)});
document.addEventListener('touchmove',e=>{if(drag?.on)e.preventDefault()},{passive:false});
$('plan-view').addEventListener('contextmenu',e=>{if(e.target.closest('[data-drag]')&&drag)e.preventDefault()});
$('plan-view').addEventListener('dragstart',e=>e.preventDefault());
