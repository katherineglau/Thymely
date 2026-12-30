// Friends tab: a feed of meal photos with likes, comments and tags.
// With no Supabase address in config.js this is a PREVIEW: the friends are made up, and what you add stays in this browser.
// With one, cloud.js signs people in, fills PEOPLE, SAMPLES and social from the database, and handles every change.
let live=null; // set by cloud.js
// Stand-in photos for the made-up friends: the same dish drawings as the recipe pages, on a linen cloth.
const DISHES=Object.fromEntries(['chili','rice','pasta'].map((k,i)=>[k,`<svg viewBox="0 0 160 112" role="img" preserveAspectRatio="xMidYMid slice"><rect width="160" height="112" fill="${['#f3e6c4','#dfe5cb','#f6dcd5'][i]}"/><path d="M0 14h160M0 98h160M10 0v112M152 0v112" stroke="#fffdf6" stroke-width="2.500"/>${dishArt(RECIPES.find(r=>r.id===['beef-chili','egg-fried-rice','tomato-pasta'][i]))}</svg>`]));
let PEOPLE={maya:['Maya','#c8372b',4,3,['first-find','explorer','five-dishes']],dev:['Dev','#23558c',2,5,['pantry-hero','ten-saved']],jo:['Jo','#377529',1,1,[]],sam:['Sam','#7a4a9a',3,2,['first-find']]}; // made up: name, colour, meals this week, weeks in a row, badges they show
// Sample posts. `with` lists tagged people, and "me" is you.
let SAMPLES=[
 {id:'s1',by:'maya',when:'2 hours ago',dish:'chili',alt:'A bowl of beef chili with beans and sour cream',text:'Chili night! This should last me until Friday.',r:'beef-chili',with:['me','dev'],likes:['dev','jo'],talk:[{id:'c1',by:'dev',t:'I was there, can confirm it was great'},{id:'c2',by:'jo',t:'@Maya save me a bowl please'}]},
 {id:'s2',by:'dev',when:'Yesterday',dish:'rice',alt:'Fried rice with vegetables and a fried egg on top',text:'15 minutes and one pan. Exam season approved.',r:'egg-fried-rice',with:[],likes:['maya','sam','jo'],talk:[{id:'c3',by:'sam',t:'Making this tomorrow'}]},
 {id:'s3',by:'jo',when:'2 days ago',dish:'pasta',alt:'Spaghetti with tomato sauce and basil',text:'First time cooking for my roommate. Nobody complained.',r:'tomato-pasta',with:['sam'],likes:['sam'],talk:[]}];
const NEW_SOCIAL=()=>({posts:[],likes:[],talk:{},hidden:[],untagged:[],removed:[]});
let social=NEW_SOCIAL();
try{Object.assign(social,JSON.parse(localStorage.getItem('social')||'{}'))}catch{}
// Photos take space, so saving can fail. Then nothing changes and we say so.
function keepSocial(next){try{localStorage.setItem('social',JSON.stringify(next));social=next;return true}catch{say('This browser is out of space for photos. Delete an old post and try again.');return false}}
function socialChange(edit,text){const before=social,next=structuredClone(social);edit(next);if(!keepSocial(next))return false;drawSocial();if(text)say(text,()=>{keepSocial(before);drawSocial();say('Undone.')});return true}
const friends=()=>Object.keys(PEOPLE).filter(k=>!social.removed.includes(k));
const myName=()=>live?live.name():profile.name;
const nameOf=k=>k==='me'?'You':PEOPLE[k]?esc(PEOPLE[k][0]):'A friend';
const face2=k=>`<span class="who" style="background:${k==='me'?'#1f1a12':PEOPLE[k][1]}" aria-hidden="true">${k==='me'?esc([...(myName()||'You')][0].toUpperCase()):esc([...PEOPLE[k][0]][0].toUpperCase())}</span>`;
const feed=()=>{const all=[...social.posts,...SAMPLES].filter(p=>!social.hidden.includes(p.id)&&!social.removed.includes(p.by));return live?all.sort((a,b)=>b.time-a.time):all};
const taggedIn=p=>p.with.filter(k=>k==='me'?!social.untagged.includes(p.id):!social.removed.includes(k));
const talkOf=p=>[...(p.talk||[]),...(social.talk[p.id]||[])].filter(c=>!social.removed.includes(c.by));
const ago=t=>{const m=Math.floor((Date.now()-t)/6e4),d=daysApart(iso(new Date(t)),dayAt(0));return m<1?'Just now':m<60?`${m} min ago`:d<1?`${Math.floor(m/60)} hour${m<120?'':'s'} ago`:d===1?'Yesterday':`${d} days ago`};
const list2=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
// Turn "@Maya" into a highlighted name, only for people who exist. Everything else is plain text.
const withTags=t=>{const names=friends().map(k=>PEOPLE[k][0]).concat(myName()||[]).sort((a,b)=>b.length-a.length).map(n=>esc(n).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
 return names.length?esc(t).replace(new RegExp(`@(${names.join('|')})(?![\\w])`,'gi'),'<strong class="at">$&</strong>'):esc(t)};
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20C5 15 3 11.500 3 8.500 3 6 5 4 7.500 4 9.500 4 11 5 12 6.500 13 5 14.500 4 16.500 4 19 4 21 6 21 8.500c0 3-2 6.500-9 11.500z"/></svg>';

// ---------- Profiles and badges ----------
const nameButton=k=>PEOPLE[k]?`<button type="button" class="name" data-person="${k}">${nameOf(k)}</button>`:`<b>${nameOf(k)}</b>`;
const statOf=k=>live?`Shared ${PEOPLE[k][2]} meal${PEOPLE[k][2]===1?'':'s'} this week`:`Cooked ${PEOPLE[k][2]} time${PEOPLE[k][2]>1?'s':''} this week, ${PEOPLE[k][3]} week${PEOPLE[k][3]>1?'s':''} in a row`;
// Only badges the app knows are drawn, whatever the database sends.
const stickers=ids=>{const got=BADGES.filter(b=>ids.includes(badgeId(b[0])));return got.length?`<ul class="badges">${got.map(b=>`<li class="got-it"><div class="sticker"><b>${b[0]}</b></div><p>${b[1]}</p></li>`).join('')}</ul>`:''};
const badgeCount=k=>{const n=BADGES.filter(b=>(PEOPLE[k][4]||[]).includes(badgeId(b[0]))).length;return n?`, ${n} badge${n>1?'s':''}`:''};
function openPerson(k){
 const posts=feed().filter(p=>p.by===k);
 $('person-name').textContent=PEOPLE[k][0];
 $('person-body').innerHTML=`<div class="person-top">${face2(k)}<p>${statOf(k)}</p></div><h3>Badges</h3>${stickers(PEOPLE[k][4]||[])||'<p class="sub">No badges to show yet.</p>'}${posts.length?`<h3>Posts</h3><ul class="their">${posts.slice(0,5).map(p=>`<li><a href="#feed" data-post="${p.id}">${esc(p.text||'A photo')}<span class="sub">${p.time?ago(p.time):p.when}</span></a></li>`).join('')}</ul>`:''}`;
 $('person').showModal()}
document.addEventListener('click',e=>{const k=e.target.closest('[data-person]')?.dataset.person;if(k&&PEOPLE[k])openPerson(k)});
$('person-close').addEventListener('click',()=>$('person').close());
$('person').addEventListener('click',e=>{if(e.target===$('person')){$('person').close();return}
 const id=e.target.closest('[data-post]')?.dataset.post;if(!id)return;e.preventDefault();$('person').close();location.hash='feed';drawFeed();setTimeout(()=>$('post-'+id)?.scrollIntoView({block:'start'}),60)});
// Your own card: what friends see, and the switch that shows or hides your badges
function drawMe(){
 const ids=earned().map(badgeId),on=!!profile.showBadges;
 $('me-card').innerHTML=`<div class="person-top">${face2('me')}<div><b>${esc(myName()||'You')}</b><span class="sub">${on?live?'Friends can see your badges':'In the real version, friends could see your badges':'Your badges are private'}</span></div></div>
 <label class="switch" for="show-badges"><input type="checkbox" id="show-badges"${on?' checked':''}>Show my badges to friends</label>
 ${on?stickers(ids)||'<p class="sub">No badges yet. <a href="#rewards">See how to earn them</a></p>':''}`}
$('me-card').addEventListener('change',e=>{if(e.target.id!=='show-badges')return;profile.showBadges=e.target.checked;saveProfile();drawMe();$('show-badges').focus();live?.badges()});

function postHtml(p){
 const mineToo=p.by==='me',liked=social.likes.includes(p.id),likers=(p.likes||[]).filter(k=>!social.removed.includes(k)),n=likers.length+liked,r=p.r&&recipeById(p.r),tags=taggedIn(p),talk=talkOf(p);
 return `<article class="post" id="post-${p.id}"><div class="post-top">${face2(p.by)}<div>${p.by==='me'?'<b>You</b>':nameButton(p.by)}${tags.length?` with ${list2(tags.map(k=>k==='me'?'you':nameOf(k)))}`:''}<span class="sub">${p.time?ago(p.time):p.when}</span></div>
 <details class="menu"><summary aria-label="More options for this post">…</summary><div>${mineToo?`<button type="button" data-do="delete">Delete post</button>`:`${tags.includes('me')?'<button type="button" data-do="untag">Remove my tag</button>':''}<button type="button" data-do="hide">Hide post</button><button type="button" data-do="report">Report post</button>`}</div></details></div>
 ${p.photo?`<img src="${esc(p.photo)}" alt="${esc(p.text||'Photo of a meal')}">`:p.dish?DISHES[p.dish].replace('role="img"',`role="img" aria-label="${esc(p.alt)}"`):''}
 <div class="post-body">${p.text?`<p class="says">${withTags(p.text)}</p>`:''}
 ${r?`<a class="made" href="#recipe-${r.id}"><b>${esc(r.name)}</b><span>${r.saved?'':time(r.mins)+', '}${unfit(r)?'does not fit your profile':'get the recipe'}</span></a>`:''}
 <div class="react"><button type="button" class="like" id="like-${p.id}" data-do="like" aria-pressed="${liked}">${HEART}${liked?'Liked':'Like'}</button><span class="sub">${n?`Liked by ${list2([...(liked?['you']:[]),...likers.map(nameOf)])}`:'No likes yet'}</span></div>
 ${talk.length?`<ul class="talk">${talk.map(c=>`<li><b>${nameOf(c.by)}</b> ${withTags(c.t)}${c.by==='me'?` <button type="button" class="tiny" data-do="uncomment" data-c="${c.id}">Delete</button>`:live?` <button type="button" class="tiny" data-do="${mineToo?'uncomment':'report'}" data-c="${c.id}">${mineToo?'Delete':'Report'}</button>`:''}</li>`).join('')}</ul>`:''}
 <form class="say"><input id="say-${p.id}" maxlength="280" autocomplete="off" aria-label="Comment on ${mineToo?'your':nameOf(p.by)+'\'s'} post" placeholder="Add a comment, @ to tag"><button>Post</button></form><div class="hints pills"></div></div></article>`}

function drawFeed(){
 if(live&&!live.gate('feed'))return;
 const typing=document.activeElement?.id,keepText={};$('feed-view').querySelectorAll('.say input').forEach(i=>{if(i.value)keepText[i.id]=i.value});
 $('feed').innerHTML=feed().map(postHtml).join('')||'<p class="empty">Nothing here yet. Share a photo of something you ate.</p>';
 for(const id in keepText)if($(id))$(id).value=keepText[id];
 if(typing&&$('feed-view').contains($(typing)))$(typing).focus()}
function drawPeople(){
 if(live&&!live.gate('friends'))return;
 drawMe();
 const f=friends();
 $('people').innerHTML=f.length?f.map(k=>`<li>${face2(k)}<div>${nameButton(k)}<span class="sub">${statOf(k)}${badgeCount(k)}</span></div><button type="button" data-unfriend="${k}" aria-label="Remove ${nameOf(k)}">Remove</button>${live?`<button type="button" data-live="block" data-k="${k}" aria-label="Block ${nameOf(k)}">Block</button>`:''}</li>`).join(''):`<li>${live?'No friends yet. Send someone your invite code below.':'No friends here now.'}</li>`;
 const week=log.cooked.filter(c=>daysApart(iso(new Date(c.time)),dayAt(0))<7).length;
 $('my-week').textContent=week?`You cooked ${week} time${week>1?'s':''} in the last 7 days.`:'Press "I cooked this" on a recipe and it counts here.'}
const drawSocial=()=>{if(tab()==='friends')drawPeople();else if(tab()==='feed')drawFeed()};

$('feed').addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b)return;
 const id=b.closest('.post').id.slice(5),drop=(s,k)=>{s[k].push(id)};
 if(live){live.act(b.dataset.do,id,b.dataset.c);return}
 ({like(){socialChange(s=>{s.likes=s.likes.includes(id)?s.likes.filter(x=>x!==id):[...s.likes,id]})},
  delete(){socialChange(s=>{s.posts=s.posts.filter(p=>p.id!==id);delete s.talk[id]},'Post deleted.')},
  untag(){socialChange(s=>drop(s,'untagged'),'Your tag is gone from this post.')},
  hide(){socialChange(s=>drop(s,'hidden'),'Post hidden.')},
  report(){socialChange(s=>drop(s,'hidden'),'Preview: a real report would go to your team. The post is hidden.')},
  uncomment(){socialChange(s=>{s.talk[id]=s.talk[id].filter(c=>c.id!==b.dataset.c)},'Comment deleted.')}})[b.dataset.do]()});
// Typing "@" offers your friends' names
const atWord=i=>i.value.slice(0,i.selectionStart??i.value.length).match(/(^|\s)@(\w*)$/);
$('feed').addEventListener('input',e=>{const i=e.target,m=atWord(i);
 i.closest('.post').querySelector('.hints').innerHTML=m?friends().filter(k=>PEOPLE[k][0].toLowerCase().startsWith(m[2].toLowerCase())).map(k=>`<button type="button" data-at="${esc(PEOPLE[k][0])}">@${esc(PEOPLE[k][0])}</button>`).join(''):''});
$('feed').addEventListener('click',e=>{const n=e.target.dataset.at;if(!n)return;const i=e.target.closest('.post').querySelector('.say input'),m=atWord(i),end=i.selectionStart??i.value.length;
 if(m)i.value=i.value.slice(0,end-m[2].length)+n+' '+i.value.slice(end);e.target.parentElement.innerHTML='';i.focus()});
$('feed').addEventListener('submit',e=>{e.preventDefault();const i=e.target.querySelector('input'),t=i.value.trim(),id=e.target.closest('.post').id.slice(5);if(!t)return;
 if(live){live.comment(id,t,i);return}
 i.value='';if(!socialChange(s=>{(s.talk[id]??=[]).push({id:newId(),by:'me',t})}))i.value=t});
$('people').addEventListener('click',e=>{const k=e.target.dataset.unfriend;if(k&&live)live.unfriend(k);else if(k)socialChange(s=>s.removed.push(k),`${PEOPLE[k][0]} removed. You no longer see each other's posts.`)});

// ---------- Sharing a photo ----------
let photo='',reading=0;
for(const r of RECIPES)$('recipe-names').append(new Option(r.name));
// Shrink the photo and redraw it. Redrawing also drops hidden details, such as where it was taken.
async function shrink(file){
 const url=URL.createObjectURL(file);
 try{const img=new Image();img.src=url;await img.decode();const k=Math.min(1,900/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.75)}
 finally{URL.revokeObjectURL(url)}}
function showPhoto(){$('photo-now').innerHTML=photo?`<img src="${photo}" alt="Your photo">`:'';$('photo-pick').textContent=photo?'Choose a different photo':'Choose a photo'}
function openShare(r){if(live&&!live.ready()){location.hash='feed';return} // sign in first
 photo='';reading++;$('share-form').reset();$('share-bad').textContent='';showPhoto();
 $('share-recipe').value=r?.name||'';$('share-tags').innerHTML=friends().map(k=>`<label class="pill" for="t-${k}"><input type="checkbox" id="t-${k}" value="${k}">${esc(PEOPLE[k][0])}</label>`).join('')||'<span class="sub">Add friends to tag them.</span>';$('share').showModal()}
$('share-open').addEventListener('click',()=>openShare());
// "Share a photo" on the home page works for any food, with or without a recipe.
$('home-view').addEventListener('click',e=>{if(e.target.closest('[data-share-any]'))openShare()});
$('share-close').addEventListener('click',()=>$('share').close());
$('share').addEventListener('click',e=>{if(e.target===$('share'))$('share').close()});
$('photo').addEventListener('change',async e=>{const f=e.target.files[0],turn=++reading;if(!f)return;$('share-bad').textContent='';
 try{const got=await shrink(f);if(turn===reading){photo=got;showPhoto()}}catch{if(turn===reading)$('share-bad').textContent='We couldn\'t open that photo. Try a JPG or PNG.'}});
$('share-form').addEventListener('submit',e=>{e.preventDefault();
 const text=$('share-text').value.trim(),typed=$('share-recipe').value.trim().toLowerCase(),r=typed&&[...(live?[]:mine),...RECIPES].find(r=>r.name.toLowerCase()===typed);
 if(!photo&&!text){$('share-bad').textContent='Add a photo or write something first.';return}
 if(typed&&!r){$('share-bad').textContent='We don\'t have that recipe. Pick one from the list or leave it blank.';return}
 if(live){live.share({photo,text,r:r?r.id:'',with:friends().filter(k=>$('t-'+k).checked)});return}
 const post={id:newId(),by:'me',time:Date.now(),photo,text,r:r?r.id:'',with:friends().filter(k=>$('t-'+k).checked)};
 if(!socialChange(s=>s.posts.unshift(post))){$('share-bad').textContent='This browser is out of space for photos. Delete an old post and try again.';return}
 $('share').close();location.hash='feed';drawFeed();scrollTo(0,0);say('Added to your preview feed. Only you can see it.')});
