

/* ===== v2.3: семейная книга с вёрсткой ===== */
const bkEsc=t=>String(t==null?'':t).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[m]);
const BK_TH={classic:{acc:'#7a4e2d',acc2:'#b08d57',bg:'#fffaf0',ink:'#2b2118',rule:'#d6c29a',fh:"Georgia,'Times New Roman','PT Serif',serif"},
modern:{acc:'#2f6f62',acc2:'#52796f',bg:'#ffffff',ink:'#1f2a2e',rule:'#b9d2cb',fh:"'Segoe UI',Arial,'Noto Sans',sans-serif"},
mono:{acc:'#222222',acc2:'#666666',bg:'#ffffff',ink:'#111111',rule:'#999999',fh:"Georgia,'Times New Roman',serif"}};
const BK_FONT={serif:"Georgia,'Times New Roman','PT Serif',serif",sans:"'Segoe UI',Arial,'Noto Sans',sans-serif"};
let bkLife=p=>{const qy=k=>{const y=(p[k]||'').slice(0,4);return y?((p[k+'Q']==='abt'?'ок. ':p[k+'Q']==='bef'?'до ':p[k+'Q']==='aft'?'после ':'')+y):'';};const b=qy('birth'),d=qy('death');if(p.death||p.deathUnk)return(b||'?')+' — '+(d||'?');return b?'род. '+b:'';};
function bkOpts(){let o={};try{o=JSON.parse(localStorage.getItem('bkOpts')||'{}');}catch(e){}if(o.layout===undefined&&o.newpage===false)o.layout='auto';if(o.theme==='mono'){o.theme='classic';if(!o.color)o.color='bw';}return Object.assign({title:'Семейная книга',sub:'',paper:'a4',purpose:'home',color:'color',layout:'auto',index:true,theme:'classic',font:'serif',order:'gen',tree:true,notes:true,src:true,gal:true,onlyHl:false},o);}
function bkRead(){const o={title:$('#bkTitle').value.trim()||'Семейная книга',sub:$('#bkSub').value.trim(),paper:$('#bkPaper').value,purpose:$('#bkFor').value,color:$('#bkColor').value,layout:$('#bkLay').value,index:$('#bkIdx').checked,theme:$('#bkTheme').value,font:$('#bkFont').value,order:$('#bkOrder').value,tree:$('#bkTree').checked,notes:$('#bkNotes').checked,src:$('#bkSrc').checked,gal:$('#bkGal').checked,onlyHl:$('#bkHl').checked};localStorage.setItem('bkOpts',JSON.stringify(o));return o;}

/* ===== v4.2: семейная книга по листам ===== */
const BK_PP={a4:{w:210,h:297,fs:10.4,lh:1.5,ph:[36,48],gal:46,top:20,bot:22,side:18,gut:23,out:15,hf:9,lab:27,ie:5.2},
a5:{w:148,h:210,fs:9.2,lh:1.45,ph:[27,36],gal:33,top:15,bot:17,side:13,gut:17,out:11,hf:7,lab:22,ie:4.8}};
const BK_PAL={classic:{acc:'#7a4e2d',acc2:'#b08d57',bg:'#fffdf8',ink:'#2b2118',rule:'#d6c29a',tint:'#f7f0e1'},
modern:{acc:'#2f6f62',acc2:'#52796f',bg:'#ffffff',ink:'#1f2a2e',rule:'#b9d2cb',tint:'#eef5f3'},
mono:{acc:'#1a1a1a',acc2:'#555555',bg:'#ffffff',ink:'#111111',rule:'#8a8a8a',tint:'#ffffff'}};
function bkChunks(t,max){const out=[];let s=String(t||'').trim();while(s.length>max){let cut=-1;const re=/[.!?…»”)]\s+/g;let m;while((m=re.exec(s))&&m.index+m[0].length<=max)cut=m.index+m[0].length;if(cut<max*.4){const sp=s.lastIndexOf(' ',max);cut=sp>max*.4?sp+1:max;}out.push(s.slice(0,cut).trim());s=s.slice(cut).trim();}if(s)out.push(s);return out;}
function bkCss(o,P,pal,fb,fh,G){const bw=o.color==='bw',w=P.w,h=P.h;
const pos=(cls,l)=>`.pg.${cls} .in,.pg.${cls} .hd,.pg.${cls} .ft{left:${l}mm}`;
return `:root{--acc:${pal.acc};--acc2:${pal.acc2};--bg:${pal.bg};--ink:${pal.ink};--rule:${pal.rule};--tint:${pal.tint};--fh:${fh};--fb:${fb}}
@page{size:${w}mm ${h}mm;margin:0}
*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#d9d5cc;color:var(--ink);font:${P.fs}pt/${P.lh} var(--fb);hyphens:auto;-webkit-hyphens:auto}
.pg{position:relative;width:${w}mm;height:${h}mm;background:var(--bg);overflow:hidden;margin:8mm auto;box-shadow:0 2px 14px rgba(0,0,0,.28);break-after:page;page-break-after:always}
.pg:last-child{break-after:auto;page-break-after:auto}
@media print{body{background:none}.pg{margin:0;box-shadow:none}}
.pg .in{position:absolute;top:${P.top}mm;width:${G.cw}mm;height:${G.ch}mm;overflow:hidden}
.pg .hd,.pg .ft{position:absolute;width:${G.cw}mm;font:italic ${P.fs-1.6}pt var(--fb);color:var(--acc2)}
.pg .hd{top:${P.hf}mm;border-bottom:.25mm solid var(--rule);padding-bottom:1mm;display:flex;justify-content:space-between;gap:4mm}
.pg .ft{bottom:${P.hf}mm;text-align:center;font-style:normal;font-size:${P.fs-.4}pt;color:var(--acc)}
${pos('R',G.lR)}${pos('L',G.lL)}
${G.print?'.pg.R .ft{text-align:right}.pg.L .ft{text-align:left}':''}
.b{display:flow-root}
a{color:inherit;text-decoration:none}
.chap{padding:${P.h>250?18:10}mm 0 6mm;text-align:center}.chap .rn{font:700 ${P.h>250?46:34}pt/1 var(--fh);color:var(--acc2);opacity:.55}.chap h1{font:700 ${P.h>250?27:21}pt/1.15 var(--fh);color:var(--acc);margin:2mm 0 2mm}.chap .n{font-style:italic;color:var(--acc2)}.chap .hr{width:42mm;height:.5mm;background:var(--acc2);margin:4mm auto 0}
.pn{padding-bottom:1.5mm}.pn.sep{border-top:.35mm solid var(--rule);padding-top:5mm;margin-top:3mm}
.ph{display:flex;gap:6mm;align-items:flex-end;padding-bottom:3mm;border-bottom:.35mm solid var(--rule);margin-bottom:3mm}
.pf{width:${P.ph[0]}mm;height:${P.ph[1]}mm;flex:none;border:.4mm solid var(--acc2);padding:.9mm;background:#fff}.pf img{width:100%;height:100%;object-fit:cover;display:block}
.ini{width:${P.ph[0]*.55}mm;height:${P.ph[0]*.55}mm;flex:none;border-radius:50%;border:.4mm solid var(--acc2);display:flex;align-items:center;justify-content:center;font:700 ${P.h>250?22:17}pt var(--fh);color:var(--acc);background:var(--tint)}
.pt{flex:1;min-width:0}.pt h2{font:700 ${P.h>250?19:15.5}pt/1.15 var(--fh);color:var(--acc);margin:0 0 1.2mm}.life{font:italic ${P.h>250?12:10.5}pt var(--fh);color:var(--acc2)}.aka{font-size:.88em;color:var(--acc2);margin-top:.8mm}.pt .orn{color:var(--acc2);margin-top:1mm;font-size:11pt}
dl.fx{display:grid;grid-template-columns:max-content 1fr;gap:.6mm 4mm;margin:0 0 2.5mm;padding:2.2mm 3.2mm;background:var(--tint);border-left:.9mm solid var(--acc2)}
dl.fx dt{color:var(--acc2);font-weight:700;font-size:.9em}dl.fx dd{margin:0}
.fam .fr{display:flex;gap:3mm;padding:.8mm 0;border-bottom:.2mm dotted var(--rule)}.fam .fr b{flex:none;width:${P.lab}mm;color:var(--acc2);font-size:.9em}.fam .fr span{flex:1;min-width:0}
h3.sh{font:700 ${P.fs+1}pt var(--fh);color:var(--acc);text-transform:uppercase;letter-spacing:.07em;margin:4mm 0 1.5mm;display:flex;align-items:center;gap:3mm}h3.sh::after{content:'';flex:1;border-top:.3mm solid var(--rule)}
.ev{display:flex;gap:3mm;padding:.5mm 0 .5mm 3mm;margin-left:1.5mm;border-left:.5mm solid var(--acc2);position:relative}.ev::before{content:'';position:absolute;left:-1.25mm;top:2.1mm;width:2mm;height:2mm;border-radius:50%;background:var(--acc2)}.ev .d{flex:none;width:${P.lab-4}mm;font-weight:700;color:var(--acc)}
.sp p{margin:0 0 1.6mm;text-align:justify;text-indent:5mm}.sp p.c{text-indent:0}.sp p.mdh{font-weight:700;margin-top:2mm;text-align:left;text-indent:0}.sp p.mdli{padding-left:4mm;text-indent:-3.2mm}.sp p.mdq{font-style:italic;margin-left:6mm;text-indent:0}.sp a{color:inherit;text-decoration:none}.sp p.dc::first-letter{font:700 2.7em/.8 var(--fh);float:left;color:var(--acc);padding:.8mm 1.4mm 0 0}
.sr{font-size:.92em;color:#444;padding:.2mm 0 .2mm 4mm;position:relative}.sr::before{content:'•';position:absolute;left:0;color:var(--acc2)}
.gr{display:grid;grid-template-columns:1fr 1fr;gap:4mm;padding-bottom:2mm}figure.gi{margin:0;break-inside:avoid}figure.gi img{width:100%;height:${P.gal}mm;object-fit:contain;background:var(--tint);border:.3mm solid var(--rule);display:block}figure.gi figcaption{font-size:.82em;text-align:center;color:var(--acc2);height:4.5mm;overflow:hidden}
.tc h4{font:700 ${P.fs+.6}pt var(--fh);color:var(--acc);margin:3mm 0 1mm;border-bottom:.3mm solid var(--rule)}.te{display:flex;align-items:baseline;gap:1.5mm;height:${P.ie+.6}mm;line-height:${P.ie+.6}mm;overflow:hidden;white-space:nowrap}.te a{flex:none;max-width:78%;overflow:hidden;text-overflow:ellipsis}.te i{flex:1;border-bottom:.25mm dotted var(--acc2);transform:translateY(-.8mm)}.te s{text-decoration:none;color:var(--acc2);font-size:.88em}.te b{flex:none;font-weight:400;color:var(--acc)}
.th{font:700 ${P.h>250?24:19}pt/1.2 var(--fh);color:var(--acc);margin:0 0 4mm;height:${P.h>250?14:11}mm}
.cols{column-count:2;column-gap:8mm;column-fill:auto}.ie{display:flex;align-items:baseline;gap:1.5mm;height:${P.ie}mm;line-height:${P.ie}mm;overflow:hidden;white-space:nowrap;break-inside:avoid}.ie span{flex:none;max-width:80%;overflow:hidden;text-overflow:ellipsis}.ie i{flex:1;border-bottom:.25mm dotted var(--acc2);transform:translateY(-.8mm)}.ie b{flex:none;font-weight:400;color:var(--acc);font-size:.92em}
.cv{display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:${P.h>250?35:24}mm ${P.h>250?30:20}mm}.cv::before{content:'';position:absolute;inset:${P.h>250?12:9}mm;border:.55mm solid var(--acc2)}.cv::after{content:'';position:absolute;inset:${P.h>250?15:11.5}mm;border:.2mm solid var(--acc2)}
.cv .orn{font-size:${P.h>250?46:34}pt;color:var(--acc2);margin-bottom:10mm}.cv h1{font:700 ${P.h>250?38:28}pt/1.15 var(--fh);color:var(--acc);margin:0}.cv .hr{width:55mm;height:.6mm;background:var(--acc2);margin:10mm 0}.cv .sub{font:italic ${P.h>250?17:13}pt var(--fh);color:var(--acc2);margin-bottom:5mm}.cv .sub2{font-size:${P.h>250?13:10.5}pt;color:var(--ink)}.cv .foot{position:absolute;bottom:${P.h>250?24:18}mm;left:0;right:0;font-size:${P.h>250?10:8.5}pt;color:var(--acc2)}
.nt{padding-top:4mm}.nt .ln{height:${P.ie+2.2}mm;border-bottom:.2mm solid var(--rule)}.nt h3{font:italic 13pt var(--fh);color:var(--acc2);text-align:center;margin:0 0 4mm}
.tl{position:absolute;left:0;top:0;transform-origin:0 0}.tl img{width:100%;height:100%;display:block}
${bw?'.pf img,figure.gi img{filter:grayscale(1)}.pf{background:#fff}.ini{background:#fff}':''}`;}
async function bkMeasure(css,cwmm,htmls){const fr=document.createElement('iframe');fr.style.cssText='position:fixed;left:-99999px;top:0;width:'+(cwmm+20)+'mm;height:800px;border:0;visibility:hidden';document.body.appendChild(fr);
const d=fr.contentDocument;d.open();const px='data:image/gif;base64,R0lGODlhAQABAAAAACw=';
d.write('<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><style>'+css+'</style></head><body><div style="width:'+cwmm+'mm">'+htmls.map(x=>'<div class="b">'+x.replace(/src="data:[^"]*"/g,'src="'+px+'"')+'</div>').join('')+'</div></body></html>');d.close();
await new Promise(r=>setTimeout(r,80));if(d.fonts&&d.fonts.ready)try{await d.fonts.ready;}catch(e){}
const hs=[...d.querySelectorAll('body>div>.b')].map(e=>e.getBoundingClientRect().height);fr.remove();return hs;}
function bkPack(items,hs,cap,base,recto){const pages=[];let cur=null,y=0;const np=()=>{cur={idx:[]};pages.push(cur);y=0;};
for(let i=0;i<items.length;i++){const b=items[i];let need=hs[i];if(b.keep){let j=i;while(items[j].keep&&j+1<items.length&&j-i<3){j++;need+=hs[j];}}
const forced=cur&&cur.idx.length>0&&(b.brk==='page'||b.brk==='recto'||(b.brk==='soft'&&y>cap*.5));
if(!cur||forced||(y+need>cap&&cur.idx.length>0)){np();if(recto&&b.brk==='recto'&&((base+pages.length)%2===0)){cur.blank=true;np();}}
cur.idx.push(i);y+=hs[i];}return pages;}
async function bkHtml(o,progress){
const P=BK_PP[o.paper]||BK_PP.a4,bw=o.color==='bw',print=o.purpose==='print',th=BK_TH[bw?'mono':(o.theme==='modern'?'modern':'classic')],pal=BK_PAL[bw?'mono':(o.theme==='modern'?'modern':'classic')],fb=BK_FONT[o.font]||BK_FONT.serif,fh=th.fh;
const G={print,cw:P.w-(print?P.gut+P.out:2*P.side),ch:P.h-P.top-P.bot,lR:print?P.gut:P.side,lL:print?P.out:P.side};
const css=bkCss(o,P,pal,fb,fh,G),capPx=(G.ch-1.5)*96/25.4;
let list=[...people.values()];if(o.onlyHl&&hl)list=list.filter(p=>hl.set.has(p.id));
const inSet=new Set(list.map(p=>p.id)),gen=computeGen(),nameSort=(a,b)=>fullName(a).localeCompare(fullName(b),'ru');
let chapters=[];
if(o.order==='gen'){const m=new Map();for(const p of list){const g=gen.get(p.id)||0;if(!m.has(g))m.set(g,[]);m.get(g).push(p);}
const rom=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'];[...m.keys()].sort((a,b)=>a-b).forEach((g,i)=>chapters.push({t:'Поколение '+(rom[i]||i+1),rn:rom[i]||String(i+1),ps:m.get(g).sort((a,b)=>(a.birth||'9999').localeCompare(b.birth||'9999')||nameSort(a,b))}));}
else if(o.order==='birth')chapters=[{t:'Люди рода по году рождения',ps:list.sort((a,b)=>(a.birth||'9999').localeCompare(b.birth||'9999')||nameSort(a,b))}];
else chapters=[{t:'Люди рода по алфавиту',ps:list.sort(nameSort)}];
const link=id=>{const p=people.get(id);if(!p)return'';return inSet.has(id)?'<a href="#p'+id+'">'+bkEsc(fullName(p))+'</a>':bkEsc(fullName(p));};
const names=ids=>[...new Set(ids)].filter(i=>people.has(i));
const rich=p=>!!p.photo||(p.notes||'').length>350||(p.events||[]).length>3||(p.gallery||[]).length>0;
const blocks=[];let curCh='';
const push=(html,opt)=>{blocks.push(Object.assign({html,ch:curCh},opt||{}));};
const maxChunk=P.h>250?520:380;
for(const ch of chapters){curCh=ch.t;
push('<div class="chap">'+(ch.rn?'<div class="rn">'+bkEsc(ch.rn)+'</div>':'')+'<h1>'+bkEsc(ch.t)+'</h1><div class="n">человек: '+ch.ps.length+'</div><div class="hr"></div></div>',{brk:print?'recto':'page',cls:'chap',keep:true});
let firstP=true;
for(const p of ch.ps){const lf=bkLife(p),f=[];const add=(k,v)=>{if(v)f.push('<dt>'+bkEsc(k)+'</dt><dd>'+bkEsc(v)+'</dd>');};
add('Пол',p.gender==='М'?'мужской':p.gender==='Ж'?'женский':'');add('Родился(ась)',[dBirth(p),plShow(p.place)].filter(Boolean).join(', '));add('Умер(ла)',[dDeath(p),plShow(p.deathPlace)].filter(Boolean).join(', '));add('Захоронение',plShow(p.burial));
const ag=ageOf(p);if(ag)add(p.death?'Прожито':'Возраст',ag.n+' '+yearsWord(ag.n)+(ag.approx?' (по годам)':''));
if((p.tags||[]).length)add('Метки',p.tags.join(', '));for(const k of Object.keys(p.custom||{}))add(k,p.custom[k]);
const par=names(parentsOf(p.id)),sps=names(spousesOf(p.id)),chs=names(rels.filter(r=>r.kind==='parent'&&r.a===p.id).map(r=>r.b)),sib=names(par.flatMap(a=>rels.filter(r=>r.kind==='parent'&&r.a===a).map(r=>r.b)).filter(i=>i!==p.id));
const fam=[];const fr=(k,v)=>fam.push('<div class="fr"><b>'+k+'</b><span>'+v+'</span></div>');
if(par.length)fr('Родители',par.map(link).join(', '));if(sps.length)fr('Супруг(а)',sps.map(s=>link(s)+bkEsc(spouseSuffix(spouseRel(p.id,s)))).join('<br>'));if(chs.length)fr('Дети',chs.map(link).join(', '));if(sib.length)fr('Братья и сёстры',sib.map(link).join(', '));
const alt=(p.alt||[]).map(a=>a.n).join(', ');
const ini=(fullName(p).trim()[0]||'?').toUpperCase();
const head='<div class="pn'+((o.layout==='page'||(o.layout!=='flow'&&rich(p))||firstP)?'':' sep')+'" id="p'+p.id+'"><div class="ph">'+(p.photo?'<figure class="pf" style="margin:0"><img src="'+p.photo+'" alt=""></figure>':'<div class="ini">'+bkEsc(ini)+'</div>')+'<div class="pt"><h2>'+bkEsc(fullName(p))+'</h2>'+(lf?'<div class="life">'+bkEsc(lf)+'</div>':'')+(alt?'<div class="aka">также: '+bkEsc(alt)+'</div>':'')+'<div class="orn">❦</div></div></div>'+(f.length?'<dl class="fx">'+f.join('')+'</dl>':'')+'</div>';
const pb=o.layout==='page'?'page':(rich(p)?'soft':undefined);
push(head,{pid:p.id,brk:firstP?undefined:pb,keep:true,cls:'head'});
fam.forEach(r=>push('<div class="fam">'+r+'</div>'));
const ev=(p.events||[]).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||''));
if(ev.length){push('<h3 class="sh">События жизни</h3>',{keep:true});ev.forEach(e=>push('<div class="ev"><span class="d">'+bkEsc(fdp(e,'date')||'—')+'</span><span>'+bkEsc([e.type,plShow(e.place),e.text].filter(Boolean).join(' · '))+'</span></div>'));}
if(o.notes&&p.notes){push('<h3 class="sh">Рассказ</h3>',{keep:true});let fp=true;for(const para of p.notes.split(/\n+/).filter(t=>t.trim())){const[kd,tx]=__mdKind(para);if(kd==='hr')continue;bkChunks(tx,maxChunk).forEach((c,i)=>{const cls=kd==='p'?(i>0||!fp?'c ':'')+(fp&&i===0?'dc':''):'c md'+kd;push('<div class="sp"><p class="'+cls+'">'+(kd==='li'&&i===0?'• ':'')+__mdHtml(c,true)+'</p></div>');});if(kd==='p')fp=false;}}
if(o.src){const sr=[p.birthSrc&&'Рождение: '+p.birthSrc,p.deathSrc&&'Смерть: '+p.deathSrc,p.sources&&'Прочее: '+p.sources];for(const s of sps){const r=spouseRel(p.id,s);if(r&&r.src)sr.push('Союз с '+fullName(people.get(s))+': '+r.src);}
const s2=sr.filter(Boolean);if(s2.length){push('<h3 class="sh">Источники</h3>',{keep:true});s2.forEach(t=>push('<div class="sr">'+bkEsc(t)+'</div>'));}}
if(o.gal){const g=p.gallery||[],gi=g.filter(x=>(x.mime||'').startsWith('image/')),gd=g.filter(x=>!(x.mime||'').startsWith('image/'));
if(gi.length){push('<h3 class="sh">Фотографии</h3>',{keep:true});for(let i=0;i<gi.length;i+=2)push('<div class="gr">'+gi.slice(i,i+2).map(x=>'<figure class="gi"><img src="'+x.data+'" alt=""><figcaption>'+bkEsc(x.cap||x.name||'')+'</figcaption></figure>').join('')+'</div>');}
if(gd.length){push('<h3 class="sh">Документы</h3>',{keep:true});gd.forEach(x=>push('<div class="sr">'+bkEsc((x.cap?x.cap+' — ':'')+x.name)+'</div>'));}}
firstP=false;}}
if(progress)progress(1,3);await new Promise(r=>setTimeout(r));
// схема рода: плитки
let tiles=[];
if(o.tree){const ps=list.filter(p=>p.x!=null);if(ps.length){const M=40,minx=Math.min(...ps.map(p=>p.x))-M,miny=Math.min(...ps.map(p=>p.y))-M,wW=Math.max(...ps.map(p=>p.x))+CW+M-minx,hW=Math.max(...ps.map(p=>p.y))+CH+M-miny;
const availW=G.ch,availH=G.cw,ov=8;let cardMm=P.h>250?34:27,cols,rows;
for(let it=0;it<8;it++){const k=cardMm/CW,wm=wW*k,hm=hW*k;cols=Math.max(1,Math.ceil((wm-ov)/(availW-ov)));rows=Math.max(1,Math.ceil((hm-ov)/(availH-ov)));if(cols*rows<=12||cardMm<=18)break;cardMm*=.85;}
const k=cardMm/CW,wm=wW*k,hm=hW*k;if(cols*rows===1){const f=Math.min(availW/wm,availH/hm,1.6);cardMm*=f;}
const kk=cardMm/CW,Wm=wW*kk,Hm=hW*kk,pxmm=Math.min(9,7800/Math.max(Wm,Hm));
const cv0=await renderAll(Math.ceil(Math.max(Wm,Hm)*pxmm),o.onlyHl&&hl?hl.set:null);
if(cv0){const sc=cv0.width/Wm;const tw=Math.round(availW*sc),th2=Math.round(availH*sc);
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const sx=Math.round(c*(availW-(cols>1?ov:0))*sc),sy=Math.round(r*(availH-(rows>1?ov:0))*sc);const t=document.createElement('canvas');t.width=tw;t.height=th2;const g=t.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,tw,th2);g.drawImage(cv0,sx,sy,tw,th2,0,0,tw,th2);tiles.push({url:t.toDataURL('image/jpeg',.86),c:c+1,r:r+1,cols,rows});}}}}
// оглавление
const tocB=[];
for(const ch of chapters){tocB.push({html:'<div class="tc"><h4>'+bkEsc(ch.t)+'</h4></div>',keep:true,t:1});ch.ps.forEach(p=>tocB.push({html:'<div class="te" data-p="'+p.id+'"><a href="#p'+p.id+'">'+bkEsc(fullName(p))+'</a><i></i><s>'+bkEsc(bkLife(p))+'</s><b>000</b></div>',t:1,pid:p.id}));}
const headTitle='<h1 class="th">Оглавление</h1>';
const mh=await bkMeasure(css,G.cw,[headTitle,...tocB.map(b=>b.html),...blocks.map(b=>b.html)]);
if(progress)progress(2,3);
const hT=mh[0],hToc=mh.slice(1,1+tocB.length),hBody=mh.slice(1+tocB.length);
hBody.forEach((v,i)=>{if(v>capPx){blocks[i].html='<div style="max-height:'+Math.floor(capPx)+'px;overflow:hidden">'+blocks[i].html+'</div>';hBody[i]=capPx;}});
const tocItems=[{html:headTitle,keep:true},...tocB];const tocPages=bkPack(tocItems,[hT,...hToc],capPx,0,false);
const front=1+(print?1:0)+tocPages.length+tiles.length;
const bodyPages=bkPack(blocks,hBody,capPx,front,print);
const startPg=new Map(),pgOf=[];bodyPages.forEach((pg,k)=>pg.idx.forEach(i=>{if(blocks[i].pid!=null&&!startPg.has(blocks[i].pid))startPg.set(blocks[i].pid,front+k+1);}));
// указатели
const idxPages=[];let nextNo=front+bodyPages.length+1;
const mkIndex=(title,ent)=>{if(!ent.length||!o.index)return;if(print&&nextNo%2===0){idxPages.push({blank:true});nextNo++;}
const rowsFirst=Math.floor((G.ch-(P.h>250?18:15))/P.ie),rowsOther=Math.floor(G.ch/P.ie);let k=0,pgn=0;
while(k<ent.length){const rr=(pgn===0?rowsFirst:rowsOther);const cap=rr*2,sl=ent.slice(k,k+cap);k+=cap;
idxPages.push({html:(pgn===0?'<h1 class="th">'+bkEsc(title)+'</h1>':'')+'<div class="cols" style="height:'+(rr*P.ie)+'mm">'+sl.map(e=>'<div class="ie"><span>'+bkEsc(e.n)+'</span><i></i><b>'+e.p+'</b></div>').join('')+'</div>',title:title});nextNo++;pgn++;}};
const nm=[...startPg.entries()].map(([id,pg])=>({n:fullName(people.get(id)),p:pg})).sort((a,b)=>a.n.localeCompare(b.n,'ru'));
mkIndex('Указатель имён',nm);
const plc=new Map();for(const p of list){const pg=startPg.get(p.id);if(!pg)continue;const ps=[p.place,p.deathPlace,p.burial,...(p.events||[]).map(e=>e.place)].filter(Boolean);for(const pl of ps){const key=norm(pl);if(!plc.has(key))plc.set(key,{n:pl.trim(),s:new Set()});plc.get(key).s.add(pg);}}
const pl=[...plc.values()].map(x=>({n:x.n,p:[...x.s].sort((a,b)=>a-b).slice(0,5).join(', ')+(x.s.size>5?'…':'')})).sort((a,b)=>a.n.localeCompare(b.n,'ru'));
mkIndex('Указатель мест',pl);
let total=front+bodyPages.length+idxPages.length;
// сборка
const out=[];const sheet=(n,cls,inner,hd,ft)=>'<section class="pg '+((n%2)?'R':'L')+(cls?' '+cls:'')+'" data-n="'+n+'">'+(hd?'<div class="hd">'+hd+'</div>':'')+(inner==null?'':'<div class="in">'+inner+'</div>')+(ft===false?'':'<div class="ft">'+n+'</div>')+'</section>';
const today=new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
out.push('<section class="pg R cv" data-n="1"><div class="orn">❦</div><h1>'+bkEsc(o.title)+'</h1><div class="hr"></div>'+(o.sub?'<div class="sub">'+bkEsc(o.sub)+'</div>':'')+(treeName?'<div class="sub2">'+bkEsc(treeName)+'</div>':'')+'<div class="foot">Составлено '+today+' · человек в книге: '+list.length+'</div></section>');
let n=1;if(print){n++;out.push('<section class="pg L" data-n="2"></section>');}
const ttl=bkEsc(o.title),hdrFor=(num,chapTitle)=>print?((num%2)?'<span></span><span>'+bkEsc(chapTitle||'')+'</span>':'<span>'+ttl+'</span><span></span>'):'<span>'+ttl+'</span><span>'+bkEsc(chapTitle||'')+'</span>';
tocPages.forEach((pg,k)=>{n++;const inner=pg.idx.map(i=>{const b=tocItems[i];let h=b.html;if(b.pid!=null)h=h.replace('<b>000</b>','<b>'+(startPg.get(b.pid)||'')+'</b>');return '<div class="b">'+h+'</div>';}).join('');out.push(sheet(n,'',inner,hdrFor(n,'Оглавление')));});
tiles.forEach((t,k)=>{n++;const lab='Схема рода'+(tiles.length>1?' · лист '+(k+1)+' из '+tiles.length+' (ряд '+t.r+', столбец '+t.c+')':'');
out.push(sheet(n,'',`<div class="tl" style="width:${G.ch}mm;height:${G.cw}mm;transform:translateX(${G.cw}mm) rotate(90deg)"><img src="${t.url}" alt=""></div>`,hdrFor(n,lab)));});
let lastCh='';
bodyPages.forEach((pg,k)=>{n++;if(pg.blank){out.push('<section class="pg '+((n%2)?'R':'L')+'" data-n="'+n+'"></section>');return;}
const first=blocks[pg.idx[0]];const chap=first.ch;const opener=first.cls==='chap';
out.push(sheet(n,'',pg.idx.map(i=>'<div class="b">'+blocks[i].html+'</div>').join(''),opener?'':hdrFor(n,chap)));});
idxPages.forEach(ip=>{n++;if(ip.blank){out.push('<section class="pg '+((n%2)?'R':'L')+'" data-n="'+n+'"></section>');return;}out.push(sheet(n,'',ip.html,hdrFor(n,ip.title)));});
if(print){while(out.length%4!==0){n++;const k=out.length;out.push('<section class="pg '+((n%2)?'R':'L')+'" data-n="'+n+'"><div class="in nt"><h3>Для заметок</h3>'+Array.from({length:Math.floor((G.ch-14)/(P.ie+2.2))},()=>'<div class="ln"></div>').join('')+'</div></section>');}}
const pw=P.w*96/25.4;
const js='<scr'+'ipt>(function(){var W='+(pw+30)+';function f(){document.body.style.zoom=Math.min(1,document.documentElement.clientWidth/W)}f();addEventListener("resize",f);addEventListener("beforeprint",function(){document.body.style.zoom=1});addEventListener("afterprint",f)})()</scr'+'ipt>';
return '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>'+bkEsc(o.title)+'</title><style>'+css+'</style></head><body>'+out.join('\n')+js+'</body></html>';}

let _bkHtml='';
const bkOv=document.createElement('div');bkOv.id='bkOv';bkOv.style.cssText='position:fixed;inset:0;z-index:25;background:#2b2f33;display:none;flex-direction:column';
bkOv.innerHTML='<div style="display:flex;gap:8px;padding:8px;background:#11161a;align-items:center;color:#fff"><b style="margin-right:auto">Предпросмотр книги</b><span style="font-size:13px;opacity:.8">«Печать» → «Сохранить как PDF»; размер листа задан книгой, поля «Нет», фон включить</span><button id="bkPrint" type="button">Печать / PDF</button><button id="bkSaveH" type="button">Скачать HTML</button><button id="bkClose" type="button">Закрыть</button></div><iframe id="bkFr" style="flex:1;border:0;background:#e9e6df"></iframe>';
document.body.appendChild(bkOv);
bkOv.querySelectorAll('button').forEach(b=>b.style.cssText='padding:6px 12px;border:0;border-radius:5px;background:#52796f;color:#fff;cursor:pointer');
$('#bkClose').onclick=()=>{bkOv.style.display='none';$('#bkFr').srcdoc='';_bkHtml='';};
$('#bkPrint').onclick=()=>{const w=$('#bkFr').contentWindow;w.focus();w.print();};
$('#bkSaveH').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([_bkHtml],{type:'text/html;charset=utf-8'}));a.download='family-book-'+new Date().toISOString().slice(0,10)+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000);};
const syncBk=()=>{const bw=$('#bkColor').value==='bw';$('#bkTheme').disabled=bw;$('#bkTheme').style.opacity=bw?.5:1;};
$('#bkColor').onchange=syncBk;
$('#bBook').onclick=()=>{if(!people.size){toast('Древо пока пустое',2000);return;}const o=bkOpts();$('#bkTitle').value=o.title;$('#bkSub').value=o.sub;$('#bkTheme').value=o.theme;$('#bkFont').value=o.font;$('#bkOrder').value=o.order;
$('#bkPaper').value=o.paper;$('#bkFor').value=o.purpose;$('#bkColor').value=o.color;$('#bkLay').value=o.layout;$('#bkIdx').checked=o.index;$('#bkTree').checked=o.tree;$('#bkNotes').checked=o.notes;$('#bkSrc').checked=o.src;$('#bkGal').checked=o.gal;syncBk();$('#bkHl').checked=o.onlyHl&&!!hl;$('#bkHl').disabled=!hl;$('#bkHlL').style.opacity=hl?1:.5;$('#bkdlg').showModal();};
$('#bkGo').onclick=async()=>{const o=bkRead();$('#bkdlg').close();toast('Верстаю книгу…',60000);
try{_bkHtml=await bkHtml(o,(i,n)=>toast('Верстаю книгу: '+i+' из '+n,60000));$('#bkFr').srcdoc=_bkHtml;bkOv.style.display='flex';toast('Книга готова. Проверьте вид и нажмите «Печать / PDF».',4000);}catch(e){toast('Не удалось собрать книгу: '+e.message,6000);}};
