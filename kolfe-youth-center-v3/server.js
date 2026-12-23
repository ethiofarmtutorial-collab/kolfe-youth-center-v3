const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const {DatabaseSync}=require('node:sqlite');
const DIR=process.env.DATA_DIR||path.join(__dirname,'data'),UP=path.join(DIR,'files');
fs.mkdirSync(UP,{recursive:true});
const db=new DatabaseSync(path.join(DIR,'site.db'));
const NAME='ኮልፌ ቀራንዮ ክፍለ ከተማ ወረዳ 06 ወጣቶች ሥብዕና መገንቢያ ማዕከል';
// kind: [title, role, public, fields[name,label,type]]
const L=(a,n)=>`<span class="am">${a}</span><span class="en">${n}</span>`;
const EN=[['title_en','ርዕስ በእንግሊዝኛ (አማራጭ)']];
const T={
books:['ዲጂታል ቤተ-መጻሕፍት','librarian',1,[['title','ርዕስ'],['author','ደራሲ'],['category','ምድብ'],['file','PDF (ፈቃድ ያለው ብቻ)','file'],...EN],'Digital Library'],
courses:['ነፃ ኮርሶች','librarian',1,[['title','ርዕስ'],['category','ምድብ'],['url','የYouTube ሊንክ','url'],['video','ወይም ቪዲዮ (MP4)','video'],...EN],'Free Courses'],
jobs:['የሥራ ማስታወቂያ','librarian',1,[['title','የሥራ መደብ'],['org','ድርጅት'],['details','መስፈርቶች','area'],['deadline','ማብቂያ ቀን','date'],['url','ማመልከቻ ሊንክ','url'],...EN,['details_en','መስፈርቶች በእንግሊዝኛ','area']],'Job Opportunities'],
news:['ዜናና ዝግጅቶች','librarian',1,[['title','ርዕስ'],['details','ዝርዝር','area'],['date','ቀን','date'],['photos','ፎቶዎች (ብዙ መምረጥ ይቻላል)','images'],...EN,['details_en','ዝርዝር በእንግሊዝኛ','area']],'News & Events'],
office:['የጽሕፈት ቤት መረጃ','librarian',1,[['title','የጽሕፈት ቤት ስም'],['manager','ኃላፊ/ሥራ አስኪያጅ'],['manager_phone','የኃላፊ ስልክ'],['term','የሥራ ዘመን'],['phone','የጽሕፈት ቤት ስልክ'],['email','ኢሜይል'],['telegram','Telegram channel ሊንክ','url'],['logo','Logo','images'],['users','የተጠቃሚ ወጣቶች ብዛት']],'Office'],
stock:['የአካል መጻሕፍት','librarian',0,[['title','የመጽሐፍ ስም'],['author','ደራሲ'],['category','ዓይነት'],['qty','ብዛት','number']]],
loans:['ውሰት','librarian',0,[['book','የመጽሐፍ ቁጥር (#)','number'],['name','የተዋሽ ስም'],['phone','ስልክ'],['borrowed','የተዋሰበት ቀን','date'],['due','መመለሻ ቀን','date'],['returned','የተመለሰበት ቀን (ካልተመለሰ ባዶ)','date']]]};
for(const k in T)db.exec(`CREATE TABLE IF NOT EXISTS ${k}(id INTEGER PRIMARY KEY,${T[k][3].map(f=>f[0]+' TEXT').join()})`);
for(const k in T){const h=db.prepare(`PRAGMA table_info(${k})`).all().map(c=>c.name);for(const[n]of T[k][3])if(!h.includes(n))db.exec(`ALTER TABLE ${k} ADD COLUMN ${n} TEXT`)}
db.exec('CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY,hash TEXT,role TEXT)');
const hash=(p,s=crypto.randomBytes(16).toString('hex'))=>s+':'+crypto.scryptSync(p,s,32).toString('hex');
const same=(p,h)=>crypto.timingSafeEqual(Buffer.from(hash(p,h.split(':')[0])),Buffer.from(h));
const addUser=(n,p,r)=>db.prepare('INSERT OR REPLACE INTO users VALUES(?,?,?)').run(n,hash(p),r);
// TEST PASSWORDS - change before going public
if(!db.prepare("SELECT 1 FROM users WHERE role='admin'").get()){
 addUser('admin',process.env.ADMIN_PASSWORD||'ABCDEFfdase@20076A','admin');
 if(!process.env.ADMIN_PASSWORD)addUser('librarian','Library@Test2026','librarian')}
const sessions=new Map(),fails=new Map();
const e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CSS=`:root{--g:#146c43;--d:#0f5132;--y:#f4b400;--bg:#fbf8ef;--t:#1d211f}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--t);font:16px/1.6 'Noto Sans Ethiopic',sans-serif}
html[lang=am] .en,html[lang=en] .am{display:none}a{color:var(--g)}.w{max-width:760px;margin:auto}main{padding:14px}img,video{max-width:100%}
header{background:#fff;border-bottom:4px solid var(--g);position:sticky;top:0;z-index:2}.bar{display:flex;align-items:center;gap:8px;padding:8px 10px}.bar img{width:40px;height:40px;object-fit:contain}.name{flex:1;min-width:0;font-weight:700;font-size:13px;line-height:1.35}
.bar button,summary{width:auto;margin:0;padding:4px 8px;background:none;color:var(--t);border:1px solid #ccc;border-radius:20px;cursor:pointer;font-size:13px;white-space:nowrap}summary{list-style:none}.bar>a{text-decoration:none}nav{position:absolute;left:0;right:0;top:100%;background:#fff;padding:8px 16px;box-shadow:0 8px 12px #0002}nav a{display:block;padding:7px}
.hero{background:#0d1b2a;color:#fff;border-bottom:6px solid var(--g)}.hero>img{display:block;width:100%}.hero>div{position:relative;margin-top:-44px;padding:28px 14px 18px;background:linear-gradient(#0d1b2a00,#0d1b2a 44px)}.hero h1{margin:0;font-size:clamp(19px,5.6vw,30px)}.hero p{margin:6px 0}.hero a{display:inline-block;padding:8px 14px;margin:4px 6px 0 0;border:1px solid #fff;border-radius:8px;color:#fff;text-decoration:none;font-weight:700}.hero a.y{background:var(--y);border-color:var(--y);color:#111}
.card{display:flex;gap:12px;align-items:center;color:var(--t);text-decoration:none}.card i{font-size:34px;font-style:normal}.card div{flex:1}.card em{background:var(--y);border-radius:20px;padding:1px 9px;font-size:12px;font-style:normal;text-align:center}
article,.card{background:#fff;padding:14px;margin:10px 0;border-radius:12px;box-shadow:0 2px 8px #0001;overflow-wrap:anywhere}.stats,.gal{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}.stats b{display:block;font-size:26px;color:var(--d)}.gal img{aspect-ratio:4/3;object-fit:cover;border-radius:8px}
input,textarea,button{font:inherit;width:100%;padding:10px;margin:4px 0}button{background:var(--g);color:#fff;border:0;border-radius:8px}footer{background:#14213d;color:#fff;padding:18px;font-size:14px}footer a{color:var(--y)}:focus-visible{outline:3px solid var(--y)}`;
const office=()=>db.prepare('SELECT * FROM office ORDER BY id DESC').get()||{};
const link=u=>/^https?:\/\//.test(u||'');
function page(res,title,body,u,code=200,home){
 const o=office(),links=[['/','መነሻ','Home'],['/about','ስለ እኛ','About'],...['books','courses','jobs','news','office'].map(k=>['/'+k,T[k][0],T[k][4]]),['/qr','QR','QR'],u?['/panel','ፓነል','Panel']:['/login','ግባ','Log in']];
 res.writeHead(code,{'Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});
 res.end(`<!doctype html><html lang="am" translate="no"><meta charset="utf-8"><meta name="google" content="notranslate"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Ethiopic:wght@400;700&display=swap" rel="stylesheet"><style>${CSS}</style><script>try{document.documentElement.lang=localStorage.lang||'am'}catch{}</script>
<header><div class="bar w"><img src="${o.logo?'/files/'+e(o.logo.split(',')[0]):'/public/logo.jpg'}" alt="logo"><div class="name">${L('ኮልፌ ቀራንዮ ክፍለ ከተማ ወረዳ 06 ወጣቶች ሥብዕና መገንቢያ ማዕከል','Kolfe Keranyo Sub-City Woreda 06 Youth Personality Development Center')}</div><button onclick="const d=document.documentElement;d.lang=d.lang=='am'?'en':'am';try{localStorage.lang=d.lang}catch{}">AM | EN</button><a href="/books#s" aria-label="Search">🔍</a><details><summary aria-label="Menu">☰</summary><nav>${links.map(l=>`<a href="${l[0]}">${L(l[1],l[2])}</a>`).join('')}</nav></details></div></header>
<div class="w">${home||''}<main>${home?'':`<h2>${e(title)}</h2>`}${body}</main></div><footer><div class="w"><b>${L('ኮልፌ ቀራንዮ ወረዳ 06፣ አዲስ አበባ','Kolfe Keranyo Woreda 06, Addis Ababa')}</b><br>${[o.phone,o.email].filter(Boolean).map(e).join(' · ')} ${link(o.telegram)?`<a href="${e(o.telegram)}">Telegram</a>`:''}<p>Developed by Nebyu Muzyen (MA in Project Management)<br>0942146300 · Telegram @N432nn · nebamom609@gmail.com</p></div></footer></html>`)}
const show=(k,r)=>`<article>${k=='stock'||k=='loans'?'<b>#'+r.id+'</b>':''}${T[k][3].map(([n,l,t])=>{const v=r[n];if(!v||n.endsWith('_en'))return'';
 if(n=='title'||n=='details')return`<div>${n=='title'?'<b>':''}${L(e(v),e(r[n+'_en']||v))}${n=='title'?'</b>':''}</div>`;
 if(t=='file')return`<a href="/files/${e(v)}">${L('አንብብ','Read')}</a> · <a href="/files/${e(v)}?dl=1">${L('አውርድ','Download')}</a>`;
 if(t=='video')return`<video controls preload="metadata" src="/files/${e(v)}"></video>`;
 if(t=='images')return v.split(',').map(f=>`<img src="/files/${e(f)}" alt="">`).join('');
 if(t=='url')return link(v)?`<div><a href="${e(v)}" target="_blank" rel="noopener">${L('ክፈት','Open')}</a></div>`:'';
 return`<div>${e(v)}</div>`}).join('')}${k=='loans'&&!r.returned?`<b>${r.due<new Date().toISOString().slice(0,10)?'ጊዜው ያለፈ':'አልተመለሰም'}</b>`:''}</article>`;
const rows=(k,q='')=>db.prepare(`SELECT * FROM ${k} ORDER BY id DESC`).all().filter(r=>Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase()));
const input=([n,l,t],v='')=>t=='area'?`<label>${l}<textarea name="${n}">${e(v)}</textarea></label>`:`<label>${l}<input name="${n}" type="${t=='video'||t=='images'?'file':t||'text'}" ${t=='file'?'accept=".pdf"':t=='video'?'accept="video/mp4"':t=='images'?'accept="image/jpeg,image/png" multiple':`value="${e(v)}"`}></label>`;
const go=(res,to,cookie)=>{res.writeHead(303,{Location:to,...(cookie&&{'Set-Cookie':cookie})});res.end()};
async function form(req){const a=[];let n=0;for await(const c of req){if((n+=c.length)>100e6)throw Error('ፋይሉ ከ100MB በላይ ነው');a.push(c)}
 return new Response(Buffer.concat(a),{headers:{'content-type':req.headers['content-type']}}).formData()}
http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://x'),p=url.pathname,q=url.searchParams,post=req.method=='POST';
 const sid=/sid=(\w+)/.exec(req.headers.cookie||'')?.[1];let u=sessions.get(sid);if(u&&u.exp<Date.now())u=null;
 if(post&&req.headers.origin&&new URL(req.headers.origin).host!=req.headers.host)return page(res,'ተከልክሏል','',u,403);
 if(p=='/'){const n=k=>rows(k).length;
  const hero=`<section class="hero"><img src="/public/hero.jpg" alt=""><div><h1>እንኳን ደህና መጡ! | Welcome.</h1><p>የወጣቶች መማሪያ፣ ማንበቢያና ስፖርት ማዕከል<br><small>A vibrant center where youth learn, read, and do sports.</small></p><a class="y" href="#s">አሁኑኑ ይጀምሩ / Get Started</a><a href="/about">ስለ እኛ / About Us</a></div></section>`;
  const cards=[['books','📖','አዲስ',`${n('books')} Books`,'መጻሕፍትና የጥናት ግብዓቶች','Books and study materials'],['courses','🎓','Active',n('courses'),'የክህሎትና የሥራ ፈጠራ ሥልጠናዎች','Skills and entrepreneurship training'],['jobs','💼','አዲስ የወጣ',`${n('jobs')} Openings`,'ለወጣቶች ክፍት የሥራ ዕድሎች','Jobs and apprenticeships for youth'],['news','📅','በቅርቡ',n('news'),'ውድድሮች፣ ዝግጅቶችና ስብሰባዎች','Tournaments, expos and meetings']];
  return page(res,'ኮልፌ ቀራንዮ ክፍለ ከተማ ወረዳ 06 ወጣቶች ሥብዕና መገንቢያ ማዕከል',`<div id="s">${cards.map(([k,i,b,c,a,x])=>`<a class="card" href="/${k}"><i>${i}</i><div><b>${L(T[k][0],T[k][4])}</b><br><small>${L(a,x)}</small></div><em>${b}<br>${c}</em></a>`).join('')}</div><div class="stats">${[[e(office().users||'—'),'ወጣቶች ተጠቃሚ','Youth users'],[n('courses'),'ነፃ ኮርሶች','Free courses'],[n('news'),'ዝግጅቶች','Events']].map(([v,a,x])=>`<div><b>${v}</b>${L(a,x)}</div>`).join('')}</div><div class="gal">${[1,2,3].map(i=>`<img src="/public/g${i}.jpg" alt="">`).join('')}</div>`,u,200,hero)}
 if(p.startsWith('/public/')){const f=path.join(__dirname,'public',path.basename(p));if(!fs.existsSync(f))return page(res,'404','',u,404);res.writeHead(200,{'Content-Type':'image/jpeg'});return fs.createReadStream(f).pipe(res)}
 if(p=='/about')return page(res,'ስለ እኛ | About',`<article><h3>${L('ራዕይ','Vision')}</h3>${L('በ2022 ዓ.ም ተሳታፊና ተጠቃሚ የሆነ ወጣት፤ ስፖርትን ባህሉ ያደረገ ህብረተሰብ እና ተወዳዳሪና ውጤታማ የሆነ ስፖርተኛ ተፈጥሮ ማየት።','By 2022 E.C., to see engaged and benefiting youth, a society with a sporting culture, and competitive athletes.')}<h3>${L('ተልዕኮ','Mission')}</h3>${L('ማዕከላትና ማዘውተሪያ ስፍራዎችን በማስፋፋት፣ ማህበራትን በማጠናከር እና ተሳትፎ ፕሮግራሞችን በመዘርጋት ወጣቶችን በአመለካከትና በክህሎት መቅረጽ፣ የስፖርት ልማትን ማዘመን።','Expand centers and sports grounds, strengthen associations and run participation programs that build youth attitudes and skills, and modernize sports development.')}<h3>${L('እሴቶች','Values')}</h3>${L('ግልፀኝነት፣ አገልጋይነት፣ አሳታፊነት፣ ፍትሃዊነት፣ በቡድን መስራት፣ ማህበረሰባዊነት፣ ዝግጁነት፣ ተጠያቂነት','Transparency, service, participation, fairness, teamwork, community, readiness, accountability')}</article>`,u);
 if(p=='/qr')return page(res,'QR ኮድ',`<p>ኮዱን ተጭነው ይያዙና ያስቀምጡ፣ ወይም ያትሙ።</p><div id="q"></div><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script><script>for(const p of ['','books','courses','jobs','office']){const d=document.createElement('article');d.textContent=location.origin+'/'+p;q.append(d);new QRCode(d,location.origin+'/'+p)}</script>`,u);
 if(p.startsWith('/files/')){const f=path.join(UP,path.basename(p));if(!fs.existsSync(f))return page(res,'አልተገኘም','',u,404);
  res.writeHead(200,{'Content-Type':{'.pdf':'application/pdf','.mp4':'video/mp4','.jpg':'image/jpeg','.png':'image/png'}[path.extname(f)],'Content-Disposition':q.get('dl')?'attachment':'inline'});return fs.createReadStream(f).pipe(res)}
 if(p=='/login'){let msg='';if(post){const d=await form(req),ip=req.socket.remoteAddress+d.get('name');let x=fails.get(ip);if(!x||x.until<Date.now())x={n:0,until:Date.now()+9e5};
   const r=db.prepare('SELECT * FROM users WHERE name=?').get(d.get('name'));
   if(x.n<5&&r&&same(d.get('password'),r.hash)){const s=crypto.randomBytes(24).toString('hex');sessions.set(s,{name:r.name,role:r.role,exp:Date.now()+288e5});return go(res,'/panel',`sid=${s};HttpOnly;SameSite=Strict;Path=/;Max-Age=28800${req.headers['x-forwarded-proto']=='https'?';Secure':''}`)}
   x.n++;fails.set(ip,x);msg='<p>ስም ወይም የይለፍ ቃል ተሳስቷል (ከ5 ሙከራ በኋላ 15 ደቂቃ ይጠብቁ)</p>'}
  return page(res,'ግባ',msg+`<form method="post" enctype="multipart/form-data">${input(['name','የተጠቃሚ ስም'])}${input(['password','የይለፍ ቃል','password'])}<button>ግባ</button></form>`,u)}
 if(p=='/panel'){if(!u)return go(res,'/login');
  const mine=Object.keys(T).filter(k=>u.role=='admin'?true:T[k][1]=='librarian');
  return page(res,'ፓነል',mine.map(k=>`<article><a href="/edit/${k}">${T[k][0]}</a> (${rows(k).length})</article>`).join('')+(u.role=='admin'?'<article><a href="/users">የላይብረሪ ባለሙያ አካውንት</a></article>':'')+'<form method="post" action="/logout"><button>ውጣ</button></form>',u)}
 if(p=='/logout'&&post){sessions.delete(sid);return go(res,'/')}
 if(p=='/users'){if(u?.role!='admin')return go(res,'/login');let msg='';
  if(post){const d=await form(req),n=d.get('name').trim(),pw=d.get('password');
   if(d.get('delete')){db.prepare("DELETE FROM users WHERE name=? AND role='librarian'").run(n);for(const[s,v]of sessions)if(v.name==n)sessions.delete(s);msg='ተሰርዟል'}
   else if(n&&n!='admin'&&pw.length>=10){addUser(n,pw,'librarian');msg='ተቀምጧል'}else msg='ስም እና ቢያንስ 10 ፊደል የይለፍ ቃል ያስገቡ'}
  return page(res,'የላይብረሪ ባለሙያ',`<p>${msg}</p><form method="post" enctype="multipart/form-data">${input(['name','ስም'])}${input(['password','የይለፍ ቃል','password'])}<button>አስቀምጥ</button><button name="delete" value="1">አካውንት ሰርዝ</button></form>`,u)}
 const m=/^\/(edit\/)?(\w+)$/.exec(p),k=m?.[2];
 if(!Object.hasOwn(T,k))return page(res,'አልተገኘም','',u,404);
 const [title,role,pub,F]=T[k];
 if(!m[1]){if(!pub)return page(res,'አልተገኘም','',u,404);
  return page(res,title,`<form><input name="q" placeholder="ፈልግ / Search" value="${e(q.get('q'))}"></form>`+(rows(k,q.get('q')||'').map(r=>show(k,r)).join('')||'<p>እስካሁን ምንም አልተመዘገበም።</p>'),u)}
 if(!u||(u.role!='admin'&&u.role!=role))return go(res,'/login');
 if(post){const d=await form(req),id=+d.get('id')||null;
  if(d.get('delete')){db.prepare(`DELETE FROM ${k} WHERE id=?`).run(id);return go(res,p)}
  const old=id?db.prepare(`SELECT * FROM ${k} WHERE id=?`).get(id):{};const vals=[];
  for(const[n,,t]of F){let v=d.get(n);
   if(t=='file'){const f=v;v=old.file||'';if(f?.size){const b=Buffer.from(await f.arrayBuffer());if(b.subarray(0,4).toString()!='%PDF')throw Error('PDF ብቻ ይጫኑ');v=crypto.randomUUID()+'.pdf';fs.writeFileSync(path.join(UP,v),b)}}
   if(t=='video'){const f=v;v=old[n]||'';if(f?.size){if(f.type!='video/mp4')throw Error('MP4 ብቻ ይጫኑ');v=crypto.randomUUID()+'.mp4';fs.writeFileSync(path.join(UP,v),Buffer.from(await f.arrayBuffer()))}}
   if(t=='images'){const a=[];for(const f of d.getAll(n))if(f.size){const b=Buffer.from(await f.arrayBuffer()),x=b[0]==255?'.jpg':b[0]==137?'.png':null;if(!x)throw Error('JPG ወይም PNG ብቻ ይጫኑ');const id=crypto.randomUUID()+x;fs.writeFileSync(path.join(UP,id),b);a.push(id)}v=a.join()||old[n]||''}
   vals.push(String(v||'').trim())}
  if(!vals[0])throw Error('የመጀመሪያውን ሳጥን ይሙሉ');
  if(k=='loans'&&!vals[5]){const s=db.prepare('SELECT qty FROM stock WHERE id=?').get(+vals[0]);const out=db.prepare("SELECT count(*) n FROM loans WHERE book=? AND returned='' AND id!=?").get(vals[0],id||0).n;if(!s||out>=+s.qty)throw Error('መጽሐፉ የለም ወይም ሁሉም ተውሰዋል')}
  db.prepare(`INSERT OR REPLACE INTO ${k}(id,${F.map(f=>f[0])}) VALUES(?${',?'.repeat(F.length)})`).run(id,...vals);return go(res,p)}
 const cur=db.prepare(`SELECT * FROM ${k} WHERE id=?`).get(+q.get('id')||0)||{};
 return page(res,title,`<form method="post" enctype="multipart/form-data"><input type="hidden" name="id" value="${e(cur.id)}">${F.map(f=>input(f,cur[f[0]])).join('')}<button>አስቀምጥ</button></form><form><input name="q" placeholder="ፈልግ"></form>`+rows(k,q.get('q')||'').map(r=>show(k,r)+`<form method="post" enctype="multipart/form-data" onsubmit="return confirm('ይሰረዝ?')"><a href="?id=${r.id}">አስተካክል</a><input type="hidden" name="id" value="${r.id}"><button name="delete" value="1">ሰርዝ</button></form>`).join(''),u);
}catch(x){if(!res.headersSent)page(res,'ስህተት',`<p>${e(x.message)}</p>`,null,400);else res.end()}}).listen(process.env.PORT||3000);
