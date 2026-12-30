// Stand-in for Supabase: real PostgREST and Postgres behind it, simple sign-in and photo storage in front.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{Pool}=require('pg');
const APP=path.join(__dirname,'../..'),SECRET='test-secret-test-secret-test-secret-32',pool=new Pool({connectionString:process.argv[2]}),files=new Map(),signed=new Map();
const b64=o=>Buffer.from(typeof o==='string'?o:JSON.stringify(o)).toString('base64url');
const jwt=sub=>{const h=b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub,role:'authenticated',aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600});return h+'.'+crypto.createHmac('sha256',SECRET).update(h).digest('base64url')};
const who=r=>{try{return JSON.parse(Buffer.from((r.headers.authorization||'').split('.')[1],'base64url')).sub}catch{return null}};
const as=async(sub,q,v)=>{const c=await pool.connect();try{await c.query('begin');await c.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify(sub?{sub}:{})]);await c.query('set local role '+(sub?'authenticated':'anon'));const r=await c.query(q,v);await c.query('commit');return r}catch(e){await c.query('rollback');throw e}finally{c.release()}};
http.createServer(async(q,s)=>{const u=new URL(q.url,'http://x'),chunks=[];for await(const c of q)chunks.push(c);const body=Buffer.concat(chunks),me=who(q);
 const send=(code,o,type='application/json')=>{s.writeHead(code,{'content-type':type});s.end(type==='application/json'?JSON.stringify(o):o)};
 try{
  if(u.pathname==='/test/user'){const r=await pool.query('insert into auth.users(email) values($1) returning id',['x@example.com']);const id=r.rows[0].id;return send(200,{access_token:jwt(id),refresh_token:'r',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,user:{id,aud:'authenticated',email:'x@example.com',app_metadata:{},user_metadata:{},created_at:new Date().toISOString()}})}
  if(u.pathname==='/test/files')return send(200,[...files.keys()]);
  if(u.pathname.startsWith('/rest/v1/')){const h={...q.headers};delete h.host;delete h['content-length'];if(!me)delete h.authorization;const r=await fetch('http://127.0.0.1:3001'+q.url.slice(8),{method:q.method,headers:h,body:body.length?body:undefined});const t=Buffer.from(await r.arrayBuffer());if(r.status>399)console.log(q.method,q.url,r.status,t.toString().slice(0,200));s.writeHead(r.status,{'content-type':r.headers.get('content-type')||'text/plain'});return s.end(t)}
  if(u.pathname==='/auth/v1/logout'){s.writeHead(204);return s.end()}
  if(u.pathname==='/auth/v1/authorize')return send(200,'provider='+u.searchParams.get('provider')+' redirect='+u.searchParams.get('redirect_to')+' pkce='+!!u.searchParams.get('code_challenge'),'text/plain');
  let m;
  if(u.pathname==='/storage/v1/object/list/photos'){const p=JSON.parse(body).prefix;const r=await as(me,"select name from storage.objects where bucket_id='photos' and name like $1",[p+'/%']);return send(200,r.rows.map(x=>({name:x.name.split('/')[1],id:'1'})))}
  if(u.pathname==='/storage/v1/object/sign/photos'){const {paths}=JSON.parse(body),r=await as(me,'select name from storage.objects where name=any($1)',[paths]),okk=new Set(r.rows.map(x=>x.name));return send(200,paths.map(p=>{if(!okk.has(p))return {path:p,signedURL:null,error:'Not found'};const t=crypto.randomUUID();signed.set(t,p);return {path:p,signedURL:'/object/sign/photos/'+p+'?token='+t,error:null}}))}
  if(m=u.pathname.match(/^\/storage\/v1\/object\/sign\/photos\//)){const f=files.get(signed.get(u.searchParams.get('token')));return f?send(200,f,'image/jpeg'):send(404,{})}
  if(u.pathname==='/storage/v1/object/photos'&&q.method==='DELETE'){const {prefixes}=JSON.parse(body),r=await as(me,'delete from storage.objects where name=any($1) returning name',[prefixes]);r.rows.forEach(x=>files.delete(x.name));return send(200,r.rows)}
  if((m=u.pathname.match(/^\/storage\/v1\/object\/photos\/(.+)$/))&&q.method==='POST'){let f=body;if(/multipart/.test(q.headers['content-type'])){const fd=await new Response(body,{headers:{'content-type':q.headers['content-type']}}).formData();f=Buffer.from(await [...fd.values()].find(x=>x.arrayBuffer).arrayBuffer())}
   if(f.length>614400||f[0]!==0xff)return send(400,{message:'bad file'});await as(me,"insert into storage.objects(bucket_id,name) values('photos',$1)",[m[1]]);files.set(m[1],f);return send(200,{Key:'photos/'+m[1],Id:'1'})}
  if(u.pathname==='/config.js')return send(200,"const GOOGLE_MAPS_KEY='',SUPABASE_URL='http://127.0.0.1:5599',SUPABASE_KEY='publishable-test';",'text/javascript');
  const f=path.join(APP,u.pathname==='/'?'index.html':path.normalize(u.pathname));if(fs.existsSync(f)&&fs.statSync(f).isFile())return send(200,fs.readFileSync(f),{'.js':'text/javascript','.css':'text/css','.html':'text/html'}[path.extname(f)]||'text/plain');
  send(404,{message:'no '+q.method+' '+q.url})}catch(e){console.log('shim',q.method,q.url,e.message);send(400,{message:e.message})}}).listen(5599,'127.0.0.1');
