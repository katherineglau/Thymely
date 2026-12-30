// Pictures of finished dishes, all drawn by us in one style: seen from above, on blue-rimmed enamel plates.
// DISH is a list of [words to look for in the recipe name, picture]. The first match wins.
// Everything is inside one function so these short names can't clash with other files.
const dishArt=(()=>{
const spread=(n,r,f,turn=0)=>[...Array(n)].map((_,i)=>{const a=i*2.39996+turn,d=r*Math.sqrt((i+.5)/n);return f(+(80+d*Math.cos(a)).toFixed(1),+(56+d*Math.sin(a)).toFixed(1),i)}).join('');
const dot=(r,...c)=>(x,y,i)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c[i%c.length]}"/>`;
const chunk=(w,h,...c)=>(x,y,i)=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="${Math.min(w,h)/3}" fill="${c[i%c.length]}" transform="rotate(${i*47%180} ${x} ${y})"/>`;
const leaf=(...c)=>(x,y,i)=>`<path d="M${x-7} ${y}q7-7 14 0-7 7-14 0z" fill="${c[i%c.length]}" transform="rotate(${i*67%180} ${x} ${y})"/>`;
const HERB=leaf('#8a9c62','#a3b47a');
const scallop=(n,r,b,x=80,y=56)=>{const p=i=>{const a=i/n*2*Math.PI;return `${(x+r*Math.cos(a)).toFixed(1)} ${(y+r*Math.sin(a)).toFixed(1)}`};return `M${p(0)}`+[...Array(n)].map((_,i)=>`A${b} ${b} 0 0 1 ${p(i+1)}`).join('')+'Z'};
const TABLE=`<circle cx="83" cy="61" r="52" fill="#4a3a12" opacity=".14"/><g fill="none" stroke="#8f979b" stroke-width="2.6" stroke-linecap="round"><path d="M147 50v42M143 20v14q0 8 4 8t4-8V20M147 20v14"/></g><g transform="translate(17 92) rotate(14)"><path d="M0 4Q2-14 0-34" fill="none" stroke="#7a6a45" stroke-width="1.500" stroke-linecap="round"/><g fill="#71884f"><ellipse cx="-3.4" cy="-4" rx="3.60" ry="1.800" transform="rotate(32 -3.4 -4)"/><ellipse cx="3.4" cy="-4" rx="3.60" ry="1.800" transform="rotate(-32 3.4 -4)"/><ellipse cx="-3.4" cy="-10" rx="3.25" ry="1.800" transform="rotate(32 -3.4 -10)"/><ellipse cx="3.4" cy="-10" rx="3.25" ry="1.800" transform="rotate(-32 3.4 -10)"/><ellipse cx="-3.4" cy="-16" rx="2.90" ry="1.800" transform="rotate(32 -3.4 -16)"/><ellipse cx="3.4" cy="-16" rx="2.90" ry="1.800" transform="rotate(-32 3.4 -16)"/><ellipse cx="-3.4" cy="-22" rx="2.55" ry="1.800" transform="rotate(32 -3.4 -22)"/><ellipse cx="3.4" cy="-22" rx="2.55" ry="1.800" transform="rotate(-32 3.4 -22)"/><ellipse cx="-3.4" cy="-28" rx="2.20" ry="1.800" transform="rotate(32 -3.4 -28)"/><ellipse cx="3.4" cy="-28" rx="2.20" ry="1.800" transform="rotate(-32 3.4 -28)"/><ellipse cy="-35" rx="1.600" ry="3"/></g></g><circle cx="80" cy="56" r="52" fill="#fffefa"/><circle cx="80" cy="56" r="50.500" fill="none" stroke="#56708a" stroke-width="2.600"/>`;
const plate=food=>TABLE+`<circle cx="80" cy="56" r="37" fill="#faf6ec" stroke="#e2dcc8"/>`+food;
const bowl=(liquid,food)=>TABLE+`<circle cx="80" cy="56" r="40" fill="#fffefa" stroke="#56708a" stroke-width="1.500"/><circle cx="80" cy="56" r="34" fill="${liquid}"/><path d="M51 44a32 32 0 0 1 20-18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>`+food;
const slice=(x,y,r=8)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#f0c93c"/><circle cx="${x}" cy="${y}" r="${r-1.6}" fill="#fff3b8"/><path d="M${x} ${y-r+2}v${2*r-4}M${x-r+2} ${y}h${2*r-4}" stroke="#f0c93c" stroke-width="1.300"/>`;
const berry=(x,y)=>`<circle cx="${x}" cy="${y}" r="4.500" fill="#b43a4a"/><circle cx="${x-1.2}" cy="${y-1.4}" r="1.300" fill="#ecA0a0"/>`;
const strands=c=>[30,25,20,15,10,5].map((r,i)=>`<ellipse cx="${80+(i%3-1)*2}" cy="${56+(i%2)*2}" rx="${r}" ry="${r*.86}" fill="none" stroke="${c[i%c.length]}" stroke-width="4.200" transform="rotate(${i*31} 80 56)"/>`).join('');
const cookie=(x,y,c='#d9a663',bits='#6b4423')=>`<circle cx="${x}" cy="${y}" r="13" fill="${c}"/><circle cx="${x-1}" cy="${y-1}" r="10.500" fill="#fff" opacity=".16"/>${[[-5,-4],[4,-6],[5,4],[-3,6],[0,0]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="1.900" fill="${bits}"/>`).join('')}`;
const trio=f=>f(66,46)+f(95,48)+f(80,72);
const fillet=(c,line)=>`<path d="M48 62c2-20 26-32 50-26 14 4 18 14 10 24-12 16-38 22-52 16-6-3-8-8-8-14z" fill="${c}"/><path d="M62 50q8 6 7 20M75 44q9 8 8 26M89 42q8 8 7 22" fill="none" stroke="${line}" stroke-width="2.600" stroke-linecap="round"/>`;
const finger=(x,c,t)=>`<g transform="rotate(${t} 80 56)"><rect x="${x}" y="33" width="13" height="46" rx="2.500" fill="${c}"/><rect x="${x-3}" y="33" width="12" height="46" rx="2.500" fill="#fbecc8" stroke="#dcbf86"/></g>`;
const ART={
 soup:c=>bowl(c,`<path d="M62 60q8-16 22-10t14-6" fill="none" stroke="#fffaf0" stroke-width="3" stroke-linecap="round" opacity=".8"/>`+spread(5,16,HERB)),
 brothy:()=>bowl('#ecc981',spread(9,26,chunk(9,6,'#e58a45','#fff6e0','#b9cc85'))+spread(6,24,HERB,1)),
 stew:()=>bowl('#a8482f',spread(16,27,chunk(9,7,'#7c3022','#d9793f','#8a3527','#e8c27a'))+spread(4,16,HERB,2)),
 curry:()=>bowl('#d9983a',`<path d="M80 22a34 34 0 0 0 0 68q-14-34 0-68z" fill="#fffaf0"/>`+spread(9,13,(x,y,i)=>chunk(10,8,'#c47a2c','#efc06a','#b9672a')(x+16,y,i))+`<g transform="translate(-17 0)">${spread(16,11,chunk(5,1.8,'#e6dcc4'))}</g>`+spread(3,8,HERB)),
 rice:()=>bowl('#f5e4b8',spread(46,30,chunk(6,2.4,'#fffaf0','#e9cf90','#fff'))+spread(14,27,dot(2.8,'#9db56c','#e58a45','#f0c93c'))+spread(4,20,HERB,2)),
 noodles:()=>plate(strands(['#efcf82','#e3bb64'])+spread(8,22,chunk(8,6,'#e58a45','#a9bf6d','#c98a5a'))+spread(4,14,HERB,1)),
 pasta:()=>plate(strands(['#f3d78f','#e6bf68'])+`<path d="M62 54c2-12 18-16 28-10 10 5 10 20-2 24-12 5-28 0-26-14z" fill="#c4523f"/>`+spread(7,10,dot(2,'#e0806a','#fff4d6'))+spread(3,8,HERB)),
 creamy:()=>plate(strands(['#f8e6b4','#eed08a'])+spread(12,24,dot(2.4,'#fffaf0','#e7b04c'))+spread(4,16,HERB)),
 bake:()=>TABLE+`<rect x="40" y="26" width="80" height="60" rx="12" fill="#cfdbe2"/><rect x="45" y="31" width="70" height="50" rx="8" fill="#eeb95a"/>`+spread(12,22,(x,y,i)=>`<ellipse cx="${80+(x-80)*1.25}" cy="${y}" rx="7" ry="4.500" fill="${['#f8dc94','#d48f3a','#fbe9b8'][i%3]}"/>`)+spread(5,16,HERB,1),
 salad:()=>bowl('#cfdca6',spread(16,27,leaf('#8fae5a','#a9c474','#7a9a4a'))+spread(6,20,dot(5,'#d4614f','#dbe8bb'))+spread(5,24,dot(2.2,'#fffaf0'),1)),
 tomato:()=>plate(spread(7,25,(x,y)=>`<circle cx="${x}" cy="${y}" r="10" fill="#cf5746"/><circle cx="${x}" cy="${y}" r="7.500" fill="#e58a78"/><path d="M${x} ${y-6}v12M${x-6} ${y}h12" stroke="#cf5746" stroke-width="1.600"/>`)+spread(5,20,HERB,1)),
 egg:()=>plate([[68,48],[92,64]].map(([x,y])=>`<path d="M${x-17} ${y}c0-13 12-17 21-13 13 3 15 14 9 22-7 9-30 7-30-9z" fill="#fffdf6" stroke="#e7d9b4"/><circle cx="${x}" cy="${y}" r="7" fill="#f2b632"/><circle cx="${x-2}" cy="${y-2}" r="2" fill="#fbdc88"/>`).join('')+spread(4,30,HERB,1)),
 omelette:()=>plate(`<path d="M48 64a33 29 0 0 1 64-8q2 10-10 13-30 8-54-5z" fill="#f3c34f"/><path d="M54 62q26 9 52-2" fill="none" stroke="#d99a2b" stroke-width="2.500" stroke-linecap="round"/>`+spread(8,17,dot(2,'#8a9c62','#d4614f'))+`<g transform="translate(0 22)">${spread(3,10,HERB)}</g>`),
 pancake:()=>plate(`<circle cx="84" cy="61" r="26" fill="#b9762f"/><circle cx="82" cy="58" r="26" fill="#d08f41"/><circle cx="79" cy="55" r="26" fill="#e7b266"/><path d="M60 52c6-14 28-16 36-4 6 10-4 12-4 20s-10 6-10-2-20 0-22-14z" fill="#a9581f" opacity=".75"/><rect x="72" y="46" width="13" height="11" rx="2" fill="#ffeeb0" transform="rotate(12 78 52)"/>`+berry(56,74)+berry(64,80)+berry(104,40)),
 chicken:()=>plate(fillet('#d79a4b','#9c5f22')+slice(101,72)+spread(3,8,(x,y,i)=>HERB(x-22,y+18,i))),
 meat:()=>plate(fillet('#a5654a','#7a4130')+spread(5,12,(x,y,i)=>chunk(12,6,'#f0c676','#e0a850')(x+16,y+18,i))+spread(3,8,(x,y,i)=>HERB(x-22,y+20,i))),
 fish:()=>plate(fillet('#efa58c','#fbd6c6')+slice(102,70)+slice(94,78,7)+spread(3,8,(x,y,i)=>HERB(x-22,y+20,i))),
 shrimp:()=>plate([[62,46,0],[92,42,70],[100,66,130],[76,76,200],[78,58,300]].map(([x,y,t])=>`<g transform="translate(${x} ${y}) rotate(${t})"><path d="M-9 6a10 10 0 1 1 16 3" fill="none" stroke="#ee9a80" stroke-width="7" stroke-linecap="round"/><path d="M-6-3l4 3M0-7v5M6-4l-4 3" stroke="#fbd6c6" stroke-width="1.500"/></g>`).join('')+slice(52,68,7)+spread(4,28,HERB,2)),
 tofu:()=>plate(spread(9,24,(x,y,i)=>`<g transform="rotate(${i*31%50-25} ${x} ${y})"><rect x="${x-7}" y="${y-7}" width="15" height="15" rx="3" fill="#c98f43"/><rect x="${x-7}" y="${y-7}" width="13" height="13" rx="3" fill="#f3d596"/></g>`)+spread(12,28,dot(1.3,'#fffaf0','#5b4a2a'))+spread(5,29,HERB,1)),
 sandwich:()=>plate(finger(48,'#a9bf6d',-6)+finger(64,'#d2714d',-2)+finger(80,'#a9bf6d',3)+finger(96,'#f0cf72',7)),
 toast:()=>plate([[64,54,-10],[96,58,9]].map(([x,y,t])=>`<g transform="translate(${x} ${y}) rotate(${t})"><path d="M-14-10c-6-8 2-13 8-12H6c6-1 14 4 8 12v26h-28z" fill="#c18a45"/><path d="M-11-10c-4-6 1-9 6-9H5c5 0 10 3 6 9v23h-22z" fill="#f2d59a"/><path d="M-7-8Q0-14 7-8L6 8Q0 12-6 8z" fill="#eebf4e"/></g>`).join('')+spread(3,8,HERB)),
 taco:()=>plate([[62,-12],[80,0],[98,12]].map(([x,t])=>`<g transform="rotate(${t} ${x} 56)"><path d="M${x-9} 30q18-8 20 26t-20 26q-6-26 0-52z" fill="#8fae5a"/><ellipse cx="${x-1}" cy="56" rx="7" ry="23" fill="#b9573f"/><path d="M${x-10} 32q12-6 13 24t-13 24q-4-24 0-48z" fill="#f0cd84" stroke="#d3a552"/></g>`).join('')+slice(80,84,6)),
 burger:()=>plate(`<path d="${scallop(14,29,7)}" fill="#a9bf6d"/><circle cx="80" cy="56" r="26" fill="#c98a3f"/><circle cx="78" cy="54" r="22" fill="#dfa758"/>`+spread(12,17,chunk(4,2.2,'#fff3d0'))),
 potato:()=>plate(spread(13,27,chunk(17,10,'#e6b357','#d99c3f','#f2cb7e'))+spread(6,26,HERB,1)),
 mash:()=>bowl('#f6e3a8',`<path d="M58 60c0-18 24-28 38-14 12 14-2 32-18 28-10-3-10-16 2-17" fill="none" stroke="#e8c978" stroke-width="5" stroke-linecap="round"/><rect x="74" y="50" width="12" height="10" rx="2" fill="#fff0ae" stroke="#e8bd3c"/>`+spread(5,26,HERB,1)),
 greens:()=>plate(spread(9,25,(x,y,i)=>`<path d="M${x} ${y}q3 8 1 13" stroke="#a9c474" stroke-width="5" stroke-linecap="round"/><path d="${scallop(7,6.5,3.6,x,y)}" fill="${i%2?'#7a9a4a':'#8fae5a'}"/>`)+spread(6,28,chunk(9,5,'#e58a45','#f0c93c'),1)),
 stuffed:()=>plate(trio((x,y)=>`<path d="${scallop(5,14,9,x,y)}" fill="${x>90?'#e0a63a':x>70?'#8fae5a':'#cf5746'}"/><circle cx="${x}" cy="${y}" r="10.500" fill="#f3dca4"/>${[[-4,-3],[4,-4],[3,4],[-4,4],[0,0]].map(([a,b],i)=>`<circle cx="${x+a}" cy="${y+b}" r="2.300" fill="${['#b9573f','#8a9c62','#e58a45'][i%3]}"/>`).join('')}`)),
 pizza:()=>plate(`<circle cx="80" cy="56" r="34" fill="#d49a4a"/><circle cx="80" cy="56" r="29" fill="#cf5f49"/><circle cx="80" cy="56" r="27" fill="#f6d98c" opacity=".85"/>`+spread(7,22,dot(5,'#c4523f'))+spread(6,22,HERB,1)+`<path d="M80 22v68M51 39l58 34M51 73l58-34" stroke="#b97f35" stroke-width="1.200"/>`),
 dip:c=>plate(spread(11,1,(x,y,i)=>{const a=i/11*360;return `<path d="M73 24l14 0-7-13z" fill="${i%2?'#efc878':'#e3b255'}" stroke="#c9953c" transform="rotate(${a} 80 56)"/>`})+`<circle cx="80" cy="56" r="25" fill="#fffefa" stroke="#56708a"/><circle cx="80" cy="56" r="20" fill="${c}"/>`+spread(9,15,dot(2.2,'#fffaf0','#d4614f','#8a9c62'))),
 porridge:()=>bowl('#f0dcb4',spread(22,29,dot(1.8,'#dcc08a','#fff6e0'))+[[62,44],[72,38],[84,37]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#fbeab0" stroke="#ecd07c"/><circle cx="${x}" cy="${y}" r="1.400" fill="#c9a24c"/>`).join('')+berry(94,64)+berry(86,70)+berry(98,54)),
 drink:c=>TABLE+`<circle cx="80" cy="56" r="33" fill="#e9f0f2" stroke="#cddbe0" stroke-width="2"/><circle cx="80" cy="56" r="28" fill="${c}"/><path d="M62 60a19 19 0 0 1 34-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>`+spread(6,14,dot(2.4,'#fff'))+`<path d="M88 50l26-34" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/><path d="M88 50l26-34" stroke="#8a9c62" stroke-width="7" stroke-dasharray="4 6"/>`+berry(68,72),
 cake:()=>plate(`<path d="M80 56L112 45A34 34 0 1 1 97 27z" fill="#e2b06c"/><path d="M80 56L107 47A29 29 0 1 1 94 31z" fill="#fff6ea"/>`+[...Array(9)].map((_,i)=>{const a=(20+i*36)*Math.PI/180;return `<circle cx="${(80+23*Math.cos(a)).toFixed(1)}" cy="${(56+23*Math.sin(a)).toFixed(1)}" r="4.500" fill="#ecd2a0"/>`}).join('')+berry(72,52)+berry(78,62)+berry(67,62)),
 choccake:()=>plate(`<path d="M80 56L112 45A34 34 0 1 1 97 27z" fill="#5d3720"/><path d="M80 56L107 47A29 29 0 1 1 94 31z" fill="#7a4a2c"/>`+[...Array(9)].map((_,i)=>{const a=(20+i*36)*Math.PI/180;return `<circle cx="${(80+23*Math.cos(a)).toFixed(1)}" cy="${(56+23*Math.sin(a)).toFixed(1)}" r="4.500" fill="#fff6ea"/>`}).join('')+berry(72,52)+berry(78,62)),
 pie:c=>plate(`<path d="${scallop(18,33,7)}" fill="#d49a4a"/><circle cx="80" cy="56" r="29" fill="${c}"/><g stroke="#efc27a" stroke-width="5" stroke-linecap="round"><path d="M62 35v42M74 28v56M86 28v56M98 35v42M59 41h42M52 53h56M52 65h56M62 77h36"/></g>`),
 cookie:(c,b)=>plate(cookie(62,46,c,b)+cookie(92,42,c,b)+cookie(100,68,c,b)+cookie(72,74,c,b)),
 brownie:(c='#6f4327',t='#8a5836')=>plate([[56,34,-6],[82,32,5],[58,60,4],[85,59,-7]].map(([x,y,r])=>`<g transform="rotate(${r} ${x+10} ${y+10})"><rect x="${x}" y="${y}" width="22" height="22" rx="3" fill="${c}"/><rect x="${x}" y="${y}" width="19" height="19" rx="3" fill="${t}"/><path d="M${x+4} ${y+7}h9M${x+7} ${y+13}h7" stroke="#fff" stroke-width="1.600" stroke-linecap="round" opacity=".5"/></g>`).join('')),
 muffin:b=>plate(trio((x,y)=>`<path d="${scallop(14,14,4,x,y)}" fill="#ecd2a0"/><path d="${scallop(8,11,5.5,x,y)}" fill="#dda455"/>${[[-4,-3],[4,-4],[2,4],[-5,4]].map(([p,q])=>`<circle cx="${x+p}" cy="${y+q}" r="2" fill="${b}"/>`).join('')}`)),
 scone:()=>plate(trio((x,y)=>`<path d="${scallop(9,13,5.5,x,y)}" fill="#cf9a52"/><circle cx="${x-1}" cy="${y-1}" r="10.500" fill="#e9c284"/><circle cx="${x}" cy="${y}" r="7" fill="#fffdf4"/><circle cx="${x+1}" cy="${y}" r="3.800" fill="#b43a4a"/>`)),
 bread:()=>plate([[60,-14],[76,-3],[92,8]].map(([x,t])=>`<g transform="translate(${x} 56) rotate(${t})"><path d="M-13-14c-6-9 3-13 9-12H8c6-1 14 4 8 12v30h-29z" fill="#b87b3a"/><path d="M-10-13c-4-6 2-9 7-9H7c5 0 9 3 6 9v26h-23z" fill="#f4dcae"/></g>`).join('')),
 flatbread:()=>plate(`<circle cx="87" cy="61" r="25" fill="#c99448"/><circle cx="75" cy="53" r="26" fill="#efd195"/>`+spread(13,20,(x,y,i)=>`<ellipse cx="${x-5}" cy="${y-3}" rx="${2+i%3}" ry="2" fill="#c98f43" opacity=".75"/>`)),
 pudding:c=>bowl('#fbf0dc',[[68,48],[92,49],[80,68]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="14" fill="${i===1?'#fff6e0':c}"/><path d="M${x-8} ${y-3}q4-7 11-6" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".7"/>`).join('')+berry(80,54)+spread(2,10,HERB)),
 fruit:()=>bowl('#fbeed2',spread(14,26,(x,y,i)=>[berry(x,y),`<circle cx="${x}" cy="${y}" r="7" fill="#fbeab0" stroke="#ecd07c"/>`,`<path d="M${x-7} ${y}a7 7 0 0 1 14 0z" fill="#f0a04b"/>`,`<circle cx="${x}" cy="${y}" r="6" fill="#b9cc85"/>`][i%4])+spread(3,14,HERB)),
 sweets:()=>plate(spread(10,26,(x,y,i)=>`<circle cx="${x}" cy="${y}" r="8" fill="${['#7a4a2c','#fff6ea','#ecd2a0'][i%3]}" stroke="#e2dcc8"/><path d="M${x-4} ${y-2}q3-4 7-2" fill="none" stroke="#fff" stroke-width="1.600" opacity=".7"/>`)),
 jar:()=>plate(`<circle cx="80" cy="56" r="26" fill="#fffefa" stroke="#56708a" stroke-width="1.500"/><circle cx="80" cy="56" r="21" fill="#b9682a"/><path d="M66 50a16 16 0 0 1 16-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="M86 62l24 22" stroke="#56708a" stroke-width="4" stroke-linecap="round"/><ellipse cx="83" cy="59" rx="8" ry="6" fill="#d9b679" transform="rotate(42 83 59)"/>`)};
const has=(r,x)=>r.ingredients.some(([k])=>x.test(k));
const CHOC=/choc|cocoa|espresso|mocha/;
const DISH=[
 // Names the general rules below would get wrong
 [/eggs in tomato|cilbir/,()=>ART.egg()],[/pizza omelet/,()=>ART.omelette()],[/muffin pizza/,()=>ART.pizza()],[/soup with garlic toast/,()=>ART.soup('#cf6a4b')],
 [/ham(burger)? fried rice|hoppin john|teriyaki|pad kra pao/,()=>ART.rice()],[/hamburger skillet|picadillo/,()=>ART.stew()],[/sloppy joe/,()=>ART.burger()],
 [/meatloaf|glazed (ham|pork)|glazed ham/,()=>ART.meat()],[/salmon cake/,()=>ART.fish()],[/glazed sweet|arancini|falafel|hush pupp/,()=>ART.potato()],
 [/snezhanka/,()=>ART.salad()],[/baba ganoush/,()=>ART.dip('#e6d3a4')],[/polenta|creamed corn/,()=>ART.mash()],[/minestrone|waterzooi/,()=>ART.brothy()],
 [/m[uü]sli/,()=>ART.porridge()],[/collard|ants on/,()=>ART.greens()],[/baked eggplant/,()=>ART.stuffed()],[/tyropita|potato pie|ackawi|rice loaf/,()=>ART.bake()],
 [/no-bake chocolate cake/,()=>ART.choccake()],[/no-bake chocolate pie/,()=>ART.pie('#6f4327')],[/tatin/,()=>ART.pie('#c98238')],[/rocky road/,()=>ART.brownie()],[/confection/,()=>ART.brownie('#c98f43','#e7b96f')],[/biscuit cake/,()=>ART.cake()],
 [/pancake|waffle|cr[eê]pe|bliny|flapjacks? \(us/,()=>ART.pancake()],
 [/smoothie|lassi|milkshake|shake\b|punch|lemonade|juice|\btea\b|coffee|cocoa\b(?!.*(bite|brownie|cookie|cake))|drink/,(r,n)=>ART.drink(CHOC.test(n)||has(r,/^(coffee|cocoa)$/)?'#a87650':/lassi/.test(n)?'#fff3dc':has(r,/berr|beet/)?'#e7a0a6':'#f6cf7a')],
 [/brownie|blondie|\bbars?\b|squares?\b|flapjack|fudge(?!.*cake)|slab/,(r,n)=>CHOC.test(n)||has(r,/cocoa|chocolatechips/)?ART.brownie():ART.brownie('#c98f43','#e7b96f')],
 [/muffin|cupcake|fairy cake/,(r,n)=>ART.muffin(CHOC.test(n)?'#5d3720':has(r,/berr/)?'#5a5f9c':'#b9762f')],
 [/scone|biscuits? (and|with)|cobbler|shortcake/,()=>ART.scone()],
 [/cookie|biscuit|snap|snickerdoodle|macaroon|crisps\b|fairing|shortbread|polvoron|jumble|pyramids|cocoa coconut/,(r,n)=>/pie/.test(n)?ART.pie('#b9485a'):ART.cookie(CHOC.test(n)?'#8a5836':undefined,has(r,/chocolatechips|cocoa/)?'#4a2c18':has(r,/raisin|driedfruit|berr/)?'#7c3040':'#b9762f')],
 [/pizza/,()=>ART.pizza()],
 [/shepherd|cottage pie|pot pie|chinois|casserole|lasagn|gratin|\bbake\b|baked (penne|pasta|ziti|macaroni)|enchilada|moussaka|quiche|frittata|strata|crumble|crisp\b|kugel|breakfast dish|pasta dish/,()=>ART.bake()],
 [/pudding|custard|mousse|ice cream|sherbet|gelatin|fool\b|trifle|sorbet|banana split|yogh?urt|sweet rice/,(r,n)=>ART.pudding(CHOC.test(n)?'#8a5836':has(r,/berr|rhubarb/)?'#eeb0b0':'#f3dca4')],
 [/\bpies?\b|tart\b|cheesecake|strudel/,(r,n)=>/spinach|tomato|meat|chicken|cheese tart/.test(n)?ART.bake():ART.pie(CHOC.test(n)?'#6f4327':/berr|cherr|plum|rhubarb/.test(n)?'#b9485a':'#e3a24a')],
 [/cake(?!.*(fish|crab|rice cake))|torte\b|gingerbread/,(r,n)=>/fishcake|crab|oatcake|rice cake|potato/.test(n)?ART.potato():CHOC.test(n)?ART.choccake():ART.cake()],
 [/fudge|candy|truffle|balls\b(?!.*meat)|toffee|caramel|brittle|chews|bites/,(r,n)=>/tofu/.test(n)?ART.tofu():/chicken/.test(n)?ART.chicken():/meat|butter ball/.test(n)?ART.stew():ART.sweets()],
 [/salsa|dip\b|guacamole|hummus|relish|chutney|spread|p[aâ]t[eé]|pesto|queso|pico|nacho|raita|tzatziki/,(r,n)=>ART.dip(/salsa|pico|tomato|relish|chutney/.test(n)?'#cf5746':has(r,/avocado/)?'#a9bf6d':has(r,/cheese/)?'#f0bf55':'#f6ecd2')],
 [/jam\b|marmalade|sauce$|syrup|gravy|dressing|vinaigrette|ketchup|marinade|seasoning|rub\b|butter$/,()=>ART.jar()],
 [/burger|slider/,()=>ART.burger()],
 [/taco|burrito|wrap|fajita|quesadilla|gyro/,()=>ART.taco()],
 [/toast|bruschetta|ants on|grilled cheese|melt|pan tomaca/,(r,n)=>/fishcake/.test(n)?ART.fish():ART.toast()],
 [/sandwich|panini|\bsub\b|hoagie/,()=>ART.sandwich()],
 [/chapati|naan|pita|flatbread|tortilla(?!.*(espa|canaria|soup))|roti|arepa|socca|vedhmi|paratha|dosa/,()=>ART.flatbread()],
 [/bread|loaf|baguette|rolls?\b|buns?\b|cornbread|corn sticks/,(r,n)=>/chicken|meat/.test(n)?ART.chicken():ART.bread()],
 [/omelet|tortilla espa|tortilla canaria/,()=>ART.omelette()],
 [/oatmeal|porridge|musli|muesli|granola|oats|congee|cereal|grits|mush\b/,()=>ART.porridge()],
 [/salad/,(r,n)=>/fruit|ambrosia/.test(n)?ART.fruit():/pasta|noodle/.test(n)?ART.noodles():/potato|russian/.test(n)?ART.potato():ART.salad()],
 [/chil[ie]\b(?!.*(potato|fish|onion|pepper|eggplant))|chili con|stew|goulash|gumbo|ragout|sambar|bourguignon|mejadra|fergese|shakshuka|eggs in tomato/,(r,n)=>/shakshuka|eggs in/.test(n)?ART.egg():ART.stew()],
 [/curry|masala|karahi|korma|vindaloo|tikka|dal\b|dhal/,(r,n)=>/noodle/.test(n)?ART.noodles():/soup/.test(n)?ART.soup('#e2a040'):ART.curry()],
 [/soup|chowder|bisque|borscht|broth|potage|gazpacho|tarator|stracciatella/,(r,n)=>/tomato|gazpacho|borscht|beet/.test(n)?ART.soup('#cf6a4b'):/pumpkin|carrot|squash|sweet potato/.test(n)?ART.soup('#e79a4a'):/lentil|pea\b|split/.test(n)?ART.soup('#c9b057'):/corn|potato|cream|mushroom|potage|cucumber|tarator|chowder/.test(n)?ART.soup('#f3e3b8'):ART.brothy()],
 [/mac(aroni)? (and|&|n) cheese|alfredo|carbonara|noodle casserole/,()=>ART.creamy()],
 [/noodle|ramen|lo mein|chow mein|pad thai|stir[- ]fr/,(r,n)=>/rice/.test(n)?ART.rice():/shrimp/.test(n)?ART.shrimp():ART.noodles()],
 [/pasta|spaghetti|penne|linguin|fettuc|ravioli|tortellini|gnocchi|macaroni|aglio|puttanesca|bolognese/,(r,n)=>/tuna|lemon|aglio|parmesan|bean/.test(n)?ART.creamy():ART.pasta()],
 [/stuffed (bell |green |red )?(pepper|tomato|zucchini|mushroom|cabbage)|stuffed-|cheese stuffed tomato/,()=>ART.stuffed()],
 [/rice|pilaf|risotto|paella|jambalaya|biryani|couscous|bulgur|quinoa|bog\b/,(r,n)=>/chicken curry/.test(n)?ART.curry():ART.rice()],
 [/shrimp|prawn/,()=>ART.shrimp()],
 [/salmon|fish|tuna|cod\b|tilapia|mackerel|halibut|trout/,()=>ART.fish()],
 [/chicken|turkey/,()=>ART.chicken()],
 [/beef|pork|steak|lamb|ham\b|sausage|meat|bacon|ribs|chops?\b|roast$/,()=>ART.meat()],
 [/tofu|tempeh/,()=>ART.tofu()],
 [/egg(?!plant)|scramble/,()=>ART.egg()],
 [/mash|colcannon/,()=>ART.mash()],
 [/potato|latke|fries|wedges|hash|plantain|tostones/,()=>ART.potato()],
 [/beans?\b|chickpea|lentil|peas\b/,(r,n)=>/green bean|peas/.test(n)?ART.greens():ART.stew()],
 [/tomato|ratatouille|caponata/,()=>ART.tomato()],
 [/apple|peach|pear|banana|fruit|berr|mango|pineapple/,()=>ART.fruit()]];
return r=>{const n=r.name.toLowerCase(),d=DISH.find(([x])=>x.test(n));
 return d?d[1](r,n):r.saved?ART.bread():r.meals.includes('t')?has(r,/cocoa|chocolatechips/)?ART.choccake():ART.cake():r.meals.includes('b')&&has(r,/^eggs$/)?ART.egg():has(r,/^(chicken|chickenbone|turkey)$/)?ART.chicken():has(r,/^(beef|stewbeef|pork|sausage|ham|bacon)$/)?ART.meat():has(r,/^(salmon|fish|tuna)$/)?ART.fish():has(r,/pasta|noodles/)?ART.pasta():has(r,/^rice$/)?ART.rice():ART.greens()};
})();
