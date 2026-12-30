// Weekly grocery budget, shown above the shopping list. Weeks start on Monday. Saved only in this browser.
let budget={limit:null,week:'',spent:0};
try{Object.assign(budget,JSON.parse(localStorage.getItem('budget')||'{}'))}catch{}
const monday=()=>dayAt(-((new Date().getDay()+6)%7));
const spentNow=()=>budget.week===monday()?budget.spent:0; // a new week starts at zero
const cents=x=>Math.round(x*100)/100;
function setBudget(b){budget={...budget,week:monday(),spent:spentNow(),...b};store('budget',budget)}
// Counts something you bought. Does nothing until a budget is set.
function addSpend(x){if(budget.limit&&x)setBudget({spent:Math.max(0,cents(spentNow()+x))})}
// What is left after what you spent and what is still on your list, at the lowest price for each thing
function budgetNow(keys){const list=cents(keys.reduce((t,k)=>t+(lowest(k)??0),0)),spent=spentNow();
 return {list,spent,left:cents(budget.limit-spent-list),none:keys.filter(k=>lowest(k)===null).length+basket.filter(b=>b.t).length}}
function drawBudget(keys){
 if(!budget.limit){$('budget').innerHTML=`<form class="budget ask" id="budget-set"><div><h2>Weekly budget</h2><p class="sub">See how much is left as you build your list.</p></div><label for="budget-first">Amount in $<input id="budget-first" type="number" inputmode="decimal" min="1" max="2000" step="any" placeholder="50"></label><button class="main">Set budget</button></form>`;return}
 const {list,spent,left,none}=budgetNow(keys),part=x=>Math.min(100,x/budget.limit*100),top=keys.filter(k=>lowest(k)!==null).sort((a,b)=>lowest(b)-lowest(a))[0];
 $('budget').innerHTML=`<div class="budget"><p>${left<0?'Over your budget by':list?'Left after you buy your list':'Left this week'}</p><strong class="big">${money(Math.abs(left))}</strong>
 <span class="track two" aria-hidden="true"><i style="width:${part(spent)}%"></i><i class="soon-spent" style="width:${Math.max(0,Math.min(100-part(spent),part(list)))}%"></i></span>
 <p>${money(spent)} spent, about ${money(list)} still on your list.${none?` ${none} thing${none>1?'s have':' has'} no price, so ${none>1?'they are':'it is'} not counted.`:''}${left<0&&top?` Your priciest item is ${FOODS[top][0].toLowerCase()}, from ${money(lowest(top))}.`:''}</p>
 <div class="ctl"><label for="budget-limit">Weekly budget in $<input id="budget-limit" type="number" inputmode="decimal" min="0" max="2000" step="any" value="${budget.limit}"></label><label for="budget-spent">Spent so far in $<input id="budget-spent" type="number" inputmode="decimal" min="0" max="9999" step="any" value="${spent}"></label></div>
 <p class="sub">Ticking something off adds its lowest listed price. After you shop, type the total from your receipt instead. It starts again every Monday.</p></div>`}
const typedMoney=(el,most)=>{const x=cents(+el.value);return el.value!==''&&x>=0?Math.min(most,x):null};
$('budget').addEventListener('submit',e=>{e.preventDefault();const x=typedMoney($('budget-first'),2000);if(!x){$('budget-first').focus();return}setBudget({limit:x});draw();$('budget-limit').focus()});
$('budget').addEventListener('change',e=>{const id=e.target.id;if(id!=='budget-limit'&&id!=='budget-spent')return;
 const x=typedMoney(e.target,id==='budget-limit'?2000:9999),before=budget;
 if(id==='budget-spent')setBudget({spent:x??0});
 else if(x)setBudget({limit:x});
 else{budget={limit:null,week:'',spent:0};store('budget',budget);draw();say('Budget removed.',()=>{budget=before;store('budget',budget);draw();say('Put back.')});return}
 draw()}); // an empty or zero budget turns it off
