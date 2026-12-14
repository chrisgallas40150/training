/* Appli Séances : interface + connexion Supabase — version 1.3 */
{
const $=s=>document.querySelector(s);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function toast(t){const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>el.hidden=true,2200)}
const ICON={
 coeur:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.3-9.2-8.7A5 5 0 0 1 12 6.2a5 5 0 0 1 9.2 5.1C19 15.7 12 20 12 20z"/></svg>',
 pouce:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v10H3.5V10H7zm2 10h8.2a2 2 0 0 0 2-1.6l1.3-6.4A2 2 0 0 0 18.5 9.6H14l.7-3.8a1.9 1.9 0 0 0-3.4-1.4L9 9.6V20z"/></svg>'
};

/* ---------- Supabase ---------- */
const CONFIG_OK=typeof SUPABASE_URL==='string'&&!SUPABASE_URL.includes('VOTRE');
const sb=CONFIG_OK&&window.supabase?window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
let ME=null,PROFILE={pseudo:'',materiel:[]},SEANCES=[],POUCES=new Map(),MESPOUCES=new Set(),FAV=new Set(),H=null;

function rowToSeance(r){
 try{
  const c=r.contenu||{};
  const s={id:String(r.id),auteur_id:r.auteur_id||null,auteur:r.auteur?.pseudo||'',titre:String(r.titre||''),cat:r.categorie,created:Date.parse(r.created_at)||0,
   format:c.format||'',duree:c.duree||'',wu:c.wu||'',mat:c.mat||'',desc:c.desc||'',eq:Array.isArray(c.eq)?c.eq:[],build:c.build||null,variantes:c.variantes};
  if(!Array.isArray(s.variantes)||!s.variantes.length)return null;
  expand(s,0);return s;
 }catch(e){return null}
}
const rowToH=r=>({id:r.id,sid:r.seance_id,titre:r.titre,variante:r.variante,cat:r.categorie,date:Date.parse(r.fait_le),temps:r.temps_ms,rpe:r.rpe,note:r.note||'',splits:r.splits});

async function loadSeances(){
 const [s,p,u]=await Promise.all([
  sb.from('seances').select('id,auteur_id,titre,categorie,contenu,created_at'),
  sb.from('pouces').select('user_id,seance_id'),
  sb.from('profiles').select('id,pseudo')]);
 if(s.error)throw s.error;if(p.error)throw p.error;if(u.error)throw u.error;
 const PSEUDOS=new Map((u.data||[]).map(x=>[x.id,x.pseudo]));
 SEANCES=(s.data||[]).map(r=>rowToSeance({...r,auteur:r.auteur_id?{pseudo:PSEUDOS.get(r.auteur_id)}:null})).filter(Boolean);
 POUCES=new Map();MESPOUCES=new Set();
 for(const x of p.data||[]){POUCES.set(x.seance_id,(POUCES.get(x.seance_id)||0)+1);if(x.user_id===ME.id)MESPOUCES.add(x.seance_id)}
}
async function loadPerso(){
 const [f,h,pr]=await Promise.all([
  sb.from('favoris').select('seance_id').eq('user_id',ME.id),
  sb.from('historique').select('*').eq('user_id',ME.id).order('fait_le',{ascending:false}).limit(500),
  sb.from('profiles').select('pseudo,materiel').eq('id',ME.id).maybeSingle()]);
 const err=f.error||h.error||pr.error;if(err)throw err;
 FAV=new Set((f.data||[]).map(x=>x.seance_id));
 H=(h.data||[]).map(rowToH);
 if(pr.data)PROFILE={pseudo:pr.data.pseudo||'',materiel:pr.data.materiel||[]};
}
let lastLoad=0,LOADERR='';
async function loadAll(){
 lastLoad=Date.now();
 LOADERR='';try{await Promise.all([loadSeances(),loadPerso()])}catch(e){LOADERR=e.message||'erreur inconnue';toast('Chargement impossible : '+LOADERR)}
 renderFilters();renderAll();renderMoi();checkResume();
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&ME&&Date.now()-lastLoad>30000&&!S)loadAll()});

/* ---------- connexion ---------- */
// Chaque membre est un compte Supabase créé à la main :
// e-mail = prenom + EMAIL_SUFFIXE, mot de passe = PREFIXE_CODE + code (voir README)
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function showLogin(){$('#boot').hidden=true;$('#login').hidden=false;$('#lErr').textContent=CONFIG_OK?'':'Configuration manquante : renseigne js/config.js (voir README).'}
$('#lForm').addEventListener('submit',async e=>{
 e.preventDefault();if(!sb)return;
 const nom=slug($('#lNom').value),code=$('#lCode').value.trim();
 if(!nom||!code)return;
 $('#lErr').textContent='';$('#lGo').textContent='Connexion…';
 const {error}=await sb.auth.signInWithPassword({email:nom+EMAIL_SUFFIXE,password:PREFIXE_CODE+code});
 $('#lGo').textContent='Se connecter';
 if(error)$('#lErr').textContent=/invalid/i.test(error.message)?'Prénom ou code incorrect.':'Connexion impossible : '+error.message;
 else $('#lCode').value='';
});
async function onSession(session){
 if(!session){ME=null;showLogin();return}
 if(ME&&ME.id===session.user.id)return;
 ME=session.user;$('#login').hidden=true;
 await loadAll();$('#boot').hidden=true;
}

/* ---------- onglets ---------- */
function showTab(t){
 document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));
 for(const s of ['bank','moves','build','moi'])$('#'+s).hidden=s!==t;
 window.scrollTo(0,0);
}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)showTab(b.dataset.tab)});

/* ---------- banque ---------- */
const byId=id=>SEANCES.find(s=>s.id===id);
let cat='tout',query='';
function best(sid,vn){let b=null;for(const h of H||[])if(h.sid===sid&&h.variante===vn&&h.temps&&(!b||h.temps<b))b=h.temps;return b}
function chips(cur,list,attr){return list.map(([k,n])=>`<button class="chip" ${attr}="${esc(k)}" aria-pressed="${k===cur}">${esc(n)}</button>`).join('')}
const EQ={kb:'Kettlebell',chaise:'Chaise',salle:'Salle Hyrox',barre:'Barre + banc'};
const MV_EQ={dips:'chaise'};
const allSteps=s=>s.variantes.flatMap(v=>v.blocs.flatMap(b=>b.etapes));
function needs(s){const n=new Set(s.eq||[]);for(const x of allSteps(s)){const q=MV_EQ[x.ex]||MV[x.ex]?.eq;if(q)n.add(q);else if(x.ex&&!MV[x.ex]&&x.k!=='run')n.add(s.eq?.[0]||'salle')}return[...n]}
const hasRun=s=>allSteps(s).some(x=>x.k==='run');
const FS=LS.get('filtres',{});
let eqMode=FS.eqMode||'tout',eqSel=new Set(FS.eq||[]),runF=FS.run||'tous',srcF=FS.src||'toutes',sortF=FS.sort||'recentes';
const saveF=()=>LS.set('filtres',{eqMode,eq:[...eqSel],run:runF,src:srcF,sort:sortF});
function eqAllowed(){return eqMode==='tout'?null:eqMode==='mien'?new Set(PROFILE.materiel):eqMode==='rien'?new Set():eqSel}
function renderFilters(){
 const pe=k=>k===eqMode||(eqMode==='choix'&&eqSel.has(k));
 $('#filters').innerHTML=`<div class="frow">${chips(cat,[['tout','Tout'],...Object.entries(CATS).map(([k,v])=>[k,v[0]])],'data-cat')}</div>`
 +`<div class="frow"><span class="flab">Matériel dispo</span>${[['tout','Peu importe'],['mien','Mon matériel'],['rien','Aucun'],...Object.entries(EQ)].map(([k,n])=>`<button class="chip" data-eq="${k}" aria-pressed="${pe(k)}">${n}</button>`).join('')}</div>`
 +`<div class="frow"><span class="flab">Course</span>${chips(runF,[['tous','Avec ou sans'],['avec','Avec course'],['sans','Sans course']],'data-run')}</div>`
 +`<div class="frow"><span class="flab">Séances</span>${chips(srcF,[['toutes','Toutes'],['base','De base'],['membres','Des membres'],['miennes','Les miennes']],'data-src')}<span class="flab" style="margin-left:8px">Tri</span>${chips(sortF,[['recentes','Récentes'],['pouces','Plus appréciées']],'data-sort')}</div>`
 +`<div class="frow"><input id="q" class="search" type="search" placeholder="Chercher un exercice…" aria-label="Chercher une séance" value="${esc(query)}"></div>`;
}
function card(s){
 const[cn,cc,ct]=CATS[s.cat]||['Autre','#232224'],st=expand(s,0);
 const mv=[...new Set(s.variantes[0].blocs.flatMap(b=>b.etapes).map(x=>x.k==='run'?'course':x.ex).filter(x=>MV[x]))].slice(0,5);
 const b=best(s.id,s.variantes[0].nom),np=POUCES.get(s.id)||0;
 return `<div class="card"><button class="open" data-id="${esc(s.id)}"><span class="tag" style="--c:${cc};--t:${ct||'#fff'}">${cn}</span><h3>${esc(s.titre)}</h3>${s.auteur_id?`<span class="by">par ${esc(s.auteur||'un membre')}</span>`:''}<div class="meta"><span>${esc(s.format)}</span>${s.duree?`<span>${esc(s.duree)}</span>`:''}<span>${st.length} étapes</span><span>${needs(s).map(k=>EQ[k]).join(', ')||'Sans matériel'}${hasRun(s)?' · avec course':''}</span></div>${mv.length?`<div class="strip">${mv.map(m=>fig(m,'one')).join('')}</div>`:''}</button><div class="foot"><span class="rec">${b?`Record <b>${clock(b)}</b>`:'Pas encore faite'}</span><span class="acts">${acts(s.id,np)}</span></div></div>`;
}
const acts=(id,np)=>`<button class="ic" data-pouce="${esc(id)}" aria-pressed="${MESPOUCES.has(id)}" aria-label="J'aime">${ICON.pouce}<span>${np}</span></button><button class="ic" data-fav="${esc(id)}" aria-pressed="${FAV.has(id)}" aria-label="Favori">${ICON.coeur}</button>`;
function renderBank(){
 const ql=query.trim().toLowerCase(),allow=eqAllowed();
 let list=SEANCES.filter(s=>(cat==='tout'||s.cat===cat)&&(!allow||needs(s).every(k=>allow.has(k)))&&(runF==='tous'||(runF==='avec')===hasRun(s))
  &&(srcF==='toutes'||(srcF==='base'&&!s.auteur_id)||(srcF==='membres'&&s.auteur_id)||(srcF==='miennes'&&s.auteur_id===ME?.id))
  &&(!ql||(s.titre+' '+expand(s,0).map(x=>exName(x.ex)).join(' ')).toLowerCase().includes(ql)));
 list.sort(sortF==='pouces'?(a,b)=>(POUCES.get(b.id)||0)-(POUCES.get(a.id)||0)||b.created-a.created:(a,b)=>b.created-a.created);
 $('#grid').innerHTML=list.map(card).join('')||(LOADERR?`<p class="empty">Impossible de charger les séances : ${esc(LOADERR)}. Vérifie que schema.sql a bien été exécuté en entier (voir README).</p>`:SEANCES.length?'<p class="empty">Aucune séance ne correspond à ces filtres.</p>':'<p class="empty">La banque est vide : exécute supabase/seed.sql dans Supabase pour ajouter les séances de base.</p>');
}
$('#filters').addEventListener('click',e=>{const b=e.target.closest('[data-cat],[data-eq],[data-run],[data-src],[data-sort]');if(!b)return;const d=b.dataset;
 if(d.cat)cat=d.cat;if(d.run)runF=d.run;if(d.src)srcF=d.src;if(d.sort)sortF=d.sort;
 if(d.eq){if(['tout','mien','rien'].includes(d.eq))eqMode=d.eq;else{if(eqMode!=='choix'){eqMode='choix';eqSel=new Set()}eqSel.has(d.eq)?eqSel.delete(d.eq):eqSel.add(d.eq)}}
 saveF();renderFilters();renderBank()});
$('#filters').addEventListener('input',e=>{if(e.target.id==='q'){query=e.target.value;renderBank()}});

/* pouces et cœurs, partout dans la page */
document.addEventListener('click',async e=>{
 const p=e.target.closest('[data-pouce]'),f=e.target.closest('[data-fav]');
 if(!p&&!f)return;
 const id=(p||f).dataset.pouce||(p||f).dataset.fav;
 if(p){
  const on=!MESPOUCES.has(id);
  on?MESPOUCES.add(id):MESPOUCES.delete(id);POUCES.set(id,Math.max(0,(POUCES.get(id)||0)+(on?1:-1)));refreshActs();
  const {error}=on?await sb.from('pouces').insert({user_id:ME.id,seance_id:id}):await sb.from('pouces').delete().eq('user_id',ME.id).eq('seance_id',id);
  if(error){on?MESPOUCES.delete(id):MESPOUCES.add(id);POUCES.set(id,(POUCES.get(id)||0)+(on?-1:1));refreshActs();toast('Action impossible, réessaie')}
 }else{
  const on=!FAV.has(id);
  on?FAV.add(id):FAV.delete(id);refreshActs();renderMoiGrids();if(on)toast('Ajoutée à tes favoris');
  const {error}=on?await sb.from('favoris').insert({user_id:ME.id,seance_id:id}):await sb.from('favoris').delete().eq('user_id',ME.id).eq('seance_id',id);
  if(error){on?FAV.delete(id):FAV.add(id);refreshActs();renderMoiGrids();toast('Action impossible, réessaie')}
 }
});
function refreshActs(){
 document.querySelectorAll('[data-pouce]').forEach(b=>{const id=b.dataset.pouce;b.setAttribute('aria-pressed',MESPOUCES.has(id));const n=b.querySelector('span');if(n)n.textContent=POUCES.get(id)||0});
 document.querySelectorAll('[data-fav]').forEach(b=>b.setAttribute('aria-pressed',FAV.has(b.dataset.fav)));
}
document.addEventListener('click',e=>{const c=e.target.closest('.card .open');if(c)openDetail(c.dataset.id)});

/* ---------- fiche séance ---------- */
let cur=null,curV=0,delArmS=0;
function openDetail(id){cur=byId(id);if(!cur)return;curV=0;delArmS=0;renderDetail();$('#detail').hidden=false}
function renderDetail(){
 const s=cur,[cn,cc,ct]=CATS[s.cat]||['Autre','#232224'],v=s.variantes[curV];
 $('#dTag').innerHTML=`<span class="tag" style="--c:${cc};--t:${ct||'#fff'}">${cn}</span>`;
 $('#dActs').innerHTML=acts(s.id,POUCES.get(s.id)||0);
 $('#dTitle').textContent=s.titre;
 $('#dBy').textContent=s.auteur_id?'Créée par '+(s.auteur_id===ME.id?'toi':s.auteur||'un membre'):'Séance de base';
 const b=best(s.id,v.nom);
 $('#dDesc').textContent=[s.desc,s.format,s.duree,s.wu&&s.wu!=='—'?s.wu:'',s.mat].filter(Boolean).join(' · ')+(b?' · Record : '+clock(b):'');
 $('#dVars').innerHTML=s.variantes.length>1?s.variantes.map((x,i)=>`<button class="chip" data-v="${i}" aria-pressed="${i===curV}">${esc(x.nom)}</button>`).join(''):'';
 $('#dBlocs').innerHTML=v.blocs.map(bl=>`<div class="blk"><h4>${esc(bl.titre)}<span>${(bl.rep||1)>1?esc(bl.rep)+' fois':''}</span></h4><ul>${bl.etapes.map(st=>{const l=lbl(st);return `<li class="${st.k==='rest'?'r':''}">${l.m&&MV[l.m]?fig(l.m,'one'):'<span></span>'}<b>${esc(l.q)}</b><span>${esc(l.ex)}</span></li>`}).join('')}</ul></div>`).join('');
 const mine=s.auteur_id&&s.auteur_id===ME.id;
 $('#dOps').innerHTML=(mine?'<button data-op="edit">Modifier</button><button data-op="del">Supprimer</button>':'')+(v.blocs.length===1?'<button data-op="copy">Modifier une copie</button>':'');
}
$('#dVars').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){curV=+b.dataset.v;renderDetail()}});
$('#dGo').addEventListener('click',()=>{$('#detail').hidden=true;startRun(cur.id,curV)});
$('#dOps').addEventListener('click',async e=>{
 const op=e.target.closest('[data-op]')?.dataset.op;if(!op)return;
 if(op==='del'){
  if(Date.now()-delArmS>3000){delArmS=Date.now();e.target.textContent='Confirmer la suppression';return}
  const {error}=await sb.from('seances').delete().eq('id',cur.id);
  if(error)return toast('Suppression impossible');
  SEANCES=SEANCES.filter(s=>s.id!==cur.id);$('#detail').hidden=true;renderAll();renderMoiGrids();toast('Séance supprimée');return;
 }
 loadInBuilder(cur,curV,op==='edit');$('#detail').hidden=true;showTab('build');
});
document.querySelectorAll('.sheet').forEach(sh=>{sh.addEventListener('click',e=>{if(e.target===sh||e.target.closest('.close'))closeSheet(sh)})});
function closeSheet(sh){sh.hidden=true;if(sh.id==='picker')renderBuilder()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.sheet:not([hidden])').forEach(closeSheet)});

/* ---------- mouvements ---------- */
let mgrp='tous',mq='';
function mvFilter(g,q){const ql=q.trim().toLowerCase();return MVL.map(x=>MV[x[0]]).filter(m=>(g==='tous'||m.grp===g)&&(!ql||m.nom.toLowerCase().includes(ql)))}
function renderMoves(){
 $('#mfilters').innerHTML=chips(mgrp,[['tous','Tous'],...Object.entries(GR)],'data-g')+`<input id="mq" class="search" type="search" placeholder="Chercher un mouvement…" aria-label="Chercher un mouvement" value="${esc(mq)}">`;
 renderMgrid();
}
function renderMgrid(){$('#mgrid').innerHTML=mvFilter(mgrp,mq).map(m=>`<button class="mv" data-m="${m.id}"><div class="pic">${fig(m.id)}</div><h3>${esc(m.nom)}</h3><span>${GR[m.grp]} · ${m.u==='t'?dur(m.def):m.u==='m'?km(m.def):m.def+' rép.'} par défaut</span></button>`).join('')}
$('#mfilters').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;mgrp=b.dataset.g;renderMoves()});
$('#mfilters').addEventListener('input',e=>{if(e.target.id==='mq'){mq=e.target.value;renderMgrid()}});
let curM=null;
$('#mgrid').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;curM=MV[b.dataset.m];
 $('#mTag').innerHTML=`<span class="tag" style="--c:var(--acc)">${GR[curM.grp]}</span>`;$('#mTitle').textContent=curM.nom;$('#mFig').innerHTML=fig(curM.id,'anim');$('#mTip').textContent=curM.tip;$('#mdetail').hidden=false});
$('#mAdd').addEventListener('click',()=>{addMove(curM.id);$('#mdetail').hidden=true;toast(curM.nom+' ajouté à ton entraînement')});

/* ---------- constructeur ---------- */
const FMTS=[['temps','Pour le temps'],['tours','Tours'],['emom','EMOM']];
const vide=()=>({nom:'',desc:'',cat:'ppg',fmt:'temps',tours:3,steps:[],editId:null});
let B={...vide(),...LS.get('brouillon',{})};
const saveDraft=()=>LS.set('brouillon',B);
function addMove(id){const m=MV[id];B.steps.push(id==='course'?{t:'run',v:m.def}:{t:'mv',m:id,u:m.u,v:m.def});saveDraft();renderBuilder()}
function renderBuilder(){
 $('#bHead').textContent=B.editId?'Modifier ma séance':'Construire un entraînement';
 $('#bSave').textContent=B.editId?'Enregistrer les modifications':'Publier dans la banque';
 $('#bName').value=B.nom;$('#bRounds').value=B.tours;$('#bDesc').value=B.desc||'';
 $('#bCat').innerHTML=chips(B.cat,Object.entries(CATS).map(([k,v])=>[k,v[0]]),'data-c');
 $('#bFmt').innerHTML=chips(B.fmt,FMTS,'data-f');
 $('#bList').innerHTML=B.steps.length?B.steps.map((s,i)=>{
  const nm=s.t==='run'?'Course':s.t==='rest'?'Repos':s.t==='txt'?s.ex:exName(s.m);
  const pic=s.t==='run'?fig('course','one'):s.t==='mv'?fig(s.m,'one'):`<span>${s.t==='rest'?'R':'·'}</span>`;
  const unit=s.t==='run'?'<select class="inp" disabled><option>m</option></select>':s.t==='rest'?'<select class="inp" disabled><option>s</option></select>':`<select class="inp" data-i="${i}" data-k="u" aria-label="Unité"><option value="r"${s.u==='r'?' selected':''}>rép.</option><option value="t"${s.u==='t'?' selected':''}>s</option><option value="m"${s.u==='m'?' selected':''}>m</option></select>`;
  return `<div class="brow"><div class="pic">${pic}</div><div><b>${esc(nm)}</b><small>${s.t==='mv'?GR[MV[s.m]?.grp]||'':s.t==='run'?'Distance':s.t==='rest'?'Récupération':''}</small></div><input class="inp" data-i="${i}" data-k="v" value="${esc(s.v)}" aria-label="Quantité" inputmode="text">${unit}<div class="ops"><button data-op="up" data-i="${i}" aria-label="Monter">↑</button><button data-op="down" data-i="${i}" aria-label="Descendre">↓</button><button data-op="rm" data-i="${i}" aria-label="Retirer">✕</button></div></div>`}).join('')
 :'<div class="bempty">Ajoute des mouvements depuis la bibliothèque, de la course ou des repos. Tu peux aussi partir d\'une séance de la banque avec « Modifier une copie ».</div>';
 const st=builtSteps(),n=+B.tours||1;
 let sec=0;for(const s of st){sec+=s.k==='run'?s.dist*.25:s.k==='reps'?(parseInt(String(s.n).replace(/\D.*$/,''))||10)*(String(s.n).includes('×')?6:3):s.sec||0}
 if(B.fmt==='emom')sec=st.length*60;
 $('#bSum').textContent=B.steps.length?`${st.length} étapes × ${n} tour${n>1?'s':''} · environ ${Math.max(1,Math.round(sec*n/60))} min`:'';
}
function builtSteps(){return B.steps.map(s=>{
 const v=String(s.v).trim();
 if(s.t==='run')return R(parseInt(v)||400);
 if(s.t==='rest')return P(parseInt(v)||30);
 if(s.t==='txt')return X(v,s.ex);
 if(B.fmt==='emom')return E(s.u==='t'?(parseInt(v)||30)+' s':s.u==='m'?km(parseInt(v)||50):v,s.m);
 if(s.u==='t')return T(parseInt(v)||30,s.m);
 if(s.u==='m')return D(parseInt(v)||50,s.m);
 return X(/^\d+$/.test(v)?+v:v,s.m);
})}
function buildContenu(){
 const n=Math.max(1,Math.min(30,+B.tours||1));
 const fm={temps:`${n} tour${n>1?'s':''} pour le temps`,tours:`${n} tour${n>1?'s':''}`,emom:`EMOM ${B.steps.length*n} minutes`}[B.fmt];
 const c={format:fm,duree:'',wu:'',mat:'',desc:(B.desc||'').trim(),eq:[],build:{fmt:B.fmt,tours:n,steps:B.steps},variantes:[{nom:'Standard',blocs:[{titre:'Tour',rep:n,etapes:builtSteps()}]}]};
 return JSON.parse(JSON.stringify(c));
}
function loadInBuilder(s,vi,edit){
 if(s.build){B={nom:s.titre+(edit?'':' (copie)'),desc:s.desc,cat:s.cat,fmt:s.build.fmt,tours:s.build.tours,steps:JSON.parse(JSON.stringify(s.build.steps)),editId:edit?s.id:null}}
 else{const b=s.variantes[vi].blocs[0];
  B={nom:(s.titre+(s.variantes.length>1?' '+s.variantes[vi].nom:'')+' (copie)').slice(0,80),desc:s.desc,cat:s.cat,fmt:b.etapes.every(x=>x.k==='emom')?'emom':'temps',tours:b.rep||1,editId:null,
   steps:b.etapes.map(x=>x.k==='run'?{t:'run',v:x.dist}:x.k==='rest'?{t:'rest',v:x.sec}:!MV[x.ex]?{t:'txt',ex:x.ex+(x.charge?' · '+x.charge:''),v:x.n??x.dist??x.sec}:
    {t:'mv',m:x.ex,u:x.k==='time'?'t':x.k==='dist'?'m':String(x.n).endsWith(' s')?'t':'r',v:x.k==='time'?x.sec:x.k==='dist'?x.dist:String(x.n).replace(/ s$/,'')})};
 }
 saveDraft();renderBuilder();
}
$('#bName').addEventListener('input',e=>{B.nom=e.target.value;saveDraft()});
$('#bDesc').addEventListener('input',e=>{B.desc=e.target.value;saveDraft()});
$('#bRounds').addEventListener('input',e=>{B.tours=e.target.value;saveDraft();const keep=document.activeElement?.id;renderBuilder();if(keep)$('#'+keep)?.focus()});
$('#bFmt').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){B.fmt=b.dataset.f;saveDraft();renderBuilder()}});
$('#bCat').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){B.cat=b.dataset.c;saveDraft();renderBuilder()}});
$('#bList').addEventListener('change',e=>{const i=e.target.dataset.i;if(i==null)return;B.steps[i][e.target.dataset.k]=e.target.value;saveDraft();const y=window.scrollY;renderBuilder();window.scrollTo(0,y)});
$('#bList').addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(!b)return;const i=+b.dataset.i,s=B.steps;
 if(b.dataset.op==='rm')s.splice(i,1);else{const j=b.dataset.op==='up'?i-1:i+1;if(j<0||j>=s.length)return;[s[i],s[j]]=[s[j],s[i]]}
 saveDraft();renderBuilder()});
$('#bAddRun').addEventListener('click',()=>{B.steps.push({t:'run',v:400});saveDraft();renderBuilder()});
$('#bAddRest').addEventListener('click',()=>{B.steps.push({t:'rest',v:30});saveDraft();renderBuilder()});
let clearArm=0;
$('#bClear').addEventListener('click',e=>{if(Date.now()-clearArm>3000){clearArm=Date.now();e.target.textContent='Confirmer';setTimeout(()=>e.target.textContent='Vider',3000);return}
 B=vide();saveDraft();renderBuilder();e.target.textContent='Vider'});
let pg='tous',pq='';
function renderPicker(){
 $('#pfilters').innerHTML=chips(pg,[['tous','Tous'],...Object.entries(GR)],'data-g')+`<input id="pq" class="search" type="search" placeholder="Chercher…" aria-label="Chercher un mouvement" value="${esc(pq)}">`;
 renderPgrid();
}
function renderPgrid(){$('#pgrid').innerHTML=mvFilter(pg,pq).map(m=>`<button data-m="${m.id}">${fig(m.id,'one')}${esc(m.nom)}</button>`).join('')}
$('#bAddMv').addEventListener('click',()=>{renderPicker();$('#picker').hidden=false});
$('#pfilters').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;pg=b.dataset.g;renderPicker()});
$('#pfilters').addEventListener('input',e=>{if(e.target.id==='pq'){pq=e.target.value;renderPgrid()}});
$('#pgrid').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;addMove(b.dataset.m);toast(MV[b.dataset.m].nom+' ajouté')});
$('#bLaunch').addEventListener('click',()=>{
 if(!B.steps.length)return toast('Ajoute au moins un mouvement');
 TMP={id:'tmp',titre:B.nom.trim()||'Séance libre',cat:B.cat,...buildContenu()};startRun('tmp',0);
});
let saving=false;
$('#bSave').addEventListener('click',async()=>{
 if(!B.steps.length)return toast('Ajoute au moins un mouvement');
 if(saving)return;saving=true;
 const row={titre:(B.nom.trim()||'Séance perso').slice(0,80),categorie:CATS[B.cat]?B.cat:'ppg',contenu:buildContenu()};
 const res=B.editId?await sb.from('seances').update(row).eq('id',B.editId).select('id').maybeSingle():await sb.from('seances').insert({...row,auteur_id:ME.id}).select('id').single();
 saving=false;
 if(res.error||!res.data)return toast('Enregistrement impossible : '+(res.error?.message||'séance introuvable'));
 const was=!!B.editId;B.editId=res.data.id;saveDraft();
 await loadSeances();renderAll();renderMoiGrids();renderBuilder();
 toast(was?'Séance mise à jour':'Séance publiée dans la banque');
});
let TMP=null;

/* ---------- page Moi ---------- */
function renderMoi(){
 $('#mePseudo').value=PROFILE.pseudo;
 $('#meEq').innerHTML=Object.entries(EQ).map(([k,n])=>`<button class="chip" data-me="${k}" aria-pressed="${PROFILE.materiel.includes(k)}">${n}</button>`).join('');
 renderMoiGrids();renderHist();
}
function renderMoiGrids(){
 const fav=SEANCES.filter(s=>FAV.has(s.id)),mine=SEANCES.filter(s=>s.auteur_id&&s.auteur_id===ME?.id);
 $('#favGrid').innerHTML=fav.map(card).join('')||'<p class="empty">Touche le cœur d\'une séance pour la retrouver ici.</p>';
 $('#mineGrid').innerHTML=mine.map(card).join('')||'<p class="empty">Les séances que tu publies depuis « Construire » apparaissent ici et dans la banque.</p>';
}
$('#meSave').addEventListener('click',async()=>{
 const p=$('#mePseudo').value.trim().slice(0,30);if(!p)return toast('Choisis un pseudo');
 const {error}=await sb.from('profiles').update({pseudo:p}).eq('id',ME.id);
 if(error)return toast('Enregistrement impossible');
 PROFILE.pseudo=p;await loadSeances();renderAll();renderMoiGrids();toast('Pseudo enregistré');
});
$('#meEq').addEventListener('click',async e=>{
 const b=e.target.closest('[data-me]');if(!b)return;const k=b.dataset.me,old=PROFILE.materiel;
 PROFILE.materiel=old.includes(k)?old.filter(x=>x!==k):[...old,k];renderMoi();renderBank();
 const {error}=await sb.from('profiles').update({materiel:PROFILE.materiel}).eq('id',ME.id);
 if(error){PROFILE.materiel=old;renderMoi();renderBank();toast('Enregistrement impossible')}
});
let outArm=0;
$('#meOut').addEventListener('click',async e=>{
 if(Date.now()-outArm>3000){outArm=Date.now();e.target.textContent='Confirmer';setTimeout(()=>e.target.textContent='Se déconnecter',3000);return}
 await sb.auth.signOut();
});

/* ---------- son, écran ---------- */
let ac=null,wl=null;
function initAudio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume&&ac.resume()}catch(e){}}
function beep(f=880,d=.12){if(!ac)return;try{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.15;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
async function wake(){try{wl=await navigator.wakeLock?.request('screen')}catch(e){}}

/* ---------- lecteur ---------- */
let S=null,tick=null;
const el=()=>S?((S.paused?S.pausedAt:Date.now())-S.t0-S.pauseMs):0;
function startRun(sid,vi){
 initAudio();wake();
 S={sid,vi,t0:Date.now(),pauseMs:0,paused:false,pausedAt:0,i:0,stepAt:0,res:[],lastBeep:-1,tmp:sid==='tmp'?TMP:null};
 saveRun();openPlayer();
}
const seance=()=>S.tmp||byId(S.sid);
function steps(){return expand(seance(),S.vi)}
function saveRun(){LS.set('seance-en-cours',S)}
function openPlayer(){
 $('#play').hidden=false;$('#pRun').hidden=false;$('#pEnd').hidden=true;document.body.style.overflow='hidden';
 const s=seance();
 $('#pTitle').textContent=s.titre+(s.variantes.length>1?' · '+s.variantes[S.vi].nom:'');
 $('#pPause').textContent=S.paused?'Reprendre':'Pause';$('#play').classList.toggle('paused',S.paused);
 renderStep();clearInterval(tick);tick=setInterval(loop,200);loop();
}
function renderStep(){
 const st=steps(),s=st[S.i];if(!s)return;
 const l=lbl(s);
 $('#pGrp').textContent=s.grp||'';$('#pQ').textContent=l.q;$('#pEx').textContent=l.ex;
 $('#pFig').innerHTML=l.m&&MV[l.m]?fig(l.m,'anim'):'';
 $('#pCur').classList.toggle('rest',s.k==='rest');
 const nx=st[S.i+1];$('#pNext').textContent=nx?'Ensuite : '+lbl(nx).q+' '+lbl(nx).ex:'Dernière étape';
 $('#pProg').style.width=(S.i/st.length*100)+'%';
 $('#pList').innerHTML=st.map((x,i)=>{const r=S.res[i],lx=lbl(x),c=r?(r.skip?'skip':'done'):(i===S.i?'now':'');
  return `<li class="${c}"><span class="n">${r&&!r.skip?'✓':i+1}</span><span>${esc(lx.q)} ${esc(lx.ex)}<span class="g">${esc(x.grp||'')}</span></span><span class="s">${r?(r.skip?'passé':clock(r.split)):''}</span></li>`}).join('');
 $('#pList').children[S.i]?.scrollIntoView({block:'nearest'});
 S.lastBeep=-1;
}
function loop(){
 if(!S)return;
 const t=el();$('#pClock').textContent=clock(t);
 const s=steps()[S.i];if(!s)return;
 if(TIMED[s.k]){
  const rem=s.sec*1000-(t-S.stepAt),sec=Math.ceil(rem/1000);
  $('#pCd').textContent=s.k==='emom'?'Minute suivante dans '+clock(rem):'Reste '+clock(rem);
  if(s.k!=='emom')$('#pQ').textContent=clock(rem);
  if(!S.paused&&sec<=3&&sec>0&&sec!==S.lastBeep){S.lastBeep=sec;beep(660)}
  if(!S.paused&&rem<=0){beep(1040,.35);done(false)}
 }else $('#pCd').textContent='Étape : '+clock(t-S.stepAt);
}
function done(skip){
 const t=el();S.res[S.i]={t,split:t-S.stepAt,skip};S.i++;S.stepAt=t;saveRun();
 if(S.i>=steps().length)return finish();
 beep(980,.08);renderStep();loop();
}
$('#pDone').addEventListener('click',()=>{initAudio();done(false)});
$('#pSkip').addEventListener('click',()=>done(true));
$('#pPrev').addEventListener('click',()=>{if(!S.i)return;S.i--;const r=S.res[S.i];S.res.length=S.i;S.stepAt=r?r.t-r.split:0;saveRun();renderStep();loop()});
$('#pPause').addEventListener('click',()=>{
 if(S.paused){S.pauseMs+=Date.now()-S.pausedAt;S.paused=false}else{S.paused=true;S.pausedAt=Date.now()}
 $('#pPause').textContent=S.paused?'Reprendre':'Pause';$('#play').classList.toggle('paused',S.paused);saveRun();loop();
});
let quitArm=0;
$('#pQuit').addEventListener('click',()=>{
 if(Date.now()-quitArm<3000){closePlayer();LS.set('seance-en-cours',null);S=null;checkResume();return}
 quitArm=Date.now();$('#pQuit').textContent='Sûr ?';setTimeout(()=>$('#pQuit').textContent='Quitter',3000);
});
function closePlayer(){clearInterval(tick);$('#play').hidden=true;document.body.style.overflow='';try{wl&&wl.release()}catch(e){}}
function finish(){
 clearInterval(tick);if(S.end==null)S.end=el();saveRun();
 const st=steps(),s=seance(),vn=s.variantes[S.vi].nom;
 $('#pRun').hidden=true;$('#pEnd').hidden=false;
 $('#pEndSub').textContent=s.titre+(s.variantes.length>1?' · '+vn:'');
 $('#pTot').textContent=clock(S.end);
 const b=best(s.id,vn);
 if(b&&S.end<b)$('#pEndSub').textContent+=' · nouveau record';
 const mx=Math.max(...S.res.map(r=>r?r.split:0),1);
 $('#pSplits').innerHTML=st.map((x,i)=>{const r=S.res[i],l=lbl(x);if(x.k==='rest')return'';return `<div><span>${esc(l.q)} ${esc(l.ex)}</span><span>${r&&!r.skip?clock(r.split):'passé'}</span><i style="width:${r&&!r.skip?Math.max(2,r.split/mx*100):0}%"></i></div>`}).join('');
}
$('#pRpe').addEventListener('input',e=>$('#pRpeV').textContent=e.target.value);
$('#pDiscard').addEventListener('click',()=>{closePlayer();S=null;LS.set('seance-en-cours',null);checkResume()});
$('#pSave').addEventListener('click',async()=>{
 const s=seance();
 const row={user_id:ME.id,seance_id:s.id==='tmp'||!byId(s.id)?null:s.id,titre:s.titre.slice(0,80),variante:s.variantes[S.vi].nom,categorie:s.cat,temps_ms:Math.round(S.end),rpe:+$('#pRpe').value,note:$('#pNote').value.trim().slice(0,500)||null,splits:S.res.map(r=>r&&!r.skip?Math.round(r.split/1000):null)};
 $('#pSave').textContent='Enregistrement…';
 const {data,error}=await sb.from('historique').insert(row).select('*').single();
 $('#pSave').textContent='Enregistrer';
 if(error)return toast('Enregistrement impossible, réessaie (la séance reste en mémoire)');
 H=[rowToH(data),...(H||[])];$('#pNote').value='';
 closePlayer();S=null;LS.set('seance-en-cours',null);checkResume();renderAll();renderMoi();showTab('moi');
});

/* ---------- reprise ---------- */
function checkResume(){
 const r=LS.get('seance-en-cours',null);
 const s=r&&(r.tmp||byId(r.sid));
 $('#resume').hidden=!s||!!S;
 if(s&&!S)$('#resumeTxt').textContent=`Séance en cours : ${s.titre}, étape ${Math.min(r.i+1,expand(s,r.vi).length)}`;
}
$('#resumeGo').addEventListener('click',()=>{S=LS.get('seance-en-cours',null);if(!S)return;if(S.tmp)TMP=S.tmp;initAudio();wake();$('#resume').hidden=true;if(S.end!=null){$('#play').hidden=false;document.body.style.overflow='hidden';finish()}else openPlayer()});
$('#resumeDrop').addEventListener('click',()=>{LS.set('seance-en-cours',null);checkResume()});

/* ---------- historique ---------- */
function monday(d){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x.getTime()}
function renderHist(){
 const h=H||[];
 const m0=monday(Date.now()),wk=h.filter(e=>e.date>=m0);
 $('#stWeek').textContent=wk.length;
 $('#stTime').textContent=Math.round(wk.reduce((a,e)=>a+(e.temps||0),0)/60000)+"'";
 const weeks=[...Array(8)].map((_,i)=>{const d=new Date(m0);d.setDate(d.getDate()-(7-i)*7);return d.getTime()});
 const mins=weeks.map(w=>h.filter(e=>monday(e.date)===w).reduce((a,e)=>a+(e.temps||0),0)/60000);
 const mx=Math.max(...mins,1);
 $('#weekBars').innerHTML=weeks.map((w,i)=>{const d=new Date(w);return `<div class="${i===7?'now':''}"><span>${Math.round(mins[i])}'</span><i style="height:${mins[i]/mx*80}%"></i><span>${d.getDate()}/${d.getMonth()+1}</span></div>`}).join('');
 if(H===null)return;
 $('#histList').innerHTML=h.length?h.map(e=>{const d=new Date(e.date);
  return `<div class="hrow"><div><h3>${esc(e.titre)}${e.variante&&e.variante!=='Standard'?' · '+esc(e.variante):''}</h3><div class="d">${esc(d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))}${e.rpe?' · RPE '+esc(e.rpe)+'/10':''}${e.note?' · '+esc(e.note):''}</div></div><div class="t">${clock(e.temps)}</div><button class="x" data-del="${esc(e.id)}">Supprimer</button></div>`}).join('')
 :'<div class="empty"><h2>Aucune séance enregistrée</h2>Lance une séance depuis la banque ou le constructeur : à la fin, enregistre-la pour garder ton temps, tes temps intermédiaires et ton ressenti.</div>';
}
let delArm={};
$('#histList').addEventListener('click',async e=>{
 const b=e.target.closest('[data-del]');if(!b)return;const id=b.dataset.del;
 if(Date.now()-(delArm[id]||0)>3000){delArm[id]=Date.now();b.textContent='Confirmer';setTimeout(()=>{if(b.isConnected)b.textContent='Supprimer'},3000);return}
 const {error}=await sb.from('historique').delete().eq('id',id);
 if(error){b.textContent='Échec';return}
 H=H.filter(x=>x.id!==id);renderAll();renderHist();
});

function renderAll(){renderBank();renderHist()}

/* ---------- démarrage ---------- */
renderFilters();renderMoves();renderBuilder();
if(!sb){showLogin()}
else{
 sb.auth.onAuthStateChange((ev,session)=>{setTimeout(()=>onSession(session),0)});
 sb.auth.getSession().then(({data})=>onSession(data.session));
}
}
