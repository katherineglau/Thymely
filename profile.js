// The profile: nickname, dietary needs (kept in st.needs) and kitchen equipment.
// It is saved only in this browser. Nothing is sent anywhere.
const NEW_PROFILE=()=>({name:'',gear:null,done:false,only:false,colour:'picnic',agreed:''}); // agreed = the day they ticked "I understand"
const settingUp=()=>!profile.done||!profile.agreed;
let profile=NEW_PROFILE(),step=1;
try{Object.assign(profile,JSON.parse(localStorage.getItem('profile')||'{}'))}catch{}
const saveProfile=()=>{try{localStorage.setItem('profile',JSON.stringify(profile))}catch{}};
$('gear').innerHTML=Object.entries(GEAR).map(([k,n])=>`<label class="pill" for="g-${k}"><input type="checkbox" id="g-${k}" value="${k}">${n}</label>`).join('');

// The colour theme. The colours themselves are in style.css.
const COLOURS={picnic:['Picnic',92,1],matcha:['Matcha',126,1],berry:['Berry',2,.8],blueberry:['Blueberry',285,.8],oat:['Oat',75,.36]};
const paint=()=>{document.documentElement.dataset.colour=COLOURS[profile.colour]?profile.colour:'picnic'};
paint();
$('colours').innerHTML=Object.entries(COLOURS).map(([k,[n,h,c]])=>`<label for="k-${k}"><input type="radio" name="colour" id="k-${k}" value="${k}"><i style="--h:${h};--c:${c}"></i>${n}</label>`).join('');
$('colours').addEventListener('change',e=>{profile.colour=e.target.value;saveProfile();paint()});

// The first visit shows one step at a time. After that, everything is on one page.
function drawProfile(){
 const setup=settingUp(),back=profile.done; // back: set up before this step existed, so only the last step is left
 if(back&&setup)step=4;
 document.querySelectorAll('.step').forEach(d=>{d.hidden=setup?+d.dataset.step!==step:d.dataset.step==='4'});
 $('step-now').hidden=$('setup-buttons').hidden=!setup;$('step-now').textContent=`Step ${step} of 4`;if(back)$('step-now').hidden=true;
 $('agreed').hidden=setup;$('agreed-on').textContent=profile.agreed?'On '+asDate(profile.agreed).toLocaleDateString('en-CA',{month:'long',day:'numeric',year:'numeric'}):'';
 $('next').textContent=step<4?'Next':'Start';$('back').hidden=step===1||back;$('skip').hidden=step===4;$('privacy').hidden=setup&&step===4;
 $('colour-set').hidden=setup;$('k-'+document.documentElement.dataset.colour).checked=true;
 $('privacy').classList.toggle('brief',setup);$('erase').hidden=setup;
 drawOwn();
 if(document.activeElement!==$('nick'))$('nick').value=profile.name;
 for(const k in GEAR)$('g-'+k).checked=!!profile.gear?.includes(k)}
// Allergies people type in. Each becomes a need of its own (see needs.js).
function drawOwn(){
 $('own-list').innerHTML=st.own.map(w=>`<button type="button" class="own-pill" data-own="${esc(w)}" aria-label="Remove ${esc(w)}">${esc(w)}<span aria-hidden="true">×</span></button>`).join('')+(st.own.length?'<p class="sub">We look for these words in product names, ingredients and steps. We can\'t see full ingredient lists, so read every label.</p>':'')}
function addOwn(){
 const words=$('own-q').value.toLowerCase().split(/[,;\n]| and /).map(w=>w.replace(/[^\p{L}\p{N} '-]/gu,'').replace(/\s+/g,' ').trim()).filter(Boolean),told=[];
 $('own-q').value='';if(!words.length)return;
 for(const w of words){const s=single(w),same=SAME.filter(([x])=>x.test(s)).map(x=>x[1]);
  if(same.length){st.needs=[...new Set([...st.needs,...same])];told.push(`We ticked ${same.map(id=>NEEDS.find(n=>n.id===id).label).join(' and ')} for "${w}".`);continue}
  if(s.length<3){told.push(`"${w}" is too short to search for.`);continue}
  if(st.own.some(o=>single(o)===s)){told.push(`"${w}" is already added.`);continue}
  if(st.own.length>=20){told.push('You can add up to 20.');break}
  st.own=[...st.own,w];const n=ownNeed(w),recipes=RECIPES.filter(r=>n.find.test(wordsOf(r))||n.avoid.some(x=>contains(r).includes(x))).length,goods=ITEMS.reduce((t,i)=>t+i.offers.filter(o=>offer(i,o).clash.some(c=>c.id===n.id)).length,0);
  told.push(recipes+goods?`"${w}" added. That hides ${recipes} recipe${recipes===1?'':'s'} and ${goods} product${goods===1?'':'s'}.`:`"${w}" added, but nothing in the app mentions it right now. Check the spelling.`)}
 st.sel=null;sync();save();$('own-note').textContent=told.join(' ')}
$('own-add').addEventListener('click',()=>{addOwn();$('own-q').focus()});
$('own-q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addOwn()}});
addEventListener('hashchange',()=>{if($('own-q').value.trim())addOwn()}); // typed but never pressed Add
$('own-list').addEventListener('click',e=>{const b=e.target.closest('[data-own]');if(!b)return;const w=b.dataset.own;st.own=st.own.filter(x=>x!==w);st.sel=null;sync();save();$('own-note').textContent=`"${w}" removed.`;$('own-q').focus()});
$('nick').addEventListener('input',e=>{profile.name=e.target.value.trim();saveProfile()});
$('gear').addEventListener('change',()=>{const on=Object.keys(GEAR).filter(k=>$('g-'+k).checked);profile.gear=on.length?on:null;saveProfile()});
const finish=()=>{
 if(!$('agree').checked){$('agree-note').textContent='Please tick the box to continue.';$('agree').focus();return}
 $('own-note').textContent=$('agree-note').textContent='';$('agree').checked=false;profile.agreed=dayAt(0);profile.done=true;step=1;saveProfile();if(location.hash==='#home'||recipeNow())draw();else location.hash='home'};
$('next').addEventListener('click',()=>{if($('own-q').value.trim()){addOwn();return} // show what the word hid before moving on
 if(step<4){step++;draw();scrollTo(0,0)}else finish()});
$('back').addEventListener('click',()=>{step--;draw()});
// Skipping passes over the questions, but never the last step.
$('skip').addEventListener('click',()=>{if($('own-q').value.trim())addOwn();step=4;draw();scrollTo(0,0)});
$('agree').addEventListener('change',()=>{$('agree-note').textContent=''});
// Erase needs two presses, so nobody does it by accident.
$('erase').addEventListener('click',e=>{
 if(!e.target.dataset.sure){e.target.dataset.sure='1';e.target.textContent='Press again to erase your profile, plan, food log, budget, badges, recipes and posts';return}
 delete e.target.dataset.sure;e.target.textContent='Erase everything';
 try{for(const k of['compare','profile','rewards','pantry','my-recipes','plan','goals','eaten','my-foods','basket','social','faves','budget'])localStorage.removeItem(k)}catch{}
 st={q:'chicken',f:{},sort:'unit',needs:[],own:[],sel:null,paste:''};profile=NEW_PROFILE();paint();log={deals:[],cooked:[],cleaned:0};pantry=[];mine=[];plan=[];basket=[];faves=[];budget={limit:null,week:'',spent:0};most=null;$('most').value='';social=NEW_SOCIAL();live?.leave();held=null;step=1;goals=newGoals();eaten=[];myFoods=[];goalDay=dayAt(0);$('food-q').value='';$('own-q').value=$('own-note').textContent='';$('calc').reset();$('calc-out').textContent='';
 sync();save();say('Everything on this device was erased.')});
