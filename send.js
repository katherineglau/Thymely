// "Send to a friend": turns a recipe into a plain message that works in any chat, even if the friend doesn't have the app.
// It never includes anything from your profile, such as your diet or allergies.
const APP_LINK=location.hostname.endsWith('.github.io')?location.origin+location.pathname:''; // previews are private, so a link to one would not open
// Recipes saved from other websites belong to those sites, so we only send the name and the link.
const canSend=r=>!r.saved||!!web(r.link);
function recipeMessage(r){
 if(r.saved)return `${r.name}\n${web(r.link)}`;
 const items=r.ingredients.map(([k,much])=>'- '+(r.auto?much:`${FOODS[k][0]}: ${much}`)),serves=r.wiki?r.serves:'2';
 return [r.name,`${r.about?'About ':''}${time(r.mins)}${serves?', serves '+serves:''}. ${r.gear.length?"You'll use: "+gearText(r):'No cooking needed'}.`,'','Ingredients',...items,'','Steps',...r.steps.map((s,i)=>`${i+1}. ${s}`),'',
  ...(heat(r)?[plain(heat(r)),'']:[]),'Have an allergy? Check every label first.',
  ...(r.wiki?[`Adapted from Wikibooks contributors, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/): https://en.wikibooks.org/wiki/Cookbook:${r.page}`]:[]),
  APP_LINK?`Open it in Thymely: ${APP_LINK}#recipe-${r.id}`:'Sent from Thymely'].join('\n')}
let sending=null;
function openSend(r){
 sending=r;const text=recipeMessage(r);
 $('send-title').textContent=`Send ${r.name}`;$('send-text').value=text;$('send-note').textContent='';
 $('send-share').hidden=!navigator.share;$('send-whatsapp').href='https://wa.me/?text='+encodeURIComponent(text);
 $('send').showModal();$('send-text').scrollTop=0}
$('recipe').addEventListener('click',e=>{const b=e.target.closest('[data-send]');if(b)openSend(recipeById(b.dataset.send))});
// People can edit the message before it goes.
$('send-text').addEventListener('input',()=>{$('send-whatsapp').href='https://wa.me/?text='+encodeURIComponent($('send-text').value)});
$('send-share').addEventListener('click',async()=>{
 try{await navigator.share({title:sending.name,text:$('send-text').value});$('send').close()}
 catch(e){if(e.name!=='AbortError')$('send-note').textContent="That didn't open here. Copy the message instead."}}); // AbortError: they changed their mind
$('send-copy').addEventListener('click',async()=>{
 const box=$('send-text');let done=false;
 try{await navigator.clipboard.writeText(box.value);done=true}catch{box.focus();box.select();try{done=document.execCommand('copy')}catch{}}
 $('send-note').textContent=done?'Copied. Paste it into any chat.':'Select the message above and copy it.'});
$('send-close').addEventListener('click',()=>$('send').close());
$('send').addEventListener('click',e=>{if(e.target===$('send'))$('send').close()});
$('send').addEventListener('close',()=>$('recipe').querySelector('[data-send]')?.focus());
