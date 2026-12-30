// Suggestions box, opened from the bottom of every page or from Profile.
// On the real site cloud.js sends it to a private table. Only the words are kept, not who wrote them.
const SUGGEST_KINDS={idea:"What would you like Thymely to do?",problem:"What went wrong, and on which page?",recipe:"Which dish should we add?"};
const suggestKind=()=>$('suggest-form').querySelector('[name=suggest-kind]:checked').value;
function openSuggest(){$('suggest-bad').textContent='';$('suggest-text').placeholder=SUGGEST_KINDS[suggestKind()];$('suggest').showModal();$('suggest-text').focus()}
document.addEventListener('click',e=>{if(e.target.closest('[data-suggest]'))openSuggest()});
$('suggest-form').addEventListener('change',e=>{if(e.target.name==='suggest-kind')$('suggest-text').placeholder=SUGGEST_KINDS[suggestKind()]});
$('suggest-close').addEventListener('click',()=>$('suggest').close());
$('suggest').addEventListener('click',e=>{if(e.target===$('suggest'))$('suggest').close()});
$('suggest-form').addEventListener('submit',async e=>{e.preventDefault();
 const box=$('suggest-text'),words=box.value.trim(),send=$('suggest-send');
 if(words.length<3){$('suggest-bad').textContent='Write a few words first.';box.focus();return}
 if(!live){$('suggest-bad').textContent='This is a preview, so suggestions aren\'t sent yet. They will be once Thymely is online.';return}
 send.disabled=true;$('suggest-bad').textContent='';
 try{await live.suggest(suggestKind(),words);box.value='';$('suggest').close();say('Thank you! Your suggestion was sent.')}
 catch(x){$('suggest-bad').textContent=/too many/.test(x?.message)?'We got a lot of suggestions today. Please try again tomorrow.':'That didn\'t send. Your words are still here, so check your connection and try again.'} // keep what they wrote
 finally{send.disabled=false}});
