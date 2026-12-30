// Switches between the tabs, listens for clicks and typing, and starts the app. Loads last.
// The part after # in the address says which tab is open.
const GROUPS={home:[['home','Home']],cook:[['recipes','Recipes'],['plan','Meal prep'],['saved','Saved']],shop:[['compare','Prices'],['stores','Stores'],['list','Shopping list']],goals:[['goals','Today'],['targets','My goals']],friends:[['feed','Feed'],['friends','My friends']],you:[['profile','Profile'],['rewards','Savings and badges']]};
const VIEWS=Object.values(GROUPS).flat().map(v=>v[0]),groupOf=v=>Object.keys(GROUPS).find(g=>GROUPS[g].some(x=>x[0]===v));
const tab=()=>{const h=location.hash.slice(1);
 if(!profile.agreed||!profile.done&&!h)return 'profile';
 return h==='stores'||current()?'stores':recipeNow()?'recipes':VIEWS.includes(h)?h:'home'};
const HEADINGS={plan:'Meal prep',saved:'Saved recipes',list:'Shopping list',goals:'What you ate',targets:'My goals',feed:'What friends cooked',friends:'My friends',compare:'Compare prices',stores:'Stores',rewards:'Savings and badges',profile:'Your profile'};
let cameFrom='recipes',openGroup='',openPage='';
function draw(){
 try{localStorage.setItem('compare',JSON.stringify({...st,sel:null,paste:''}))}catch{}
 const t=tab(),setup=t==='profile'&&settingUp();
 for(const v of VIEWS)$(v+'-view').hidden=v!==t;
 if(!recipeNow())cameFrom=t;
 // Tabs are groups. Each one remembers the page you last opened inside it. Pressing the open tab goes back to its first page.
 const group=groupOf(t);if(openGroup&&openGroup!==group)$('tab-'+openGroup).href='#'+openPage;
 openGroup=group;openPage=t;$('tab-'+group).href='#'+GROUPS[group][0][0];
 for(const g in GROUPS)$('tab-'+g).toggleAttribute('aria-current',g===group);
 $('tab-you').hidden=setup;$('subtabs').hidden=setup||GROUPS[group].length<2||!!(t==='recipes'&&recipeNow());
 $('subtabs').innerHTML=GROUPS[group].map(([v,n])=>`<a href="#${v}"${v===t?' aria-current="page"':''}>${n}</a>`).join('');
 $('heading').textContent=t==='home'?`${new Date().getHours()<4||new Date().getHours()>16?'Good evening':new Date().getHours()<12?'Good morning':'Good afternoon'}${profile.name?', '+profile.name:''}`:setup?'Welcome to Thymely':t==='recipes'?(recipeNow()?'Time to cook':'Find a recipe'):HEADINGS[t];
 $('search').hidden=t!=='compare';$('tabs').hidden=setup;$('sample').hidden=!(group==='shop'||t==='rewards'||t==='recipes'&&recipeNow()); // only where prices show;
 $('note').hidden=group==='goals'||group==='friends'||group==='home'||t==='rewards';$('fit').hidden=group==='goals'||group==='friends'||group==='home'||group==='you'||['plan','saved','list'].includes(t);
 const p=picked().map(n=>n.allergy?n.one+' allergy':n.label.toLowerCase());
 $('fit-text').textContent=p.length?'Filtering for: '+p.join(', ')+'.':'No diet or allergies set.';$('fit').querySelector('a').textContent=p.length?'Change':'Add yours';
 if(t==='home')drawHome();else if(t==='stores'){loadGoogle();drawStores()}else if(t==='recipes')drawRecipes();else if(t==='plan')drawPlan();else if(t==='saved')drawMine();else if(t==='list')drawShopping();else if(t==='goals')drawGoals();else if(t==='targets')drawTargets();else if(t==='feed')drawFeed();else if(t==='friends')drawPeople();else if(t==='rewards')drawRewards();else if(t==='profile')drawProfile();else{drawCompare();const on=Object.values(st.f);$('refine').hidden=!on.length&&!$('filters').innerHTML;$('refine-now').textContent=[...on,$('sort').selectedOptions[0].text].join(', ')}}
const sync=()=>{for(const k of['q','sort'])$(k).value=st[k];$('paste').value=st.paste;for(const n of NEEDS)$('n-'+n.id).checked=st.needs.includes(n.id);draw()};
const setFilter=f=>{st.q=read(st.q).item.name;st.f=f;st.sel=null;sync();save()};
const hot=window.claude?.hot,save=()=>hot?.snapshot(()=>st);
$('q').addEventListener('input',e=>{st.q=e.target.value;const got=read(st.q);st.f=got.f||{};st.needs=[...new Set([...st.needs,...got.needs])];for(const n of NEEDS)$('n-'+n.id).checked=st.needs.includes(n.id);st.sel=null;draw();save()});
$('sort').addEventListener('change',e=>{st.sort=e.target.value;st.sel=null;draw();save()});
$('profile-view').addEventListener('change',e=>{if(!e.target.id.startsWith('n-'))return;st.needs=NEEDS.filter(n=>$('n-'+n.id).checked).map(n=>n.id);
 // a dietary word left in the search box would otherwise switch the need back on
 st.q=st.q.split(/\s+/).filter(w=>!WORDS.includes(w.toLowerCase())).join(' ');st.sel=null;sync();save()});
$('picks').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.q=b.dataset.q;st.f={};st.sel=null;sync();save();$('picks').querySelector('[aria-pressed=true]')?.focus()});
$('filters').addEventListener('change',e=>{const g=e.target.dataset.g;setFilter({...st.f,[g]:e.target.value});$('f-'+g).focus()});
$('filters').addEventListener('click',e=>{if(e.target.id==='clear'){setFilter({});$('filters').querySelector('select').focus()}});
$('store').addEventListener('click',e=>{const a=e.target.closest('a[data-q]');if(!a)return;st.q=a.dataset.q;st.f={};st.sel=null;sync();save()});
$('out').addEventListener('click',e=>{const buy=e.target.closest('[data-buy]');if(buy){logDeal(buy.dataset.buy);return}
 const b=e.target.closest('[data-s]');if(!b)return;const s=b.dataset.s;
 st.sel=[...$('store-picks').querySelectorAll('[aria-pressed=true]')].map(x=>x.dataset.s);
 if(st.sel.includes(s)){if(st.sel.length>1)st.sel=st.sel.filter(x=>x!==s)}else st.sel=[...st.sel,s].slice(-cols());
 draw();save();$('s-'+s).focus()});
addEventListener('hashchange',()=>{draw();if(groupOf(tab())==='friends')live?.load();if(current()){$('store').scrollIntoView({block:'start'});$('storename')?.focus({preventScroll:true})}else{scrollTo(0,0);if(recipeNow())$('recipe-title')?.focus({preventScroll:true})}});
let was=cols();addEventListener('resize',()=>{if(cols()!==was){was=cols();st.sel=null;draw()}});
$('sample').textContent=`Toronto prices from ${day(PRICE_DATE)}. Waterloo may differ.`;
$('sheet-date').textContent=`Toronto pickup prices from ${day(PRICE_DATE)}`;
for(const i of ITEMS)$('items').append(new Option(i.name));
const start=d=>{Object.assign(st,d||{});if(!Array.isArray(st.own))st.own=[];sync()};
hot?.ready?hot.ready(start):start(hot?.data);
