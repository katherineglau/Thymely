// Tries to break the rules as strangers, ex-friends and blocked people. Usage: node rules.test.js <postgres url>
const {Client}=require('pg');(async()=>{const c=new Client(process.argv[2]);await c.connect();let bad=0;
const ok=(n,x,m='')=>{if(!x)bad++;console.log(x?'ok  ':'FAIL',n,x?'':m)};
const as=async(who,q,v=[])=>{await c.query('begin');try{await c.query(`select set_config('request.jwt.claims',$1,true)`,[JSON.stringify(who?{sub:who}:{})]);await c.query('set local role '+(who?'authenticated':'anon'));const r=await c.query(q,v);await c.query('commit');return r}catch(e){await c.query('rollback');return {err:e.message,rows:[],rowCount:0}}};
const n=async(w,q,v)=>(await as(w,q,v)).rowCount,one=async(w,q,v)=>{const r=await as(w,q,v);return r.err||Object.values(r.rows[0]||{})[0]};
const P={};for(const k of['ann','bo','cy','dee','eve'])P[k]=(await c.query('insert into auth.users(email) values($1) returning id',[k])).rows[0].id;const{ann,bo,cy,dee,eve}=P;
for(const k in P)await as(P[k],'insert into profiles(id,nickname) values($1,$2)',[P[k],k]);
ok('cannot make a profile for someone else',(await as(eve,'insert into profiles(id,nickname) values(gen_random_uuid(),$1)',['x'])).err);
ok('strangers cannot list people',await n(eve,'select * from profiles')===1);
const code=await one(ann,'select my_invite()');ok('invite is stable and 12 long',code.length===12&&code===await one(ann,'select my_invite()'));
ok('invites not readable',(await as(eve,'select * from private.invites')).err);ok('wrong code',await one(eve,"select ask_friend('AAAAAAAAAAAA')")==='unknown');ok('own code',await one(ann,'select ask_friend($1)',[code])==='self');
ok('ask',await one(bo,'select ask_friend($1)',[code.toLowerCase().replace(/(....)/g,'$1 ')])==='asked');
const post=async(w,t,ph)=>(await as(w,'insert into posts(text,photo) values($1,$2) returning id',[t,ph||null]));
const ph=`${ann}/${ann}.jpg`;await as(ann,"insert into storage.objects(bucket_id,name) values('photos',$1)",[ph]);const a1=(await post(ann,'hi',ph)).rows[0].id;
ok('pending friend sees no posts',await n(bo,'select * from posts')===0);ok('asker cannot accept own request',(await as(bo,'select answer_friend($1,true)',[ann]),await n(bo,'select * from posts')===0));
ok('cannot edit friendships directly',(await as(bo,'update friendships set accepted=true')).err&&(await as(eve,'insert into friendships(a,b,asked_by,accepted) values($1,$2,$3,true)',[[ann,eve].sort()[0],[ann,eve].sort()[1],eve])).err);
await as(ann,'select answer_friend($1,true)',[bo]);ok('friend sees post after accept',await n(bo,'select * from posts')===1);ok('friend sees photo',await n(bo,'select * from storage.objects')===1);
ok('stranger sees no posts',await n(eve,'select * from posts')===0);ok('stranger sees no photo',await n(eve,'select * from storage.objects')===0);ok('signed out sees nothing',(await as(null,'select * from posts')).err&&(await as(null,'select * from profiles')).err&&(await as(null,'select my_invite()')).err&&await n(null,'select * from storage.objects')===0);
ok('cannot post as someone else',(await as(eve,"insert into posts(author,text) values($1,'x')",[ann])).err);ok('cannot backdate a post',(await as(eve,"insert into posts(text,created_at) values('x','2001-01-01')")).err);
ok('cannot attach a friend\'s photo',(await post(bo,'x',ph)).err);ok('cannot upload to someone else\'s folder',(await as(eve,"insert into storage.objects(bucket_id,name) values('photos',$1)",[`${ann}/${eve}.jpg`])).err);ok('cannot upload other file types',(await as(eve,"insert into storage.objects(bucket_id,name) values('photos',$1)",[`${eve}/${eve}.html`])).err);
ok('cannot delete a friend\'s photo or post',await n(bo,'delete from storage.objects')===0&&await n(bo,'delete from posts')===0);ok('cannot edit posts',(await as(ann,"update posts set text='x'")).err);
ok('stranger cannot like or comment',(await as(eve,'insert into likes(post) values($1)',[a1])).err&&(await as(eve,"insert into comments(post,text) values($1,'x')",[a1])).err);
ok('friend likes once',!(await as(bo,'insert into likes(post) values($1)',[a1])).err&&(await as(bo,'insert into likes(post) values($1)',[a1])).err);ok('friend comments',!(await as(bo,"insert into comments(post,text) values($1,'yum')",[a1])).err);
ok('cannot like as someone else',(await as(bo,'insert into likes(post,person) values($1,$2)',[a1,ann])).err);ok('blank and long comments refused',(await as(bo,"insert into comments(post,text) values($1,'  ')",[a1])).err&&(await as(bo,"insert into comments(post,text) values($1,repeat('x',281))",[a1])).err);
// cy is ann's friend but not bo's
await as(cy,'select ask_friend($1)',[code]);await as(ann,'select answer_friend($1,true)',[cy]);ok('cy sees post but not bo\'s like, comment or name',await n(cy,'select * from posts')===1&&await n(cy,'select * from likes')===0&&await n(cy,'select * from comments')===0&&await n(cy,'select * from profiles where id=$1',[bo])===0);
ok('author tags friend',!(await as(ann,'insert into tags values($1,$2)',[a1,bo])).err);ok('cannot tag strangers',(await as(ann,'insert into tags values($1,$2)',[a1,eve])).err);ok('cannot tag on others\' posts',(await as(bo,'insert into tags values($1,$2)',[a1,ann])).err);
ok('tagged person removes tag',await n(bo,'delete from tags where post=$1 and person=$2',[a1,bo])===1);
await as(cy,"insert into comments(post,text) values($1,'mine')",[a1]);ok('friend cannot delete others\' comments',await n(cy,"delete from comments where text='yum'")===0);ok('author can delete a comment',await n(ann,"delete from comments where text='mine'")===1);
await as(bo,'select report($1)',[a1]);await as(eve,'select report($1)',[a1]);ok('report saved, stranger report ignored',(await c.query('select * from private.reports')).rowCount===1);ok('reports not readable',(await as(bo,'select * from private.reports')).err);
await as(cy,'select remove_friend($1)',[ann]);ok('ex-friend loses access',await n(cy,'select * from posts')===0&&await n(cy,'select * from storage.objects')===0&&await n(cy,'select * from profiles')===1);
await as(ann,'insert into tags values($1,$2)',[a1,bo]);const b1=(await post(bo,'bo post')).rows[0].id;await as(ann,'select block_person($1)',[bo]);
ok('blocked person loses everything',await n(bo,'select * from posts')===1&&await n(bo,'select * from profiles')===1&&await n(ann,'select * from posts where id=$1',[b1])===0);ok('blocked person gets "unknown"',await one(bo,'select ask_friend($1)',[code])==='unknown');ok('tags cleared',(await c.query('select * from tags')).rowCount===0);
// Badges: only the owner adds or hides them, and only accepted friends see them
await as(dee,'select ask_friend($1)',[await one(eve,'select my_invite()')]);
ok('show a badge once',!(await as(dee,"insert into badges(badge) values('explorer')")).err&&(await as(dee,"insert into badges(badge) values('explorer')")).err);ok('made-up badges refused',(await as(dee,"insert into badges(badge) values('king')")).err);
ok('cannot give someone else a badge',(await as(eve,"insert into badges(person,badge) values($1,'explorer')",[dee])).err);ok('pending request does not show badges',await n(eve,'select * from badges')===0);
await as(eve,'select answer_friend($1,true)',[dee]);ok('friend sees badge',await n(eve,'select * from badges')===1);ok('friend cannot remove or change it',await n(eve,'delete from badges')===0&&(await as(eve,"update badges set badge='ten-saved'")).err);
ok('stranger and signed-out see no badges',await n(ann,'select * from badges')===0&&(await as(null,'select * from badges')).err);
ok('owner hides badges',await n(dee,'delete from badges where person=$1',[dee])===1&&await n(eve,'select * from badges')===0);await as(dee,"insert into badges(badge) values('explorer')");await as(eve,'select remove_friend($1)',[dee]);ok('ex-friend sees no badges',await n(eve,'select * from badges')===0);
// Suggestions: anyone can send, nobody can read
ok('signed-out person can suggest',!(await as(null,"select suggest('idea','More soup please')")).err);ok('signed-in person can suggest',!(await as(eve,"select suggest('problem','It broke')")).err);
ok('suggestions not readable or writable directly',(await as(eve,'select * from private.suggestions')).err&&(await as(null,'select * from private.suggestions')).err&&(await as(eve,"insert into private.suggestions(kind,words) values('idea','xxx')")).err);
ok('blank, long and odd suggestions refused',(await as(null,"select suggest('idea','   ')")).err&&(await as(null,"select suggest('idea',repeat('x',1001))")).err&&(await as(null,"select suggest('spam','hello')")).err);
await c.query("insert into private.suggestions(kind,words) select 'idea','fill' from generate_series(1,298)");ok('daily suggestion limit',/too many/.test((await as(null,"select suggest('idea','one more')")).err));
const fresh=await one(ann,'select my_invite(true)');ok('new invite kills the old one',fresh!==code&&await one(dee,'select ask_friend($1)',[code])==='unknown');
await as(dee,'select ask_friend($1)',[fresh]);await as(ann,'select answer_friend($1,false)',[dee]);ok('declined',await n(dee,'select * from friendships')===0);
for(let i=0;i<19;i++)await post(bo,'p'+i);ok('daily post limit',/too many/.test((await post(bo,'more')).err));
ok('cannot reach other people\'s sign-ins',(await as(eve,'select * from auth.users')).err);
await as(ann,'select delete_me()');ok('account deletion removes it all',(await c.query('select 1 from profiles where id=$1 union all select 1 from posts where author=$1 union all select 1 from likes where post=$2',[ann,a1])).rowCount===0&&(await c.query('select words from private.reports')).rows[0].words==='hi');
console.log(bad?bad+' FAILED':'ALL PASSED');await c.end();process.exit(bad?1:0)})()
