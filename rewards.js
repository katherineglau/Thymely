// Savings total and badges. Everything here is saved only in this browser.
let log={deals:[],cooked:[],cleaned:0};
try{Object.assign(log,JSON.parse(localStorage.getItem('rewards')||'{}'))}catch{}
const keep=()=>{try{localStorage.setItem('rewards',JSON.stringify(log))}catch{}};
const sum=a=>a.reduce((t,d)=>t+d.saved,0);
// Terms: Winter is January to April, Spring is May to August, Fall is September to December.
const term=t=>{const d=new Date(t);return ['Winter','Spring','Fall'][Math.floor(d.getMonth()/4)]+' '+d.getFullYear()};
const thisTerm=()=>log.deals.filter(d=>term(d.time)===term(Date.now()));

// [name, how to earn it, progress so far, goal]
const BADGES=[
 ['First find','Log your first deal',()=>log.deals.length,1],
 ['Label reader','Choose the best unit price when another shelf price was lower',()=>log.deals.filter(d=>d.smart).length,1],
 ['Explorer','Find deals at 3 different stores',()=>new Set(log.deals.map(d=>d.store)).size,3],
 ['Ten saved','Save $10 in total',()=>Math.floor(sum(log.deals)),10],
 ['Pantry hero','Cook a recipe without buying anything',()=>log.cooked.filter(c=>c.all).length,1],
 ['Five dishes','Cook 5 different recipes',()=>new Set(log.cooked.map(c=>c.id)).size,5]];
// A short name for each badge, used when friends can see it
const badgeId=n=>n.toLowerCase().replace(' ','-');
const earned=()=>BADGES.filter(b=>b[2]()>=b[3]).map(b=>b[0]);

let undo=null,timer;
function say(text,back){undo=back;$('toast-text').textContent=text;$('toast-undo').hidden=!back;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>{$('toast').hidden=true},8000)}
// Add something, then announce it along with any badge it earned.
function record(list,entry,text,back){
 const before=earned();list.push(entry);keep();
 const won=earned().filter(b=>!before.includes(b));
 draw();say(text+(won.length?` New badge: ${won.join(', ')}.`:''),()=>{list.splice(list.indexOf(entry),1);keep();back?.();draw();say('Removed.')})}
// Saving = what this much would cost at the average unit price, minus what you paid.
// It only averages products that fit your diet equally well, so halal is compared with halal.
function logDeal(store){
 const {item,list}=shown,o=list.find(x=>x.store===store),peers=list.filter(x=>x.ask.length===o.ask.length),average=peers.reduce((t,x)=>t+x.unit,0)/peers.length;
 const saved=Math.max(0,Math.round((average/o.unit-1)*o.price*100)/100),lowest=o===list[0];
 addSpend(o.price);
 record(log.deals,{time:Date.now(),item:item.name,product:o.product,store,price:o.price,saved,best:lowest,smart:lowest&&st.sort==='unit'&&list.some(x=>x.price<o.price)},
  saved?`Saved ${money(saved)} on ${item.name.toLowerCase()}.`:`Logged. This one was not cheaper than average.`,()=>addSpend(-o.price))}
$('toast-undo').addEventListener('click',()=>undo?.());

function drawRewards(){
 const total=sum(thisTerm()),have=earned(),deals=log.deals.map((d,i)=>({...d,i})).reverse();
 $('rewards-view').innerHTML=`<div class="saved"><p>Saved in ${term(Date.now())}</p><strong>${money(total)}</strong><p>${total>=2?`That's about ${Math.floor(total/2)} coffee${total>=4?'s':''} at $2 each.`:'Find an item, then press "I bought this" to start your total.'}</p></div>
 <h2>Badges <span class="sub">${have.length} of ${BADGES.length}</span></h2><p><a href="#friends">Show them to your friends</a></p>
 <ul class="badges">${BADGES.map(([n,how,at,goal])=>{const got=have.includes(n);return `<li class="${got?'got-it':''}"><div class="sticker"><b>${n}</b></div><p>${how}</p><p class="sub">${got?'Earned':`${Math.min(at(),goal)} of ${goal}`}</p></li>`}).join('')}</ul>
 <h2>Your deals</h2>${deals.length?`<ul class="deals">${deals.map(d=>`<li><div><strong>${esc(d.product)}</strong><div class="sub">${esc(STORES[d.store]?.[0]||'')}, ${money(d.price)}, ${new Date(d.time).toLocaleDateString('en-CA',{month:'short',day:'numeric'})}</div></div><b>${money(d.saved)}</b><button type="button" data-drop="${d.i}" aria-label="Remove ${esc(d.product)}">Remove</button></li>`).join('')}</ul>`:'<p class="empty">No deals yet. <a href="#compare">Compare an item</a> to find your first.</p>'}
 <p class="note">Savings compare what you paid with the average unit price of products that fit your diet equally well. Your total and badges are saved only in this browser, so clearing its data removes them.</p>`}
$('rewards-view').addEventListener('click',e=>{const b=e.target.closest('[data-drop]');if(!b)return;const i=+b.dataset.drop,[d]=log.deals.splice(i,1);keep();draw();say('Deal removed.',()=>{log.deals.splice(i,0,d);keep();draw();say('Put back.')})});
