// How the app works: search, filters, ranking, the comparison table and the store map.
// Stores and prices come from prices.js, dietary needs from needs.js.
const tray=(c,d)=>`<rect x="14" y="22" width="132" height="76" rx="10" fill="#cfd8dc"/><rect x="21" y="29" width="118" height="62" rx="6" fill="#e9edf0"/>${c}<path d="M28 34h42l-30 50H28z" fill="#fff" opacity=".28"/><rect x="99" y="70" width="34" height="16" rx="2" fill="#fff"/><path d="M103 75h20M103 80h13" stroke="#33404d" stroke-width="2"/>`;
const PIC={
chicken:tray('<path d="M29 62c0-18 17-28 31-24 12 3 12 16 7 27-5 12-17 19-27 16-8-2-11-9-11-19z" fill="#f3b5a2"/><path d="M75 60c1-17 18-26 32-21 13 4 15 17 8 28-7 12-20 17-30 13-8-3-11-10-10-20z" fill="#efa38f"/><path d="M38 60c5-9 13-13 21-13M84 60c6-8 14-12 23-11" stroke="#fbd6ca" stroke-width="4" fill="none" stroke-linecap="round"/>'),
beef:tray('<rect x="30" y="37" width="98" height="46" rx="14" fill="#b5352f"/><path d="M36 48q8-7 16 0t16 0 16 0 16 0 16 0M36 60q8-7 16 0t16 0 16 0 16 0 16 0M36 72q8-7 16 0t16 0 16 0" stroke="#e2837a" stroke-width="4" fill="none" stroke-linecap="round"/>'),
rice:'<path d="M48 18h64l-5 12 11 70q-38 10-76 0l11-70z" fill="#f2e7cf"/><path d="M107 30l11 70q-12 4-24 5l3-75z" fill="#d9c7a0"/><path d="M50 30h60" stroke="#cf8a80" stroke-width="4"/><circle cx="78" cy="66" r="20" fill="#cf8a80"/><g fill="#fff"><ellipse cx="72" cy="62" rx="3" ry="7" transform="rotate(25 72 62)"/><ellipse cx="83" cy="60" rx="3" ry="7" transform="rotate(-20 83 60)"/><ellipse cx="79" cy="74" rx="3" ry="7" transform="rotate(70 79 74)"/></g>',
eggs:'<g fill="#fffaf0" stroke="#d8c5a4" stroke-width="2"><ellipse cx="42" cy="54" rx="15" ry="20"/><ellipse cx="80" cy="54" rx="15" ry="20"/><ellipse cx="118" cy="54" rx="15" ry="20"/></g><path d="M16 60q13-12 26 0 19-12 38 0 19-12 38 0 13-12 26 0l-9 34H25z" fill="#8f9a9c"/><path d="M20 76h120l-5 18H25z" fill="#727d80"/>',
milk:'<path d="M58 38l10-20h30l10 20v66H58z" fill="#fff" stroke="#b9c4cc" stroke-width="2"/><path d="M94 38h14v66H94z" fill="#d5dfe6"/><path d="M58 38h50l-10-20H68z" fill="#8fa9c4"/><rect x="66" y="9" width="34" height="10" rx="2" fill="#6f8dab"/><path d="M58 72q12-12 24 0t26 0v32H58z" fill="#8fa9c4"/>',
tofu:'<path d="M30 48l56-18 46 16-56 20z" fill="#fffaf0"/><path d="M30 48l46 18v36L30 82z" fill="#efe3c8"/><path d="M76 66l56-20v34l-56 22z" fill="#dccba6"/><path d="M53 57l57-19M58 39l46 17v34" stroke="#c9b588" stroke-width="2" fill="none"/>',
pasta:'<g stroke="#d99a2b" stroke-width="4" stroke-linecap="round"><path d="M50 14l28 90M60 12l20 92M70 11l12 93M80 10l3 94M90 11l-5 93M100 12l-13 92M110 14l-22 90"/></g><path d="M61 52q21 8 42 0l-3 16q-17 6-35 0z" fill="#b8322a"/>',
bananas:'<path d="M44 20c-14 38 8 76 62 78 8 0 12-6 6-9-34-8-52-34-54-68z" fill="#f2b705"/><path d="M56 18c-4 34 18 62 66 60 8-1 10-8 3-10-30-2-50-22-54-50z" fill="#ffd83d"/><path d="M43 22l4-14h18l7 12q-14 6-29 2z" fill="#7a5a1c"/>'};
Object.assign(PIC,{
can:'<rect x="48" y="16" width="64" height="82" rx="4" fill="#c9d1d5"/><path d="M48 32h64v50H48z" fill="#cf8a80"/><path d="M94 32h18v50H94z" fill="#b9736b"/><ellipse cx="80" cy="17" rx="32" ry="7" fill="#e6ebed"/><circle cx="76" cy="57" r="14" fill="#fffaf0"/>',
bottle:'<path d="M70 26h20v12c12 6 14 14 14 24v40H56V62c0-10 2-18 14-24z" fill="#5a2f17"/><path d="M92 40c10 6 12 14 12 22v40H92z" fill="#43210e"/><rect x="68" y="12" width="24" height="15" rx="3" fill="#cf8a80"/><rect x="56" y="64" width="48" height="26" fill="#fffaf0"/>',
jar:'<rect x="50" y="32" width="60" height="70" rx="9" fill="#c98a45"/><path d="M94 32h8a8 8 0 0 1 8 8v54a8 8 0 0 1-8 8h-8z" fill="#ad7233"/><rect x="47" y="16" width="66" height="18" rx="4" fill="#cf8a80"/><rect x="50" y="52" width="60" height="30" fill="#fffaf0"/>',
bag:'<path d="M50 16h60l-4 10 6 76H48l6-76z" fill="#f7ecd2"/><path d="M96 26h10l6 76H94z" fill="#dfcda4"/><path d="M51 48h58l2 28H49z" fill="#cf8a80"/>',
potato:'<path d="M30 66c-2-22 18-38 44-36 26 1 50 12 52 32 2 22-22 36-50 35-24-1-44-11-46-31z" fill="#d9a85c"/><path d="M118 46c18 24-6 48-42 51-20 1-36-7-43-18 40 14 78-4 85-33z" fill="#bf8b41"/><g fill="#8d6228"><circle cx="62" cy="52" r="3"/><circle cx="88" cy="46" r="2.5"/><circle cx="76" cy="70" r="3"/></g>',
onion:'<path d="M80 10c2 14 8 20 22 28 18 11 20 40 2 54-14 11-34 11-48 0-18-14-16-43 2-54C72 30 78 24 80 10z" fill="#dc9a3c"/><path d="M80 26c-24 22-24 52 0 74 24-22 24-52 0-74z" fill="none" stroke="#b87722" stroke-width="3"/>',
carrot:'<path d="M52 30c10-8 24-6 30 4 4 8 28 40 44 66-30-14-64-36-74-46-6-8-6-18 0-24z" fill="#ee8434"/><path d="M66 58l12-8M84 72l10-8M56 42l10-6" stroke="#c4601a" stroke-width="3" stroke-linecap="round"/><path d="M54 32C36 32 28 24 24 14c14 0 24 4 28 10 0-8 4-14 12-18 4 10 2 20-6 26z" fill="#4c8c3a"/>',
tomato:'<path d="M80 30c30-8 50 10 48 34-2 26-24 38-48 38S34 90 32 64c-2-24 18-42 48-34z" fill="#d63a2a"/><path d="M114 38c16 28-4 58-46 63 40 6 62-14 60-38-1-11-6-20-14-25z" fill="#b02a1d"/><path d="M80 32c-10 8-20 8-28 4 8-6 16-10 24-9l2-15h7l-1 15c8-1 16 3 24 9-8 4-18 4-28-4z" fill="#4c8c3a"/>',
pepper:'<path d="M80 34c14-12 44-8 44 20 0 26-14 48-28 48-7 0-10-4-16-4s-9 4-16 4c-14 0-28-22-28-48 0-28 30-32 44-20z" fill="#4f9a3d"/><path d="M80 36c-10 18-10 42 0 62M104 34c14 20 8 48-6 66" stroke="#377529" stroke-width="4" fill="none"/><path d="M74 34c0-10-2-16-8-22l10-4c6 8 10 16 10 26z" fill="#2f6323"/>',
cabbage:'<circle cx="80" cy="58" r="44" fill="#a9cf7c"/><path d="M80 14c-26 20-34 58-12 86M80 14c26 20 34 58 12 86M80 14v88M40 44c14 2 24 8 32 20M120 44c-14 2-24 8-32 20" stroke="#e8f3d2" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M38 70c4 22 22 32 42 32s38-10 42-32c-12 14-26 20-42 20S50 84 38 70z" fill="#7fae52"/>',
cucumber:'<rect x="18" y="38" width="124" height="38" rx="19" transform="rotate(-14 80 57)" fill="#3f8a3a"/><path d="M34 62l84-21M40 76l82-20" stroke="#6fb35c" stroke-width="3" stroke-linecap="round" stroke-dasharray="14 8"/>',
cheese:'<path d="M22 58l78-34c22 4 36 16 38 34z" fill="#ffd968"/><path d="M22 58h116v34H22z" fill="#f2b705"/><g fill="#cf9400"><circle cx="50" cy="76" r="8"/><circle cx="88" cy="70" r="6"/><circle cx="114" cy="80" r="7"/></g>',
butter:'<path d="M28 50l20-16h84l-20 16z" fill="#fff0ae"/><path d="M28 50h84v32H28z" fill="#ffdf6b"/><path d="M112 50l20-16v32l-20 16z" fill="#e8bd3c"/><path d="M14 82h132l-8 12H22z" fill="#8f9a9c"/>',
bread:'<path d="M34 46c-14-14 0-30 18-28h56c18-2 32 14 18 28v50H34z" fill="#b87333"/><path d="M42 44c-10-10 0-20 12-19h52c12-1 22 9 12 19v44H42z" fill="#f4dcae"/>',
lemon:'<path d="M24 58c6-4 10-8 16-16 18-18 52-20 74-2 8 8 14 14 24 18-10 6-14 10-22 18-20 18-54 18-74 2-6-8-10-14-18-20z" fill="#ffd83d"/><path d="M116 76c-20 18-54 18-74 2 32 6 66-8 78-32 6 6 10 9 18 12-10 6-14 10-22 18z" fill="#eebc1b"/>'});
Object.assign(PIC,{
leafy:'<path d="M80 14c-20 0-22 14-20 22-18-6-30 8-22 24-10 6-6 22 6 24h72c12-2 16-18 6-24 8-16-4-30-22-24 2-8 0-22-20-22z" fill="#5da23f"/><path d="M80 26v76M80 56L56 42M80 56l24-14M80 78L54 68M80 78l26-10" stroke="#dcefc4" stroke-width="4" stroke-linecap="round" fill="none"/>',
apple:'<path d="M80 34c16-10 42-4 42 24 0 24-16 44-30 44-6 0-8-3-12-3s-6 3-12 3c-14 0-30-20-30-44 0-28 26-34 42-24z" fill="#d63a2a"/><path d="M106 34c14 18 8 50-14 67 14 0 30-19 30-43 0-13-7-21-16-24z" fill="#a8281c"/><path d="M80 34c0-10 2-18 8-24" stroke="#6b4423" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M86 22c6-10 18-12 28-10-4 10-16 14-28 10z" fill="#4c8c3a"/>',
fish:'<path d="M18 58c20-30 66-36 96-8l28-20c-4 18-4 38 0 56l-28-20c-30 28-76 22-96-8z" fill="#6f9fb8"/><path d="M18 58c20 30 66 36 96 8l28 20c-2-9-3-19-3-28-40 6-86 8-121 0z" fill="#d7e6ee"/><circle cx="42" cy="51" r="4" fill="#23343d"/><path d="M62 38c8 12 8 28 0 40" stroke="#4d7c95" stroke-width="3" fill="none"/>',
mushroom:'<path d="M66 60h28l4 34q-18 10-36 0z" fill="#f4ead6"/><path d="M28 60c0-30 24-46 52-46s52 16 52 46q-52 14-104 0z" fill="#c9a57a"/><path d="M28 60q52 14 104 0-52-10-104 0z" fill="#8d6a45"/>',
eggplant:'<path d="M102 32c22 14 18 46-8 60-30 16-66 6-68-14-2-18 18-16 34-26 14-8 24-26 42-20z" fill="#5b2f6e"/><path d="M44 78c18 6 42 0 58-22" stroke="#8b5ba0" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M96 24c12-2 22 6 24 20-10 2-14-2-18-6-6 0-10-2-14-6z" fill="#4c8c3a"/><path d="M112 26l12-12" stroke="#4c8c3a" stroke-width="6" stroke-linecap="round"/>'});
const picture=i=>`<svg viewBox="0 0 160 112" aria-hidden="true">${PIC[i.pic||i.id]}</svg>`;
const $=i=>document.getElementById(i),money=n=>'$'+n.toFixed(2);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
for(const i of ITEMS)if(i.offers.some(o=>o[4]))i.filters.Offer=['On sale'];
let st={q:'chicken',f:{},sort:'unit',needs:[],own:[],sel:null,paste:''};
try{const old=JSON.parse(localStorage.getItem('compare')||'{}');if(old.diet)old.needs=[old.diet];delete old.diet;Object.assign(st,old,{sel:null})}catch{}

// ---------- Search ----------
const cols=()=>innerWidth>=1000?4:innerWidth>=640?3:2;
const WORDS=NEEDS.filter(n=>!n.allergy).map(n=>n.id);
// Read a search such as "halal boneless chicken" into an item, its filters and dietary needs.
function read(q){
 const all0=q.trim().toLowerCase().split(/\s+/).filter(Boolean),needs=all0.filter(w=>WORDS.includes(w)),words=all0.filter(w=>!WORDS.includes(w));
 if(!words.length)return {needs};
 const near=(w,v)=>w.length>2&&v.startsWith(w)||v.length>2&&w===v+'s';
 let best={needs},top=-1;
 for(const item of ITEMS){const f={};let score=0,ok=true,ws=words;
  // two-word choices first, so "extra lean" is not read as "lean"
  for(const [g,vs] of Object.entries(item.filters))for(const v of vs){const [a,b]=v.toLowerCase().split(' '),i=b?ws.findIndex((w,i)=>w===a&&ws[i+1]===b):-1;if(i>=0){f[g]=v;ws=ws.filter((_,j)=>j!==i&&j!==i+1)}}
  for(const w of ws){
   if(item.words.split(' ').some(x=>x===w||near(w,x)||near(x,w)&&x.length>3)){score+=item.words.split(' ').includes(w)||item.words.split(' ').includes(w.replace(/s$/,''))||item.words.split(' ').includes(w+'s')?1:.6;continue}
   const all=Object.entries(item.filters).flatMap(([g,vs])=>vs.map(v=>[g,v]));
   let hit=all.filter(([,v])=>v.toLowerCase()===w||v.toLowerCase()===w.replace(/s$/,''));
   if(!hit.length)hit=all.filter(([,v])=>v.toLowerCase().split(' ').some(x=>x===w||near(w,x)));
   if(!hit.length){ok=false;break}
   if(hit.length===1)f[hit[0][0]]=hit[0][1]}
  // on a tie, the item with the shortest word list is the closest match (butter, not peanut butter)
  if(ok){const name=item.name.toLowerCase();score+=.5/item.words.split(' ').length+(name===words.join(' ')?1:name.startsWith(words[0])?.2:0)+(item.extra?0:.5)}
  if(ok&&score>top){best={item,f,needs};top=score}}
 return best}
const fits=(o,f)=>Object.values(f).every(v=>!v||(v==='On sale'?o[4]>0:o[6].includes(v)));
const active=()=>Object.values(st.f).filter(Boolean);
const size=(n,u)=>u==='egg'?n+' eggs':u==='each'?(n===1?'1 piece':'Pack of '+n):n>=1000?+(n/1000).toFixed(2)+(u==='g'?' kg':' L'):n+' '+u;
const per=i=>i.unit==='egg'?'per egg':i.unit==='each'?'each':'per 100 '+i.unit;
const day=d=>new Date(d+'T12:00').toLocaleDateString('en-CA',{month:'short',day:'numeric'});
// Pack size, saying so when it is a usual weight or a size we worked out.
const sizeOf=o=>o.loose?`${o.amount===454?'454 g (1 lb)':'About '+size(o.amount,o.item.unit)}, sold by weight`:(o.about?'About ':'')+size(o.amount,o.item.unit);
// Product name, linked to the store's own page so people can check today's price.
const named=o=>(o.link?`<a target="_blank" rel="noopener" href="https://www.${esc(o.link)}">${esc(o.product)}</a>`:esc(o.product));
// Stores with no prices yet stay hidden. They appear on their own once prices.js has some.
const hasPrices=id=>ITEMS.some(i=>i.offers.some(o=>o[0]===id)),SHOPS=Object.entries(STORES).filter(([id])=>hasPrices(id));

// ---------- Dietary needs ----------
const picked=()=>[...NEEDS.filter(n=>st.needs.includes(n.id)),...st.own.map(ownNeed)];
// Needs a whole vegetable or plain plant food meets without a label. Allergies are never assumed.
const OBVIOUS={whole:NEEDS.filter(n=>!n.allergy).map(n=>n.id),plant:['vegetarian','vegan','pescatarian'],veg:['vegetarian','pescatarian']};
// Turn a row from prices.js into a named object, checked against the chosen needs.
function offer(item,[store,product,amount,price,old,tags,values,more={}]){
 const has=[...new Set([...item.has,...values.flatMap(v=>item.hasBy?.[v]||[]),...(more.has||[])])].filter(x=>x!=='wheat'||!tags.includes('gluten-free'));
 const clash=picked().filter(n=>n.avoid.some(x=>has.includes(x))||n.find?.test(item.name+' '+product));
 const ask=picked().filter(n=>!clash.includes(n)&&!n.plain&&!OBVIOUS[item.kind]?.includes(n.id)&&!n.says.some(x=>tags.includes(x)));
 return {...more,item,store,product,amount,price,old,tags,has,clash,ask,ok:!ask.length,unit:price/amount*(item.unit==='egg'||item.unit==='each'?1:100)}}
// how a need reads in "... not verified", such as halal or milk-free
const claim=n=>n.allergy?n.says[0]:n.label.toLowerCase();
const best=(a,b)=>a.ask.length-b.ask.length||a[st.sort]-b[st.sort];
const unsure=o=>o.ask.length>2?o.ask.length+' needs':o.ask.map(claim).join(', ');
const hiddenNote=list=>{if(!list.length)return '';const why=[...new Set(list.flatMap(o=>o.clash.flatMap(n=>n.find?.test(o.item.name+' '+o.product)?[n.one]:n.avoid.filter(x=>o.has.includes(x)))))];
 return `<p class="hint">Hidden: ${list.length} product${list.length>1?'s':''} that contain or mention ${why.join(' or ')}.</p>`};
const dietCell=o=>{const bad=NEEDS.filter(n=>n.allergy&&n.avoid.some(x=>o.has.includes(x))).map(n=>n.label.toLowerCase());
 return (o.tags.length?`Name says ${o.tags.join(', ')}`:o.item.kind==='whole'?'Fresh produce':'Nothing stated')+(bad.length?`<div class="sub">May contain ${bad.join(', ')}</div>`:'')+(o.ask.length?`<div class="best">Not verified: ${o.ask.map(claim).join(', ')}</div>`:'')};
const maps=s=>{const [name,a,full]=STORES[s];return `<a class="go" target="_blank" rel="noopener" aria-label="Google Maps directions to ${esc(name)}" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(full+', '+a)}">Open in Google Maps</a>`};
const street=s=>STORES[s][1].replace(', Waterloo, ON','');
const pill=n=>`<label class="pill" for="n-${n.id}"><input type="checkbox" id="n-${n.id}" value="${n.id}">${n.label}</label>`;
$('diets').innerHTML=NEEDS.filter(n=>!n.allergy).map(pill).join('');
$('allergies').innerHTML=NEEDS.filter(n=>n.allergy).map(pill).join('');

// ---------- Compare an item ----------
let shown=null; // what the table is showing, so rewards.js can work out the saving
function drawCompare(){
 const {item}=read(st.q);
 $('filters').innerHTML='';
 $('picks').innerHTML=ITEMS.filter(i=>!i.extra).map(i=>`<button type="button" data-q="${i.name}" aria-pressed="${i===item}">${i.name}</button>`).join('');
 if(!item){$('title').textContent=st.q.trim()?`No match for “${st.q.trim()}”`:'What are you shopping for?';
  $('out').innerHTML=`<p class="empty">We have prices for ${ITEMS.length} everyday foods. Try a simpler word, like milk or onions.</p>`;return}
 for(const g in st.f)if(!item.filters[g]?.includes(st.f[g]))delete st.f[g];
 drawFilters(item);
 const all=item.offers.filter(o=>fits(o,st.f)).map(o=>offer(item,o)),hidden=all.filter(o=>o.clash.length),by={};
 for(const o of all.filter(o=>!o.clash.length).sort(best))by[o.store]??=o;
 const list=Object.values(by),n=cols();
 if(!list.length){$('title').textContent=hidden.length?`No ${item.name.toLowerCase()} fits your needs`:`No ${item.name.toLowerCase()} matches those filters`;
  $('out').innerHTML=hiddenNote(hidden)+`<p class="empty">${hidden.length?'Try another item, or change your profile.':'Set one filter back to Any, or clear them all.'}</p>`;return}
 if(!st.sel)st.sel=list.slice(0,n).map(o=>o.store);
 let show=list.filter(o=>st.sel.slice(0,n).includes(o.store));if(!show.length)show=list.slice(0,n);
 $('title').textContent=`${item.name} at ${list.length} store${list.length>1?'s':''}`;
 shown={item,list};
 const max=Math.max(...list.map(o=>o.unit)),win=list[0];
 const row=(name,f)=>`<tbody><tr><th colspan="${show.length}" scope="rowgroup">${name}</th></tr><tr>${show.map(o=>`<td>${f(o)}</td>`).join('')}</tr></tbody>`;
 $('out').innerHTML=hiddenNote(hidden)+
 `<p class="hint">${list.length>1?`Choose up to ${n} stores to compare. Best deal comes first.`:'Only one store has a match.'}</p><div id="store-picks">${list.map(o=>`<button type="button" id="s-${o.store}" data-s="${o.store}" aria-pressed="${show.includes(o)}">${esc(STORES[o.store][0])}<span>${st.sort==='unit'?money(o.unit)+' '+per(item):money(o.price)}${o.ok?'':', '+unsure(o)+' not verified'}</span></button>`).join('')}</div>
 <table class="cmp"><thead><tr>${show.map(o=>`<th scope="col">${picture(item)}${esc(STORES[o.store][0])}</th>`).join('')}</tr></thead>`+
 row('Shelf price',o=>`<div class="big">${money(o.price)}</div>${o===win?`<div class="best">${o.ok?'Best deal':'Best deal, but check the label'}</div>`:''}<div class="sub">${o.old?`On sale, was <s>${money(o.old)}</s>`:'Regular price'}${o.date?`<br>Seen ${day(o.date)}`:''}</div>`)+
 row('Unit price',o=>`<strong>${money(o.unit)}</strong> ${per(item)}<span class="track ${o===win?'win':''}"><i style="width:${o.unit/max*100}%"></i></span>`)+
 row('What you get',o=>`${named(o)}<div class="sub">${sizeOf(o)}</div>`)+
 row('Dietary info',dietCell)+
 row('Get there',o=>street(o.store)+maps(o.store)+`<button type="button" class="got" data-buy="${o.store}">I bought this</button>`)+'</table>'}
// One menu per filter. Choices that would leave no results are greyed out.
function drawFilters(item){
 $('filters').innerHTML=!Object.keys(item.filters).length?'':Object.entries(item.filters).map(([g,vs])=>`<label for="f-${g}">${g}<select id="f-${g}" data-g="${g}"><option value="">Any</option>${vs.map(v=>`<option${st.f[g]===v?' selected':''}${item.offers.some(o=>fits(o,{...st.f,[g]:v}))?'':' disabled'}>${v}</option>`).join('')}</select></label>`).join('')+`<button type="button" id="clear"${active().length?'':' disabled'}>Clear filters</button>`}

// ---------- Browse a store ----------
const BOX={n:43.522,s:43.442,w:-80.62,e:-80.475};
const spot=(lat,lng)=>`left:${(lng-BOX.w)/(BOX.e-BOX.w)*100}%;top:${(BOX.n-lat)/(BOX.n-BOX.s)*100}%`;
const PLACES=[['UW',43.4723,-80.5449],['Laurier',43.4735,-80.5275]];
const current=()=>{const m=location.hash.match(/^#store-(\w+)$/);return m&&SHOPS.some(([id])=>id===m[1])?m[1]:null};
let gmap=null;
function drawStores(){
 const now=current();
 if(!gmap)$('map').innerHTML=PLACES.map(([n,a,b])=>`<span class="place" style="${spot(a,b)}">${n}</span>`).join('')+
  SHOPS.map(([id,s])=>`<a class="pin" href="#store-${id}" style="${spot(s[3],s[4])}"${id===now?' aria-current="true"':''}><svg viewBox="0 0 24 32" aria-hidden="true"><path d="M12 0a12 12 0 0 0-12 12c0 8 12 20 12 20s12-12 12-20A12 12 0 0 0 12 0z"/><circle cx="12" cy="12" r="4.5"/></svg><b>${esc(s[0])}</b></a>`).join('');
 const count=id=>ITEMS.flatMap(i=>i.offers.filter(o=>o[0]===id).map(o=>offer(i,o))).filter(o=>!o.clash.length).length;
 $('list').innerHTML=SHOPS.map(([id,s])=>`<a href="#store-${id}"${id===now?' aria-current="true"':''}><b>${esc(s[0])}</b><span>${street(id)}, ${count(id)} products</span></a>`).join('');
 if(!now){$('store').innerHTML='<p class="empty">Tap a store on the map or in the list to see its prices.</p>';return}
 const all=ITEMS.flatMap(i=>i.offers.filter(o=>o[0]===now).map(o=>offer(i,o))),show=all.filter(o=>!o.clash.length);
 $('store').innerHTML=`<div class="bar"><div><h2 id="storename" tabindex="-1">${esc(STORES[now][0])} prices</h2><p>${street(now)}</p></div>${maps(now)}</div>`+hiddenNote(all.filter(o=>o.clash.length))+
 (show.length?`<table class="goods"><thead><tr><th scope="col">Product</th><th scope="col">Price</th><th scope="col">Dietary info</th></tr></thead>${ITEMS.map(i=>{const rows=show.filter(o=>o.item===i).sort(best);return rows.length?`<tbody><tr><th colspan="3" scope="rowgroup"><a href="#compare" data-q="${i.name}">${i.name}<span>Compare stores</span></a></th></tr>${rows.map(o=>`<tr><td>${named(o)}<div class="sub">${sizeOf(o)}</div></td><td><strong>${money(o.price)}</strong>${o.old?` <s class="sub">${money(o.old)}</s>`:''}<div class="sub">${money(o.unit)} ${per(i)}</div></td><td>${dietCell(o)}</td></tr>`).join('')}</tbody>`:''}).join('')}</table>`:'<p class="empty">Nothing listed at this store fits your needs.</p>')}
// The real Google map loads only when config.js has a key. It never asks for the visitor's location.
function loadGoogle(){
 if(!GOOGLE_MAPS_KEY||gmap||document.getElementById('gmaps'))return;
 window.gm_authFailure=()=>{gmap=null;$('map').className='';$('mapnote').hidden=false;drawStores()};
 window.startMap=()=>{$('map').className='google';$('mapnote').hidden=true;$('map').innerHTML='';
  gmap=new google.maps.Map($('map'),{center:{lat:43.479,lng:-80.543},zoom:12,mapId:'DEMO_MAP_ID',streetViewControl:false,mapTypeControl:false});
  for(const [id,s] of SHOPS){const pin=new google.maps.marker.AdvancedMarkerElement({map:gmap,position:{lat:s[3],lng:s[4]},title:s[0],gmpClickable:true});
   pin.addEventListener('gmp-click',()=>{location.hash='store-'+id})}};
 const tag=document.createElement('script');tag.id='gmaps';tag.async=true;
 tag.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(GOOGLE_MAPS_KEY)+'&libraries=marker&loading=async&callback=startMap';
 document.head.append(tag)}
