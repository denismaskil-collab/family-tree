/* ===== v4.4: раскладка по семьям ===== */
(function(){
const classicLayout=autoLayout;
const layoutMode=()=>localStorage.getItem('layoutMode')==='classic'?'classic':'family';
const UW=n=>n*CW+(n-1)*GX;
const bKey=id=>{const p=people.get(id);return(p&&p.birth&&/^\d/.test(p.birth))?String(p.birth):'9999';};
const nKey=id=>fullName(people.get(id)).toLowerCase();
const cmpP=(a,b)=>{const x=bKey(a),y=bKey(b);if(x!==y)return x<y?-1:1;const m=nKey(a),n=nKey(b);return m<n?-1:m>n?1:a-b;};
const rank=id=>{const g=people.get(id).gender;return g==='М'?0:g==='Ж'?2:1;};
const spStart=(a,b)=>{const r=rels.find(r=>r.kind==='spouse'&&((r.a===a&&r.b===b)||(r.a===b&&r.b===a)));return(r&&r.start&&/^\d/.test(r.start))?String(r.start):'9999';};
function orderUnit(ids){if(ids.length<2)return ids.slice();
if(ids.length===2)return ids.slice().sort((a,b)=>rank(a)-rank(b)||cmpP(a,b));
const deg=id=>spousesOf(id).filter(x=>ids.includes(x)).length,c=ids.slice().sort((a,b)=>deg(b)-deg(a)||cmpP(a,b))[0];
const o=ids.filter(x=>x!==c).sort((a,b)=>{const x=spStart(c,a),y=spStart(c,b);return x<y?-1:x>y?1:cmpP(a,b);});
return[o[0],c,...o.slice(1)];}
const uKey=u=>u.ids.map(i=>bKey(i)+'|'+nKey(i)).sort()[0];
function familyPositions(){
const gen=computeGen(),rows=new Map();
[...people.keys()].sort((a,b)=>a-b).forEach(i=>{const g=gen.get(i);if(!rows.has(g))rows.set(g,[]);rows.get(g).push(i);});
const keys=[...rows.keys()].sort((a,b)=>a-b),units=[],unitOf=new Map();
for(const g of keys)for(const ids of spouseGroups(rows.get(g))){const u={n:units.length,ids:orderUnit(ids),g,kids:[],par:null,via:null,extra:[]};units.push(u);ids.forEach(i=>unitOf.set(i,u));}
for(const u of units){const cand=[];
for(const m of u.ids){for(const pid of parentsOf(m)){const pu=unitOf.get(pid);if(pu&&pu!==u&&pu.g<u.g&&!cand.some(c=>c.pu===pu))cand.push({pu,m});}}
if(cand.length){u.par=cand[0].pu;u.via=cand[0].m;u.extra=cand.slice(1).map(c=>c.pu);}}
for(const u of units)if(u.par)u.par.kids.push(u);
const ord=(a,b)=>cmpP(a.via,b.via);
for(const u of units)u.kids.sort(ord);
const W=new Map(),wOf=u=>{if(W.has(u))return W.get(u);let k=0;u.kids.forEach((c,i)=>{k+=wOf(c)+(i?GX:0);});const w=Math.max(UW(u.ids.length),k);W.set(u,w);u._k=k;return w;};
units.forEach(wOf);
const rootOf=u=>{while(u.par)u=u.par;return u;};
const roots=units.filter(u=>!u.par),adj=new Map(roots.map(r=>[r,new Map()]));
for(const u of units)for(const e of u.extra){const a=rootOf(u),b=rootOf(e);if(a!==b){adj.get(a).set(b,(adj.get(a).get(b)||0)+1);adj.get(b).set(a,(adj.get(b).get(a)||0)+1);}}
const rsize=r=>W.get(r),seen=new Set(),order=[];
for(const r of roots.slice().sort((a,b)=>rsize(b)-rsize(a)||(uKey(a)<uKey(b)?-1:uKey(a)>uKey(b)?1:a.n-b.n))){if(seen.has(r))continue;const st=[r];seen.add(r);
while(st.length){const x=st.shift();order.push(x);[...adj.get(x)].sort((p,q)=>q[1]-p[1]||rsize(q[0])-rsize(p[0])||(uKey(p[0])<uKey(q[0])?-1:1)).forEach(([y])=>{if(!seen.has(y)){seen.add(y);st.unshift(y);}});}}
const pos=new Map();
const place=(u,x0)=>{const w=W.get(u),c=x0+w/2,left=c-UW(u.ids.length)/2;u.ids.forEach((id,k)=>pos.set(id,left+k*(CW+GX)));
let x=x0+(w-u._k)/2;for(const k of u.kids){place(k,x);x+=W.get(k)+GX;}};
let x=0;for(const r of order){place(r,x);x+=W.get(r)+GX*3;}
for(const g of keys){const ids=rows.get(g).filter(i=>pos.has(i)).sort((a,b)=>pos.get(a)-pos.get(b));let edge=-Infinity;for(const id of ids){const px=Math.max(pos.get(id),edge);pos.set(id,px);edge=px+CW+GX;}}
const minx=Math.min(...pos.values());
return{pos,gen,k0:keys[0],minx};}
window.familyPositions=familyPositions;
window.classicAutoLayout=classicLayout;
autoLayout=async function(onlyNew){
if(layoutMode()==='classic'||!people.size)return classicLayout.apply(this,arguments);
let L;try{L=familyPositions();}catch(e){console.error(e);toast('Раскладка по семьям не удалась, использована классическая',5000);return classicLayout.apply(this,arguments);}
if(!onlyNew)pushUndo();
const ids=[...people.keys()].sort((a,b)=>(L.pos.get(a)||0)-(L.pos.get(b)||0));
for(const id of ids){const p=people.get(id);if(!p||!L.pos.has(id))continue;if(onlyNew&&p.x!=null)continue;
let x=L.pos.get(id)-L.minx,y=(L.gen.get(id)-L.k0)*(CH+GY);
if(onlyNew){p.x=null;[x,y]=freeSpot(x,y);}
p.x=x;p.y=y;await savePerson(p);}
draw();};
const b=document.getElementById('bLayMode');
if(b){const upd=()=>{b.querySelector('span:last-child').textContent='Раскладка: '+(layoutMode()==='family'?'по семьям':'классическая');};upd();
b.onclick=()=>{localStorage.setItem('layoutMode',layoutMode()==='family'?'classic':'family');upd();toast('Раскладка: '+(layoutMode()==='family'?'по семьям':'классическая')+'. Нажмите «Инструменты → Авто-раскладка», чтобы применить.',4500);};}
})();
