// Real friends: sign-in, invites and the shared feed, using Supabase. Does nothing until config.js has an address.
// Safety does not depend on this file. The database rules in server/schema.sql decide who can see and change what.
if(SUPABASE_URL&&SUPABASE_KEY){
 const COLOURS=['#c8372b','#23558c','#377529','#7a4a9a','#8a5a12','#0f6b6b'],colour=id=>COLOURS[parseInt(id.slice(0,6),16)%COLOURS.length];
 const HIDDEN='hidden-posts',photos=new Map(); // photo path -> [address, when it stops working]
 let db,me=null,nick='',state='loading',asks=[],sent=[],code='',turn=0,shown=null; // shown = [person, badge] rows, or null if the badges table isn't set up
 const must=async q=>{const {data,error}=await q;if(error)throw error;return data};
 const sorry=e=>{console.warn(e);say(/too many/.test(e?.message)?'You reached today\'s limit. Try again tomorrow.':'That didn\'t work. Check your connection and try again.')};
 const hiddenNow=()=>{try{return JSON.parse(localStorage.getItem(HIDDEN)||'[]')}catch{return []}};
 const clear=()=>{PEOPLE={};SAMPLES=[];social=NEW_SOCIAL();asks=[];sent=[];code='';nick='';photos.clear()};
 async function addresses(paths){
  const need=paths.filter(p=>!(photos.get(p)?.[1]>Date.now()));
  if(need.length)for(const x of await must(db.storage.from('photos').createSignedUrls(need,3600)))if(x.signedUrl)photos.set(x.path,[x.signedUrl,Date.now()+30e5])}
 async function load(){
  if(!db||!me)return;const now=++turn;
  try{
   const [people,pairs,posts]=await Promise.all([must(db.from('profiles').select('id,nickname')),must(db.from('friendships').select('a,b,asked_by,accepted')),
    must(db.from('posts').select('id,author,text,recipe,photo,created_at,tags(person),likes(person),comments(id,author,text,created_at)').order('created_at',{ascending:false}).limit(40))]);
   try{shown=await must(db.from('badges').select('person,badge'))}catch{shown=null} // badges are extra, so friends still work without them
   const mineNow=people.find(p=>p.id===me);
   if(!mineNow){if(now===turn){state='join';draw()}return}
   await addresses(posts.flatMap(p=>p.photo||[]));
   if(!code)code=await must(db.rpc('my_invite'));
   if(now!==turn)return; // a newer load is on its way
   nick=mineNow.nickname;
   const name=id=>people.find(p=>p.id===id)?.nickname||'Someone',other=f=>f.a===me?f.b:f.a,who=id=>id===me?'me':id,week=Date.now()-6048e5;
   PEOPLE={};for(const f of pairs.filter(f=>f.accepted)){const k=other(f);PEOPLE[k]=[name(k),colour(k),posts.filter(p=>p.author===k&&Date.parse(p.created_at)>week).length,0,(shown||[]).filter(x=>x.person===k).map(x=>x.badge)]}
   // Someone who turned badges on from another device keeps them on here
   if(profile.showBadges===undefined&&shown?.some(x=>x.person===me)){profile.showBadges=true;saveProfile()}
   await sendBadges();if(now!==turn)return;
   asks=pairs.filter(f=>!f.accepted&&f.asked_by!==me).map(f=>[other(f),name(other(f))]);sent=pairs.filter(f=>!f.accepted&&f.asked_by===me).map(f=>[other(f),name(other(f))]);
   const all=posts.map(p=>({id:p.id,by:who(p.author),time:Date.parse(p.created_at),path:p.photo,photo:photos.get(p.photo)?.[0],text:p.text,r:p.recipe,with:p.tags.map(t=>who(t.person)),likes:p.likes.map(l=>l.person).filter(x=>x!==me),liked:p.likes.some(l=>l.person===me),
    talk:p.comments.sort((a,b)=>a.created_at<b.created_at?-1:1).map(c=>({id:c.id,by:who(c.author),t:c.text}))}));
   social={...NEW_SOCIAL(),posts:all.filter(p=>p.by==='me'),likes:all.filter(p=>p.liked).map(p=>p.id),hidden:hiddenNow()};SAMPLES=all.filter(p=>p.by!=='me');state='in';draw()}
  catch(e){if(now!==turn)return;if(state!=='in'){state='broken';draw()}sorry(e)}}
 // Makes the badges online match the switch. Turning it off removes them all.
 async function sendBadges(){
  if(!shown||profile.showBadges===undefined)return;const there=shown.filter(x=>x.person===me).map(x=>x.badge),add=profile.showBadges?earned().map(badgeId).filter(b=>!there.includes(b)):[];
  try{if(!profile.showBadges&&there.length)await must(db.from('badges').delete().eq('person',me));if(add.length)await must(db.from('badges').insert(add.map(badge=>({badge}))))}catch(e){sorry(e)}}
 // Do something, then show the new state. Buttons are ignored while one is running, so a double tap can't act twice.
 let busy=false;
 async function change(work,text){if(busy)return false;busy=true;try{const note=await work();await load();if(note||text)say(note||text);return true}catch(e){sorry(e);return false}finally{busy=false}}
 const hide=id=>{try{localStorage.setItem(HIDDEN,JSON.stringify([...new Set([...hiddenNow(),id])].slice(-500)))}catch{}};
 const ACTS={
  like:id=>change(()=>must(social.likes.includes(id)?db.from('likes').delete().eq('post',id).eq('person',me):db.from('likes').insert({post:id}))),
  delete(id){const p=social.posts.find(p=>p.id===id);return change(async()=>{await must(db.from('posts').delete().eq('id',id));if(p.path)await must(db.storage.from('photos').remove([p.path]))},'Post deleted for everyone.')},
  untag:id=>change(()=>must(db.from('tags').delete().eq('post',id).eq('person',me)),'Your tag is gone from this post.'),
  hide:id=>change(async()=>hide(id),'Post hidden on this device.'),
  report:(id,c)=>change(async()=>{await must(db.rpc('report',{p:id,c:c||null}));if(!c)hide(id)},'Thanks. We saved your report'+(c?'.':' and hid the post.')),
  uncomment:(id,c)=>change(()=>must(db.from('comments').delete().eq('id',c)),'Comment deleted.')};

 const button=(what,text,main)=>`<button type="button"${main?' class="main"':''} data-live="${what}">${text}</button>`;
 function gate(view){
  const open=state==='in',g=$(view+'-gate');g.hidden=open;$(view+'-main').hidden=!open;
  if(open){if(view==='friends')drawAdding();return true}
  const key=state;if(g.dataset.now===key)return false;g.dataset.now=key; // don't wipe a half-filled form
  g.innerHTML=state==='loading'?'<p class="empty">Loading your friends.</p>':state==='broken'?`<p>We couldn't load your friends. Check your connection.</p><div class="ctl">${button('retry','Try again',true)}</div>`:state==='out'?`<h2>Share meals with your friends</h2><p>Post photos of what you cook. Only friends you accept can see them.</p>
   <div class="ctl">${button('google','Sign in with Google',true)}</div>
   <h3>What we keep online</h3><p>Your email, name and picture from Google, the nickname you pick, your friend list, what you post, and your badges if you choose to show them. Friends see your nickname, not your email. Your diet, allergies, goals and food log stay on this device.</p>`
  :`<h2>Pick a nickname</h2><p>This is the name your friends see.</p><form id="join"><label for="join-name">Nickname<input id="join-name" maxlength="20" autocomplete="off" required value="${esc(profile.name)}"></label>
   <p>Be kind. Only post photos you took, and ask people before you post their face. We remove posts that break these rules.</p>
   <label class="switch" for="join-ok"><input id="join-ok" type="checkbox" required><span>I am 17 or older and I agree to these rules</span></label><button class="main">Join</button></form><div class="ctl">${button('out','Sign out')}</div>`;
  return false}
 function drawAdding(){
  const typed=$('friend-code')?.value||'',at=document.activeElement?.id==='friend-code';
  $('adding').innerHTML=`${asks.length?`<h2>Wants to be friends</h2><ul class="asks">${asks.map(([k,n])=>`<li><b>${esc(n)}</b><button type="button" class="main" data-live="yes" data-k="${k}" aria-label="Accept ${esc(n)}">Accept</button><button type="button" data-live="no" data-k="${k}" aria-label="Decline ${esc(n)}">Decline</button></li>`).join('')}</ul>`:''}
   <h2>Add a friend</h2><form id="ask"><label for="friend-code">Their invite code<input id="friend-code" autocomplete="off" autocapitalize="characters" maxlength="20"></label><button class="main">Send</button></form>
   ${sent.length?`<p class="sub">Waiting for ${esc(list2(sent.map(s=>s[1])))} to accept.</p>`:''}
   <h2>Your invite code</h2><p class="code">${code.replace(/(....)(?=.)/g,'$1 ')}</p><p class="sub">Send it only to people you know. You still get to accept or decline.</p><div class="ctl">${button('copy','Copy code')}${button('fresh','Get a new code')}</div>
   <h2>Your account</h2><p>Signed in as ${esc(nick)}.</p><div class="ctl">${button('out','Sign out')}${button('gone','Delete my account')}</div>`;
  $('friend-code').value=typed;if(at)$('friend-code').focus()}

 async function started(user){me=user?.id||null;clear();state=me?'loading':'out';draw();if(me)await load()}
 async function leave(){turn++;await db?.auth.signOut({scope:'local'});await started(null)}
 live={gate,load,async suggest(kind,words){if(!db)throw Error('not connected');await must(db.rpc('suggest',{kind,words}))},ready:()=>state==='in',badges:()=>shown?load():say('Badges can\'t be shown to friends yet.'),name:()=>nick,leave:()=>{try{localStorage.removeItem(HIDDEN)}catch{}return leave()},act:(what,id,c)=>ACTS[what](id,c),
  async comment(id,text,box){box.value='';if(!await change(()=>must(db.from('comments').insert({post:id,text}))))$(box.id).value=text},
  unfriend:k=>change(()=>must(db.rpc('remove_friend',{person:k})),'Removed. You no longer see each other\'s posts.'),
  async share({photo,text,r,with:tags}){
   const b=$('share-form').querySelector('button.main');b.disabled=true;$('share-bad').textContent='';
   const done=await change(async()=>{
    let path=null;
    if(photo){path=`${me}/${crypto.randomUUID()}.jpg`;await must(db.storage.from('photos').upload(path,await(await fetch(photo)).blob(),{contentType:'image/jpeg'}))}
    let id;try{id=(await must(db.from('posts').insert({text,recipe:r,photo:path}).select('id').single())).id}catch(e){if(path)await db.storage.from('photos').remove([path]);throw e}
    let note='Shared with your friends.';
    if(tags.length)try{await must(db.from('tags').insert(tags.map(person=>({post:id,person}))))}catch{note='Shared, but we could not tag your friends.'}
    return note});
   b.disabled=false;if(done){$('share').close();location.hash='feed';scrollTo(0,0)}else $('share-bad').textContent='That didn\'t post. Your photo and words are still here, so try again.'}};

 async function erase(){for(;;){const files=await must(db.storage.from('photos').list(me,{limit:100}));if(!files.length)break;const gone=await must(db.storage.from('photos').remove(files.map(f=>`${me}/${f.name}`)));if(!gone.length)throw Error('photos not removed')}
  await must(db.rpc('delete_me'))}
 document.addEventListener('click',async e=>{const b=e.target.closest('[data-live]');if(!b)return;const k=b.dataset.k,what=b.dataset.live;
  if(['gone','block','fresh'].includes(what)&&!b.dataset.sure){b.dataset.sure=1;b.textContent=what==='gone'?'Press again to delete your account and posts':what==='block'?'Press again to block for good':'Press again. The old code stops working';return}
  if(what==='google'){try{sessionStorage.setItem('to-friends','1')}catch{}const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)sorry(error)}
  else if(what==='retry'){state='loading';draw();if(db)load();else boot()}
  else if(what==='out')leave();
  else if(what==='yes'||what==='no')change(()=>must(db.rpc('answer_friend',{person:k,yes:what==='yes'})),what==='yes'?'You are friends now.':'Request declined.');
  else if(what==='block')change(()=>must(db.rpc('block_person',{person:k})),'Blocked. They can\'t see your posts or ask again.');
  else if(what==='fresh')change(async()=>{code=await must(db.rpc('my_invite',{fresh:true}))},'You have a new code.');
  else if(what==='copy'){try{await navigator.clipboard.writeText(code);say('Code copied.')}catch{say('Copying is blocked here. Select the code instead.')}}
  else if(what==='gone'){if(busy)return;busy=true;try{await erase();await leave();say('Your account, posts and photos are deleted.')}catch(x){sorry(x);load()}finally{busy=false}}});
 document.addEventListener('submit',e=>{
  if(e.target.id==='join'){e.preventDefault();const nickname=$('join-name').value.trim();if(!nickname||!$('join-ok').checked)return;change(()=>must(db.from('profiles').insert({id:me,nickname})),`Welcome, ${nickname}.`)}
  if(e.target.id==='ask'){e.preventDefault();const invite=$('friend-code').value.trim();if(!invite)return;
   change(async()=>{const a=await must(db.rpc('ask_friend',{invite}));if(a!=='unknown')$('friend-code').value='';return {asked:'Request sent.',friends:'You are friends now.',already:'You are already friends.',self:'That is your own code.',wait:'You have a lot of requests waiting. Try again once some are answered.'}[a]||'We don\'t know that code. Check it with your friend.'})}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state==='in'&&!busy&&groupOf(tab())==='friends')load()});
 document.querySelectorAll('.preview').forEach(p=>p.remove());clear();
 $('privacy-text').textContent='Your profile, diet, allergies, goals and food log stay on this device, and we never ask for your location. If you join Friends, your sign-in details, nickname, friend list, posts and any badges you show are kept online. You can delete them from My friends. If you send a suggestion, we only get the words you write.';
 function boot(){
  const s=document.createElement('script');s.src='vendor/supabase.js';
  s.onerror=()=>{s.remove();state='broken';draw()};
  s.onload=async()=>{db=supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{flowType:'pkce'}});
   const {data}=await db.auth.getSession();
   try{if(sessionStorage.getItem('to-friends')){sessionStorage.removeItem('to-friends');profile.done=true;saveProfile();location.hash='feed'}}catch{}
   if(location.search.includes('error'))say('Google sign-in didn\'t finish. Please try again.');
   await started(data.session?.user);
   db.auth.onAuthStateChange((event,session)=>{if((session?.user.id||null)!==me)setTimeout(()=>started(session?.user))})};
  document.head.append(s)}
 boot()}
