
/* ===== Отмена / повтор ===== */
function samePerson(a,b){const ks=new Set([...Object.keys(a),...Object.keys(b)]);for(const k of ks)if(a[k]!==b[k])return false;return true;}
var UNDO={stack:[],rd:[],max:60,
snap(){return{p:[...people.values()].map(p=>({...p})),r:rels.map(r=>({...r}))};},
push(){if(rev===lastSnapRev)return;lastSnapRev=rev;this.stack.push(this.snap());if(this.stack.length>this.max)this.stack.shift();this.rd=[];updUndo();},
pushSnap(s){if(rev===lastSnapRev)return;lastSnapRev=rev;this.stack.push(s);if(this.stack.length>this.max)this.stack.shift();this.rd=[];updUndo();},
reset(){this.stack=[];this.rd=[];lastSnapRev=-1;updUndo();},
async apply(st){
for(const id of [...people.keys()])if(!st.p.some(p=>p.id===id))await tx('persons','readwrite',s=>s.delete(id));
const nm=new Map();for(const q of st.p){const old=people.get(q.id),np={...q};nm.set(np.id,np);if(!old||!samePerson(old,np))await tx('persons','readwrite',s=>s.put(np));}
people=nm;const ids=new Set(st.r.map(r=>r.id));
for(const r of rels)if(!ids.has(r.id))await tx('rels','readwrite',s=>s.delete(r.id));
const nr=[];for(const q of st.r){const old=rels.find(r=>r.id===q.id),x={...q};nr.push(x);if(!old||JSON.stringify(old)!==JSON.stringify(x))await tx('rels','readwrite',s=>s.put(x));}
rels=nr;wrote();imgs.clear();sel=null;msel.clear();hl=null;$('#hlbar').style.display='none';updateBadge();draw();updUndo();},
async undo(){if(!this.stack.length){toast('Нечего отменять',1500);return;}const cur=this.snap();const st=this.stack.pop();this.rd.push(cur);await this.apply(st);toast('Отменено',1200);},
async redo(){if(!this.rd.length){toast('Нечего повторять',1500);return;}const cur=this.snap();const st=this.rd.pop();this.stack.push(cur);await this.apply(st);toast('Повторено',1200);}};
function updUndo(){const u=$('#bUndo'),r=$('#bRedo');if(u)u.disabled=!UNDO.stack.length;if(r)r.disabled=!UNDO.rd.length;}
$('#bUndo').onclick=()=>UNDO.undo();$('#bRedo').onclick=()=>UNDO.redo();
document.addEventListener('keydown',e=>{const t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;if(document.querySelector('dialog[open]'))return;
if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'&&!e.shiftKey){e.preventDefault();UNDO.undo();}
else if((e.ctrlKey||e.metaKey)&&(e.code==='KeyY'||(e.code==='KeyZ'&&e.shiftKey))){e.preventDefault();UNDO.redo();}
else if(e.key==='Escape'){if(hl)clearHl();else if(msel.size){msel.clear();draw();}}});
const _autoLayout=autoLayout;autoLayout=async function(onlyNew){if(!onlyNew)UNDO.push();return _autoLayout(onlyNew);};
const _esr=editSpouseRel;editSpouseRel=async function(r){UNDO.push();const res=await _esr(r);wrote();return res;};

/* ===== Мышь: перетаскивание, группа, щипок ===== */
const ptrs=new Map();let pinch=null,band=null;
cv.addEventListener('pointerdown',e=>{if(e.button===2)return;ptrs.set(e.pointerId,{x:e.offsetX,y:e.offsetY});cv.setPointerCapture(e.pointerId);
if(ptrs.size===2){drag=null;band=null;const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)};return;}
const p=hit(e.offsetX,e.offsetY);moved=false;const multi=e.shiftKey||e.ctrlKey||e.metaKey;
if(p){if(multi){if(!msel.size&&sel)msel.add(sel);if(msel.has(p.id))msel.delete(p.id);else msel.add(p.id);sel=p.id;if(msel.size===1){msel.clear();}drag=null;draw();return;}
if(!msel.has(p.id))msel.clear();sel=p.id;drag={k:'card',p,lx:e.offsetX,ly:e.offsetY,snap:UNDO.snap()};}
else if(e.shiftKey){band={x0:e.offsetX,y0:e.offsetY,x1:e.offsetX,y1:e.offsetY};drag=null;}
else{sel=null;msel.clear();drag={k:'pan',lx:e.offsetX,ly:e.offsetY};}
cv.style.cursor='grabbing';draw();});
cv.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.offsetX,y:e.offsetY});
if(ptrs.size===2&&pinch){const[a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);zoomAt((a.x+b.x)/2,(a.y+b.y)/2,d/pinch.d);pinch.d=d;return;}
if(band){band.x1=e.offsetX;band.y1=e.offsetY;draw();return;}
if(!drag)return;const dx=e.offsetX-drag.lx,dy=e.offsetY-drag.ly;
if(Math.abs(dx)+Math.abs(dy)>0&&!moved){moved=true;if(drag.k==='card')UNDO.pushSnap(drag.snap);}
if(drag.k==='pan'){view.x+=dx;view.y+=dy;}else{const mv=(msel.size>1&&msel.has(drag.p.id))?[...msel].map(i=>people.get(i)).filter(q=>q&&!q.pinned):(drag.p.pinned?[]:[drag.p]);for(const p of mv){p.x+=dx/view.s;p.y+=dy/view.s;}}
drag.lx=e.offsetX;drag.ly=e.offsetY;draw();});
async function endPtr(e){ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;
if(band){const x0=Math.min(band.x0,band.x1),x1=Math.max(band.x0,band.x1),y0=Math.min(band.y0,band.y1),y1=Math.max(band.y0,band.y1);band=null;
const[wx0,wy0]=toWorld(x0,y0),[wx1,wy1]=toWorld(x1,y1);msel=new Set([...people.values()].filter(p=>p.x!=null&&p.x<wx1&&p.x+CW>wx0&&p.y<wy1&&p.y+CH>wy0).map(p=>p.id));
if(msel.size===1){sel=[...msel][0];msel.clear();}else if(msel.size>1)sel=[...msel][0];else sel=null;draw();return;}
cv.style.cursor='grab';
if(drag&&drag.k==='card'&&moved){const mv=(msel.size>1&&msel.has(drag.p.id))?[...msel].map(i=>people.get(i)).filter(q=>q&&!q.pinned):(drag.p.pinned?[]:[drag.p]);drag=null;for(const p of mv)await savePerson(p);}
drag=null;}
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
function drawBand(){if(!band)return;ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.strokeStyle='#2a7fff';ctx.fillStyle='#2a7fff22';ctx.lineWidth=1;
const x=Math.min(band.x0,band.x1),y=Math.min(band.y0,band.y1),w=Math.abs(band.x1-band.x0),h=Math.abs(band.y1-band.y0);ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);ctx.restore();}

/* ===== Подсветка ветки ===== */
function setHl(mode,root){const set=new Set([root]),q=[root];
while(q.length){const x=q.shift();const nx=mode==='anc'?parentsOf(x):rels.filter(r=>r.kind==='parent'&&r.a===x).map(r=>r.b);for(const n of nx)if(!set.has(n)){set.add(n);q.push(n);}}
for(const id of[...set])for(const s of spousesOf(id))set.add(s);
hl={mode,root,set};$('#hlTxt').textContent=(mode==='anc'?'Предки: ':'Потомки: ')+fullName(people.get(root))+' ('+set.size+' чел.)';$('#hlbar').style.display='block';draw();}
function clearHl(){hl=null;$('#hlbar').style.display='none';draw();}
$('#hlX').onclick=clearHl;
async function askOnly(){if(!hl)return null;return (await askBox('Включена подсветка ветки.\nПечатать только выделенную ветку или всё древо?',{ok:'Только ветку',cancel:'Всё древо'}))?hl.set:null;}

/* ===== Кем приходится ===== */
const G=(B,m,f)=>B.gender==='М'?m:B.gender==='Ж'?f:m+'/'+f;
const ADJ=(w,B)=>B.gender==='Ж'?w.replace(/ый$/,'ая').replace(/ой$/,'ая'):B.gender==='М'?w:w.replace(/ый$/,'ый(ая)').replace(/ой$/,'ой(ая)');
const pra=n=>n>0?'пра'.repeat(n):'';
const degW=k=>({2:'двоюродный',3:'троюродный',4:'четвероюродный',5:'пятиюродный',6:'шестиюродный',7:'семиюродный',8:'восьмиюродный'})[k]||(k-1)+'-юродный';
function ancDist(id){const m=new Map([[id,0]]);let fr=[id],d=0;while(fr.length){d++;const nx=[];for(const x of fr)for(const p of parentsOf(x))if(!m.has(p)){m.set(p,d);nx.push(p);}fr=nx;}return m;}
function bloodRel(a,b){const A=ancDist(a),B=ancDist(b);let best=null;for(const[id,da]of A)if(B.has(id)){const db=B.get(id);if(!best||da+db<best.a+best.b)best={a:da,b:db,anc:id};}return best;}
function sibTerm(A,B){const pa=parentsOf(A.id),pb=parentsOf(B.id),sh=pa.filter(x=>pb.includes(x)),sb=G(B,'брат','сестра');
if(sh.length>=2)return sb;if(sh.length===1&&pa.length===1&&pb.length===1)return sb;
if(sh.length===1){const g=(people.get(sh[0])||{}).gender;return ADJ(g==='М'?'единокровный':g==='Ж'?'единоутробный':'сводный',B)+' '+sb;}return sb;}
function termBlood(r,A,B){const{a,b}=r;
if(a===0&&b===0)return'это один и тот же человек';
if(a===0){if(b===1)return G(B,'сын','дочь');if(b>8)return'потомок в '+b+'-м колене';return pra(b-2)+G(B,'внук','внучка');}
if(b===0){if(a===1)return G(B,'отец','мать');if(a>8)return'предок в '+a+'-м колене';return pra(a-2)+G(B,'дед','бабушка');}
if(a===1&&b===1)return sibTerm(A,B);
if(a===b)return ADJ(degW(a),B)+' '+G(B,'брат','сестра');
if(a>b){const n=b,d=a-b;if(d===1)return n===1?G(B,'дядя','тётя'):ADJ(degW(n),B)+' '+G(B,'дядя','тётя');return ADJ(degW(n+1),B)+' '+pra(d-2)+G(B,'дед','бабушка');}
const n=a,d=b-a;if(d===1)return n===1?G(B,'племянник','племянница'):ADJ(degW(n),B)+' '+G(B,'племянник','племянница');
return(n>1?ADJ(degW(n),B)+' ':'')+ADJ(pra(d-2)+'внучатый',B)+' '+G(B,'племянник','племянница');}
function kinship(ai,bi){const A=people.get(ai),B=people.get(bi);if(ai===bi)return'это один и тот же человек';
const r=bloodRel(ai,bi);if(r)return termBlood(r,A,B);
const sp=spouseRel(ai,bi);if(sp){const d=sp.status==='divorced',pt=sp.status==='partner';
if(pt)return G(B,'партнёр','партнёрша');return d?G(B,'бывший муж','бывшая жена'):G(B,'муж','жена');}
for(const s of spousesOf(ai)){const S=people.get(s),r2=bloodRel(s,bi);if(!r2)continue;
if(r2.a===1&&r2.b===0)return S.gender==='Ж'?G(B,'тесть','тёща'):S.gender==='М'?G(B,'свёкор','свекровь'):'родитель супруга(и)';
if(r2.a===1&&r2.b===1)return S.gender==='Ж'?G(B,'шурин','свояченица'):S.gender==='М'?G(B,'деверь','золовка'):'брат/сестра супруга(и)';
if(r2.a===0&&r2.b===1)return G(B,'пасынок','падчерица');
return'родственник супруга(и): '+termBlood(r2,S,B);}
for(const t of spousesOf(bi)){const T=people.get(t),r3=bloodRel(ai,t);if(!r3)continue;
if(r3.a===0&&r3.b===1)return T.gender==='Ж'?'зять':T.gender==='М'?'невестка':'зять/невестка';
if(r3.a===1&&r3.b===1)return T.gender==='М'?'невестка (жена брата)':T.gender==='Ж'?'зять (муж сестры)':'супруг(а) брата/сестры';
return G(B,'муж','жена')+' родственника ('+termBlood(r3,A,T)+')';}
return'родство в этом древе не найдено';}
function calcRel(){const a=+$('#rA').value,b=+$('#rB').value;if(!a||!b)return;
$('#rRes').innerHTML='';const t=document.createElement('span');t.textContent='Для «'+fullName(people.get(a))+'» «'+fullName(people.get(b))+'» — ';const k=document.createElement('b');k.textContent=kinship(a,b);$('#rRes').append(t,k);}
function openRel(id){const ps=[...people.values()].sort((x,y)=>fullName(x).localeCompare(fullName(y),'ru'));if(ps.length<2){toast('Нужно хотя бы два человека',2500);return;}
for(const sid of['rA','rB']){const s=$('#'+sid);s.innerHTML='';for(const p of ps){const o=document.createElement('option');o.value=p.id;o.textContent=fullName(p)+' #'+p.id;s.appendChild(o);}}
const a=id&&people.has(id)?id:ps[0].id;$('#rA').value=a;$('#rB').value=(ps.find(p=>p.id!==a)||ps[0]).id;calcRel();$('#rdlg').showModal();}
$('#rA').onchange=$('#rB').onchange=calcRel;$('#rSwap').onclick=()=>{const a=$('#rA').value;$('#rA').value=$('#rB').value;$('#rB').value=a;calcRel();};
$('#bRel').onclick=()=>openRel(sel);

