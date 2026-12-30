// Recipes tab: matches recipes to what you have, and strips a pasted recipe down to ingredients and steps.
let pantry=[],mine=[];
try{pantry=JSON.parse(localStorage.getItem('pantry')||'[]').filter(k=>FOODS[k]);mine=JSON.parse(localStorage.getItem('my-recipes')||'[]')}catch{}
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const recipeNow=()=>{const m=location.hash.match(/^#recipe-([\w-]+)$/);return m&&recipeById(m[1])||null};
const missing=r=>r.ingredients.filter(([k])=>!pantry.includes(k)&&!FREE.includes(k)).map(([k])=>k);
// Everything a recipe contains: its ingredients, plus anything else its text mentions.
const contains=r=>r.has??=[...new Set([...r.ingredients.flatMap(([k])=>FOODS[k][1]),...(r.also||[])])];
// The words of a recipe, for allergies people typed in themselves.
const wordsOf=r=>r.words??=[r.name,...r.ingredients.flatMap(([k,much])=>[FOODS[k][0],much]),...(r.also||[]),...r.steps].join(' ');
const clashes=r=>picked().filter(n=>n.find?.test(wordsOf(r))||n.avoid.some(x=>contains(r).includes(x))||n.apart?.every(x=>contains(r).includes(x)));
const canCook=r=>!profile.gear||r.gear.every(g=>[].concat(g).some(x=>profile.gear.includes(x)));
const gearText=r=>r.gear.map(g=>[].concat(g).map(x=>GEAR[x].toLowerCase()).join(' or ')).join(', ')||'no cooking';
// Cheapest pack at each store for one ingredient, after dietary needs. A recipe needs a pack, not a bulk deal,
// so this goes by shelf price. Single loose pieces under 200 g come last because one is rarely enough.
function pricesFor(k){
 const [,,name,f]=FOODS[k],item=ITEMS.find(i=>i.name===name),by={};
 if(!item)return {list:[]}; // no price in the app yet
 for(const o of item.offers.filter(o=>fits(o,f||{})).map(o=>offer(item,o)).filter(o=>!o.clash.length).sort(cheap))by[o.store]??=o;
 return {item,list:Object.values(by)}}
const bit=o=>o.loose&&o.amount<200?1:0,cheap=(a,b)=>a.ask.length-b.ask.length||bit(a)-bit(b)||a.price-b.price;
const lowest=k=>{return pricesFor(k).list[0]?.price??null};
const priced=r=>missing(r).filter(k=>lowest(k)!==null);
const cost=r=>priced(r).reduce((t,k)=>t+lowest(k),0);
const time=m=>m<90?m+' minutes':Math.round(m/60*2)/2+' hours';
const foodPills=yes=>Object.entries(FOODS).filter(([k,f])=>!!f[2]===yes&&!FREE.includes(k)).sort((a,b)=>yes?0:a[1][0].localeCompare(b[1][0])).map(([k,f])=>`<label class="pill" for="p-${k}"><input type="checkbox" id="p-${k}" value="${k}">${f[0]}</label>`).join('');
$('pantry').innerHTML=foodPills(true)+'<details class="extras"><summary>More: spices, sauces, fruit and extras</summary><div class="pills">'+foodPills(false)+'</div></details>';
const face=r=>`<svg viewBox="0 0 160 112" aria-hidden="true">${dishArt(r)}</svg>`;
const needText=r=>{const m=missing(r);return m.length?`Need ${m.length}: ${m.slice(0,m.length>5?4:5).map(k=>FOODS[k][0].toLowerCase()).join(', ')}${m.length>5?` and ${m.length-4} more`:''}`:'You have everything'};

// ---------- Favourites: recipes you marked with the heart ----------
let faves=[];
try{faves=JSON.parse(localStorage.getItem('faves')||'[]').filter(x=>typeof x==='string')}catch{}
const isFave=r=>faves.includes(r.id);
const heart=r=>`<button type="button" class="heart" data-fave="${r.id}" aria-pressed="${isFave(r)}" aria-label="Favourite ${esc(r.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5 15.500 2.500 12 2.500 8.500a4.800 4.800 0 0 1 9.500-1.400 4.800 4.800 0 0 1 9.500 1.400c0 3.500-2.500 7-9.500 12z"/></svg></button>`;
function setFaves(next){faves=next;store('faves',faves);draw()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fave]');if(!b)return;
 const id=b.dataset.fave,r=recipeById(id),before=faves,was=isFave(r);setFaves(was?faves.filter(x=>x!==id):[id,...faves]);
 say(was?`${r.name} is no longer a favourite.`:`${r.name} is in your favourites.`,()=>{setFaves(before);say('Undone.')});
 document.querySelector(`main [data-fave="${id}"]`)?.focus({preventScroll:true})});

// ---------- "Spend at most": the cost of what you still need to buy, one pack of each at the lowest price ----------
let most=null,maybe=false; // maybe: also show recipes where something has no price
const unpriced=r=>missing(r).length-priced(r).length;
const costText=r=>{const n=unpriced(r),c=cost(r);return !missing(r).length?'':c?`About ${money(c)} to buy${n?`, plus ${n} with no price`:''}`:'No prices for this yet'};
$('most').addEventListener('input',()=>{const x=+$('most').value;most=$('most').value!==''&&x>=0?x:null;more=maybe=false;drawRecipes()});
$('maybe').addEventListener('click',()=>{maybe=true;drawRecipes()});

// ---------- Pancakes: eight recipes that only differ in flavour, shown as one card ----------
const FLAVOURS={'wk-light-fluffy-pancakes':'Classic','wk-almond-pancakes':'Almond','wk-banana-nutmeg-pancakes':'Banana nutmeg','wk-corn-pancakes':'Corn','wk-ginger-pancakes':'Ginger','wk-lemon-blueberry-pancakes':'Lemon blueberry','wk-lemon-poppy-seed-pancakes':'Lemon poppy seed','wk-orange-cardamom-pancakes':'Orange cardamom'};
// Swaps the flavours in a list for one stand-in, placed where the first of them was. A single match stays a normal recipe.
function groupFlavours(list){
 const order=Object.keys(FLAVOURS),some=list.filter(r=>FLAVOURS[r.id]),first=some[0];some.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));if(some.length<2)return list;
 const show=some[0];
 return list.flatMap(r=>r===first?[{...show,group:some}]:FLAVOURS[r.id]?[]:[r])}
const flavourLinks=r=>FLAVOURS[r.id]?`<nav class="flavours" aria-label="Pancake flavours">${Object.entries(FLAVOURS).filter(([id])=>id===r.id||!clashes(recipeById(id)).length&&canCook(recipeById(id))).map(([id,n])=>`<a href="#recipe-${id}"${id===r.id?' aria-current="page"':''}>${n}</a>`).join('')}</nav>`:'';
function groupLines(g){const c=g.filter(cost).map(cost);return `<span>${time(g[0].mins)}, ${gearText(g[0])}</span><span>${g.length} flavours: ${g.map(r=>FLAVOURS[r.id].toLowerCase()).join(', ')}</span>${c.length?`<span class="cost-line">From about ${money(Math.min(...c))} to buy</span>`:''}`}

let more=false;
// Search by recipe name or ingredient. It looks through every meal.
const matches=(r,q)=>q.split(/\s+/).every(w=>(r.name+' '+r.ingredients.map(([k])=>FOODS[k]?.[0]).join(' ')).toLowerCase().includes(w));
$('recipe-q').addEventListener('input',()=>{more=false;drawRecipes()});
// ---------- What meal is it? Starts from the clock on the device, then the person can change it. ----------
const COURSES={b:'Breakfast',l:'Lunch',d:'Dinner',s:'Snack',x:'Side dish',t:'Dessert',all:'Anything'};
const mealNow=(h=new Date().getHours())=>h>=4&&h<11?'b':h>=11&&h<15?'l':h>=17&&h<22?'d':'s';
let course=mealNow();
$('courses').innerHTML=Object.entries(COURSES).map(([k,n])=>`<label class="pill" for="c-${k}"><input type="radio" name="course" id="c-${k}" value="${k}">${n}</label>`).join('');
$('courses').addEventListener('change',e=>{course=e.target.value;more=false;drawRecipes()});
// Fewest things to buy first. For lunch and dinner, a filling meal with protein beats a plain one.
// Recipes a person sorted come ahead of the ones a script sorted.
const PROTEIN=/^(chicken|chickenbone|beef|stewbeef|tuna|salmon|fish|shrimp|pork|sausage|turkey|tofu|eggs|beans|blackbeans|butterbeans|splitpeas|chickpeas|lentils)$/;
const rank=(list,meal)=>{const special=r=>r.gear.flat().some(g=>g!=='stove'&&profile.gear?.includes(g)),score=r=>missing(r).length-('ld'.includes(meal)&&r.ingredients.some(([k])=>PROTEIN.test(k))?3:0)+(r.auto?3:0);
 return list.sort((a,b)=>score(a)-score(b)||special(b)-special(a)||a.mins-b.mins)};
$('more').addEventListener('click',()=>{more=true;drawRecipes();$('recipe-list').children[13]?.querySelector('a').focus()});
function drawRecipes(){
 const now=recipeNow();
 $('cookbook').hidden=!!now;$('recipe').hidden=!now;
 if(now){drawRecipe(now);return}
 for(const k in FOODS)if(!FREE.includes(k))$('p-'+k).checked=pantry.includes(k);
 $('pantry-now').textContent=[most!==null&&`${money(most)} or less`,profile.only&&'only what I can make',pantry.length&&`${pantry.length} ingredient${pantry.length>1?'s':''} at home`].filter(Boolean).join(', ')||'Price, and what you have at home';
 $('only').checked=!!profile.only;
 const eat=RECIPES.filter(r=>!clashes(r).length),fit=eat.filter(canCook),find=$('recipe-q').value.trim().toLowerCase(),right=fit.filter(r=>find?matches(r,find):course==='all'||r.meals.includes(course));
 const c=$('c-'+course),row=$('courses');c.checked=true;row.scrollLeft=c.parentElement.offsetLeft-row.offsetLeft-60; // keep the picked meal in view on a phone
 const able=right.filter(r=>!profile.only||!missing(r).length),cheapEnough=most===null?able:able.filter(r=>cost(r)<=most),sure=most===null?able:cheapEnough.filter(r=>!unpriced(r)),unsureCost=cheapEnough.length-sure.length;
 const list=groupFlavours(maybe?[...rank(sure,course),...rank(cheapEnough.filter(unpriced),course)]:rank([...sure],course));
 $('maybe').hidden=maybe||!unsureCost;$('maybe').textContent=`Also show ${unsureCost} where something has no price yet`;
 const short=!more&&list.length>13;
 $('more').hidden=!short;$('more').textContent=`Show all ${list.length} recipes`;
 $('recipe-list').innerHTML=(short?list.slice(0,13):list).map((r,i)=>`<div class="card${i?'':' first'}"><a href="#recipe-${r.id}"${i?'':' class="top"'}>${face(r)}<div>${i?'':`<span>${course==='all'||find?'Top pick for you':'Top pick for '+(course==='s'?'a snack':course==='x'?'a side':course==='t'?'dessert':COURSES[course].toLowerCase())}</span>`}<b>${r.group?'Pancakes':esc(r.name)}</b>${r.group?groupLines(r.group):`<span>${time(r.mins)}, ${gearText(r)}</span><span class="${missing(r).length?'':'best'}">${needText(r)}</span>${missing(r).length?`<span class="cost-line">${costText(r)}</span>`:''}`}</div></a>${r.group?'':heart(r)}</div>`).join('')||`<p class="empty">${most!==null&&able.length?`Nothing here comes in at ${money(most)} or less. Try a higher amount, or tick what you already have at home.`:profile.only&&right.length?'You can\'t make any of these with what you have ticked. Untick "Only what I can make now" to see what you need.':find?'No recipe that fits your profile matches that.':fit.length?'No '+COURSES[course].toLowerCase()+' recipe fits your profile yet. Try another meal.':'No recipe fits your profile yet.'}</p>`;
 const a=RECIPES.length-eat.length,g=eat.length-fit.length;
 $('recipes-hidden').textContent=[a&&`${a} with ingredients you avoid`,g&&`${g} needing equipment you don't have`].filter(Boolean).join(' and ').replace(/^(.)/,'Hidden: $1')}
function drawMine(){
 const liked=faves.map(recipeById).filter(Boolean);
 $('mine').innerHTML=`<h2>Favourites</h2>${liked.length?`<div class="cards">${liked.map(r=>`<div class="card"><a href="#recipe-${r.id}">${face(r)}<div><b>${esc(r.name)}</b><span>${time(r.mins)}, ${gearText(r)}</span>${clashes(r).length?'<span class="best">Has something you avoid</span>':!canCook(r)?'<span class="best">Needs equipment you don\'t have</span>':`<span>${costText(r)||'You have everything'}</span>`}</div></a>${heart(r)}</div>`).join('')}</div>`:'<p class="empty">Tap the heart on any <a href="#recipes">recipe</a> to keep it here.</p>'}`+(mine.length?`<h2>From other websites</h2><div class="cards">${mine.map(r=>`<a href="#recipe-${r.id}"><div><b>${esc(r.name)}</b><span>${r.steps.length} steps</span></div></a>`).join('')}</div>`:'')}

const web=u=>/^https?:\/\//i.test(u||'')?u:'';
// Wikibooks recipes must show where they came from, the licence and what we changed.
// Some originals leave out safe temperatures (from Health Canada), so every automatic recipe with raw meat, fish or eggs gets them.
const HEAT=[[/^(chicken|turkey)$/,'chicken and turkey pieces to 74 °C'],[/^chickenbone$/,'chicken pieces to 74 °C, or a whole bird to 82 °C'],[/^(beef|sausage)$/,'ground meat and sausages to 71 °C'],[/^pork$/,'pork pieces to 71 °C'],[/^(fish|salmon)$/,'fish to 70 °C'],[/^shrimp$/,'shrimp to 74 °C'],[/^eggs$/,'egg dishes to 74 °C']];
const heat=r=>{const t=[...new Set(HEAT.filter(([x])=>r.ingredients.some(([k])=>x.test(k))).map(x=>x[1]))];return r.auto&&t.length&&r.gear.some(g=>g!=='blender')?`<p class="note">Cook ${t.join(', ')}, measured in the middle. If the steps say less, go by this.</p>`:''};
const also=r=>r.also?`<p class="note">The recipe text also mentions ${r.also.join(', ')}, maybe as an option. We hide it from people who avoid that.</p>`:'';
const credit=r=>`<p class="note">Adapted from <a target="_blank" rel="noopener" href="https://en.wikibooks.org/wiki/Cookbook:${esc(r.page)}">${esc(decodeURIComponent(r.page).replace(/_/g,' '))}</a> by Wikibooks contributors, shared under <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. ${r.auto?'The wording is theirs. A script worked out the equipment, meal and allergens and added Celsius temperatures, so double-check them.':'We shortened it and sorted it into ingredients, steps and equipment.'}${r.about?' The cooking time is our estimate.':''}${r.changed?' '+esc(r.changed):''}</p>`;
// The back link returns to the page you opened the recipe from.
const backTo=own=>{const from={home:'Home',plan:'Meal prep',list:'Shopping list',goals:'Goals',feed:'Friends'}[cameFrom];return from?[cameFrom,from]:own?['saved','Saved recipes']:['recipes','All recipes']};
function drawRecipe(r){
 const own=!!r.saved,needs=picked().filter(n=>!n.plain);
 const lines=own?r.ingredients.map((x,i)=>`<li><label for="i-${i}"><input type="checkbox" id="i-${i}"><span>${esc(x)}</span></label></li>`):r.ingredients.map(([k,much])=>`<li><label for="h-${k}"><input type="checkbox" id="h-${k}" data-have="${k}"${pantry.includes(k)?' checked':''}><span>${r.auto?'':`<strong>${FOODS[k][0]}</strong> `}${esc(much)}</span></label>${FREE.includes(k)?'':lowest(k)===null?'<span class="sub none">No price yet</span>':`<button type="button" class="from" id="b-${k}" data-prices="${k}" aria-label="Best prices for ${FOODS[k][0].toLowerCase()}">from ${money(lowest(k))}</button>`}</li>`);
 const need=own?[]:missing(r),buy=own?[]:priced(r),rest=need.length-buy.length;
 $('recipe').innerHTML=`<p><a class="back" href="#${backTo(own)[0]}">${backTo(own)[1]}</a></p><div class="bar"><h2 id="recipe-title" tabindex="-1">${esc(r.name)}</h2><div class="acts">${own?'':heart(r)}${canSend(r)?`<button type="button" class="send" data-send="${r.id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3L3 10.500l7 3.500 3.500 7z"/><path d="M10 14L21 3"/></svg>Send to a friend</button>`:""}</div></div>${flavourLinks(r)}${own?'':`<p>${r.about?'About ':''}${time(r.mins)}${r.wiki?r.serves?', serves '+r.serves:'':', serves 2'}. ${r.gear.length?`You'll use: ${gearText(r)}`:'No cooking needed'}.</p>`}${own&&r.gear?.length?`<p>You'll use: ${esc(r.gear.join(', '))}.</p>`:''}
 ${recipeFacts(r)}${own&&web(r.link)?`<p>From <a target="_blank" rel="noopener" href="${esc(web(r.link))}">${esc(new URL(r.link).hostname)}</a></p>`:''}
 ${needs.length?`<p class="best">${own?'We have not checked this recipe against your needs. Read every ingredient yourself.':'Check each label: '+needs.map(claim).join(', ')+'.'}</p>`:''}
 <div class="cook"><div><h3>Ingredients</h3>${own?'':'<p class="sub">Tick what you have. Tap a price to compare stores.</p>'}<ul>${lines.join('')}</ul>${buy.length?`<p class="need"><strong>About ${money(cost(r))}</strong> to buy ${rest?`${buy.length} of the ${need.length} things`:buy.length>1?`the ${buy.length} things`:'the one thing'} you're missing, at the lowest prices listed.${rest?` We have no price for the other${rest>1?' '+rest:' one'} yet.`:''}</p>`:''}${need.length?need.every(k=>basket.some(b=>b.k===k&&b.r===r.id))?'<p class="need">On your list. <a href="#list">Open shopping list</a></p>':`<button type="button" class="main wide" data-list="${r.id}">Add ${need.length} missing item${need.length>1?'s':''} to shopping list</button>`:''}</div>
 <div><div class="bar"><h3>Steps</h3>${r.steps.length?'<button type="button" class="main" data-cook>Start cooking</button>':''}</div><ol>${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${own?'':heat(r)+also(r)}</div></div>
 <div class="ctl"><button type="button" class="main" data-cooked="${r.id}">I cooked this</button><button type="button" data-plan="${r.id}">Add to meal prep</button>${own?`<button type="button" data-forget="${r.id}">Delete this recipe</button>`:''}</div>${r.wiki?credit(r):''}`}

// ---------- Just the recipe ----------
const HEAD_ING=/^(the )?ingredients?( list)?\b[^a-z]*$/i,HEAD_STEP=/^(instructions?|directions?|method|preparation|steps|how to make( it| this)?)\b[^a-z]*$/i;
const HEAD_END=/^(notes?|recipe notes|nutrition( facts| information)?|video|comments?|reviews?|equipment|did you make( this| it)?.*|tips.*|storage.*|faqs?|frequently asked.*|related.*|more recipes.*|you may also.*|leave a.*|share.*|tags?|keywords?|about the author)\b[^a-z]*$/i;
const JUNK=/^(cook mode( .*)?|(us customary|metric)( (us customary|metric))?|prevent your screen.*|us customary|metric|1x|2x|3x|1x\s*2x\s*3x|print|pin|save|jump to.*|advertisement|ad|scale|units?|[▢☐•*·-]+|\d+|step \d+)$/i;
const tidy=l=>l.replace(/^[\s▢☐□•·*–-]+/,'').replace(/^(step\s*)?\d{1,2}\s*[.):]\s+/i,'').replace(/\s+/g,' ').trim();
const AMOUNT=/^(\d|[¼½¾⅓⅔⅛⅜⅝⅞]|an? |pinch|handful|salt|pepper|some )|\b(cups?|tbsp|tsp|tablespoons?|teaspoons?|grams?|g|ml|oz|lbs?|cloves?|to taste)\b/i;
function plain(html){const d=new DOMParser().parseFromString(String(html),'text/html');return d.body.textContent.replace(/\s+/g,' ').trim()}
// Many recipe sites include a hidden, tidy copy of the recipe for search engines. Use it if it was pasted.
function fromHidden(text){
 for(const m of text.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)){
  let data;try{data=JSON.parse(m[1])}catch{continue}
  const queue=[data];
  while(queue.length){const x=queue.pop();if(!x||typeof x!=='object')continue;
   if(!Array.isArray(x)&&[].concat(x['@type']).includes('Recipe')&&x.recipeIngredient){
    const step=s=>typeof s==='string'?s.split(/\n+/):Array.isArray(s)?s.flatMap(step):s?.itemListElement?step(s.itemListElement):s?.text?[s.text]:[];
    return {name:plain(x.name||''),ingredients:[].concat(x.recipeIngredient).map(plain).filter(Boolean),steps:step(x.recipeInstructions).map(plain).filter(Boolean)}}
   queue.push(...Object.values(x))}}
 return null}
// Otherwise find the ingredients heading followed by the most amounts, then the steps after it.
function fromText(text){
 const ls=text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean),bare=ls.map(l=>l.replace(/^#+\s*/,'').replace(/\*\*/g,''));
 const until=(i,stop)=>{const out=[];for(let j=i+1;j<ls.length&&!stop(bare[j]);j++){if(JUNK.test(bare[j]))continue;const t=tidy(bare[j]);if(t)out.push(t)}return out};
 let best=null;
 bare.forEach((l,i)=>{if(!HEAD_ING.test(l))return;
  const ing=until(i,x=>HEAD_STEP.test(x)||HEAD_END.test(x)||HEAD_ING.test(x)),score=ing.filter(x=>AMOUNT.test(x)&&x.length<140).length;
  if(score&&(!best||score>=best.score))best={i,ing,score}});
 if(!best)return null;
 const s=bare.findIndex((l,i)=>i>best.i&&HEAD_STEP.test(l));
 return {name:'',ingredients:best.ing.filter(x=>x.length<140),steps:s<0?[]:until(s,x=>HEAD_END.test(x)||HEAD_ING.test(x))}}
// Spot equipment by looking for words in the ingredients and steps.
const GEAR_WORDS={'air fryer':/air[- ]?fr(y|ied)/i,'slow cooker':/slow cooker|crock-?pot/i,'rice cooker':/rice cooker/i,microwave:/microwave/i,blender:/blender|\bblend until/i,oven:/\boven\b|\bbake\b|\broast\b|\bbroil/i,stovetop:/stove|skillet|frying pan|saucepan|\b(pan|pot|wok)\b|simmer|saut[eé]|\bboil/i};
const clean=text=>{const r=fromHidden(text)||fromText(text);if(r){const all=r.steps.join(' ');r.gear=Object.keys(GEAR_WORDS).filter(g=>GEAR_WORDS[g].test(all))}return r};

let found=null;
function showClean(){
 found=clean(st.paste);
 $('cleaned').innerHTML=!found?`<p class="empty">${st.paste.trim()?'I couldn\'t find an "Ingredients" heading with amounts under it. Make sure you copied the whole page.':'Paste a recipe first.'}</p>`:
 `${found.gear.length?`<p class="hint"><strong>You'll use:</strong> ${found.gear.join(', ')}</p>`:''}<div class="cook"><div><h3>Ingredients</h3><ul>${found.ingredients.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>Steps</h3>${found.steps.length?`<ol>${found.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:'<p>No steps found. Check the original page.</p>'}</div></div>
 <p class="note">Compare this with the original before you cook. The tool can miss a line.</p>
 <div class="ctl"><label for="save-name">Recipe name<input id="save-name" value="${esc(found.name)}"></label><label for="save-link">Link to the original<input id="save-link" type="url" placeholder="https://"></label><button type="button" class="main" id="save-recipe">Save for me</button></div>`}
$('paste').addEventListener('input',e=>{st.paste=e.target.value;save()});
$('clean-go').addEventListener('click',showClean);
$('cleaned').addEventListener('click',e=>{if(e.target.id!=='save-recipe')return;
 const id='my-'+Date.now().toString(36);mine.unshift({id,saved:true,name:$('save-name').value.trim()||'Untitled recipe',link:$('save-link').value.trim(),ingredients:found.ingredients,steps:found.steps,gear:found.gear});store('my-recipes',mine);
 st.paste='';$('paste').value='';$('cleaned').innerHTML='';save();location.hash='recipe-'+id;say('Saved in this browser.')});
$('pantry').addEventListener('change',e=>{pantry=Object.keys(FOODS).filter(k=>$('p-'+k)?.checked);store('pantry',pantry);drawRecipes()});
$('recipe').addEventListener('click',e=>{
 const b=e.target.closest('[data-prices]');if(b){openPrices(b.dataset.prices);return}
 const r=recipeNow();
 if(e.target.closest('[data-list]')){addRecipe(r);return}
 if(e.target.closest('[data-cook]')){openCook(r);return}
 if(e.target.closest('[data-cooked]'))cookedIt(r);
 if(e.target.closest('[data-plan]')){held=r.id;location.hash='plan'}
 if(e.target.closest('[data-forget]')){const i=mine.indexOf(r);mine.splice(i,1);store('my-recipes',mine);location.hash='saved';say('Recipe deleted.',()=>{mine.splice(i,0,r);store('my-recipes',mine);draw();say('Put back.')})}});
// After cooking: count it, then offer to log it or share a photo
let justCooked=null;
function cookedIt(r){
 record(log.cooked,{time:Date.now(),id:r.id,all:!r.saved&&!missing(r).length},`Nice, ${r.name} is done!`);
 justCooked=r;$('cooked-text').textContent=$('toast-text').textContent;$('toast').hidden=true;$('cooked').showModal()}
$('cooked').addEventListener('click',e=>{const what=e.target===$('cooked')?'done':e.target.closest('[data-after]')?.dataset.after;if(!what)return;
 $('cooked').close();
 if(what==='log'){goalDay=dayAt(0);if(facts(justCooked))openAny('recipe:'+justCooked.id);else openFood({own:true,name:justCooked.name})}
 else if(what==='share')openShare(justCooked);
 else if(what==='undo')undo?.()});
$('recipe').addEventListener('change',e=>{const k=e.target.dataset.have;if(!k)return;have(k,e.target.checked);draw();$('h-'+k)?.focus()});
$('only').addEventListener('change',e=>{profile.only=e.target.checked;store('profile',profile);drawRecipes()});
function have(k,yes){pantry=Object.keys(FOODS).filter(x=>x===k?yes:pantry.includes(x));store('pantry',pantry)}

// ---------- Best prices for one ingredient, in a panel over the recipe ----------
let asked=null;
function openPrices(k){
 asked=k;const {item,list}=pricesFor(k);shown={item,list};
 $('sheet-title').textContent=FOODS[k][0];
 $('sheet-list').innerHTML=list.length?list.map((o,i)=>`<li><div><strong>${esc(STORES[o.store][0])}</strong>${i?'':` <span class="best">${list.some(x=>x.price<o.price)?(o.ask.length<list.at(-1).ask.length?'Closest to your needs':'Best size for a recipe'):'Lowest price'}${o.ok?'':', but check the label'}</span>`}<div class="sub">${named(o)}, ${sizeOf(o).replace(/^A/,'a')}</div>${o.ask.length?`<div class="sub">Not verified: ${o.ask.map(claim).join(', ')}</div>`:''}</div><div class="cost"><strong>${money(o.price)}</strong><div class="sub">${money(o.unit)} ${per(item)}</div></div><div class="act">${maps(o.store)}<button type="button" class="got" data-buy="${o.store}">I bought this</button></div></li>`).join(''):'<li>Nothing listed fits your needs.</li>';
 $('sheet-more').dataset.q=item.name;$('sheet').showModal()}
$('sheet-close').addEventListener('click',()=>$('sheet').close());
$('sheet').addEventListener('click',e=>{
 if(e.target===$('sheet')){$('sheet').close();return}
 const b=e.target.closest('[data-buy]');
 if(b){const k=asked;$('sheet').close();have(k,true);logDeal(b.dataset.buy);return}
 if(e.target.id==='sheet-more'){$('sheet').close();st.q=e.target.dataset.q;st.f={};st.sel=null;sync();save()}});
$('sheet').addEventListener('close',()=>$('b-'+asked)?.focus());
