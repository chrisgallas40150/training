/* Données de l'appli : personnage, mouvements, séances de base.
   Les séances de base sont aussi copiées dans Supabase par supabase/seed.sql
   (régénéré avec : node supabase/genere-seed.js). */
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- personnage ---------- */
const ST0={h:[50,15],n:[50,25],p:[50,52],e:[51,39],w:[52,52],E:[48,39],W:[47,52],k:[51,72],f:[52,92],K:[48,72],F:[47,92]};
const ps=(o)=>({...ST0,...o});
const ARMSUP={e:[53,13],w:[55,4],E:[47,13],W:[45,4]};
const PL={h:[80,60],n:[72,66],p:[44,73],e:[72,79],w:[72,92],E:[70,79],W:[70,92],k:[28,80],f:[12,88],t:[15,92],K:[28,81],F:[12,89],T:[15,92]};
const PO={
 stand:ps({}),
 armsfwd:ps({e:[62,27],w:[74,27],E:[61,29],W:[73,29]}),
 squat:{h:[56,36],n:[52,45],p:[36,66],e:[63,47],w:[75,46],E:[62,49],W:[73,48],k:[60,70],f:[54,92],K:[57,71],F:[50,92]},
 jump:{h:[50,12],n:[50,22],p:[50,48],e:[54,12],w:[56,3],E:[47,12],W:[45,3],k:[52,66],f:[50,84],K:[48,66],F:[46,85],t:[54,88],T:[50,89]},
 lunge:{h:[48,31],n:[48,41],p:[48,66],e:[50,54],w:[51,66],E:[46,54],W:[45,66],k:[68,68],f:[68,92],K:[40,86],F:[24,90],T:[28,92]},
 lungejump:{h:[48,23],n:[48,33],p:[48,58],e:[56,26],w:[60,16],E:[42,26],W:[38,16],k:[66,62],f:[66,84],K:[40,76],F:[26,82],T:[30,84]},
 lungerot:{h:[48,31],n:[48,41],p:[48,66],e:[60,36],w:[72,30],E:[38,46],W:[28,52],k:[68,68],f:[68,92],K:[40,86],F:[24,90],T:[28,92]},
 wallsit:{h:[36,36],n:[36,46],p:[36,70],e:[44,56],w:[54,64],E:[42,57],W:[52,65],k:[58,70],f:[58,92],K:[56,71],F:[56,92],prop:'wall'},
 tiptoe:{h:[50,11],n:[50,21],p:[50,48],e:[51,35],w:[52,48],E:[48,35],W:[47,48],k:[51,68],f:[52,86],t:[57,92],K:[48,68],F:[47,86],T:[52,92]},
 plank:PL,
 pushlow:{h:[82,77],n:[74,82],p:[44,85],e:[62,80],w:[72,92],E:[60,81],W:[70,92],k:[28,87],f:[12,89],t:[15,92],K:[28,88],F:[12,90],T:[15,92]},
 forearm:{h:[78,70],n:[70,76],p:[42,80],e:[70,92],w:[84,92],E:[68,92],W:[82,92],k:[26,84],f:[10,88],t:[13,92],K:[26,85],F:[10,89],T:[13,92]},
 sideplank:{h:[78,58],n:[70,64],p:[44,76],e:[70,78],w:[70,92],E:[72,50],W:[73,38],k:[28,84],f:[12,90],t:[16,92],K:[29,83],F:[13,89],T:[17,91]},
 sidetwist:{h:[76,62],n:[70,66],p:[46,74],e:[70,79],w:[70,92],E:[62,74],W:[50,80],k:[28,84],f:[12,90],t:[16,92],K:[29,83],F:[13,89],T:[17,91]},
 kneeelbow:{h:[78,70],n:[70,76],p:[42,80],e:[70,92],w:[84,92],E:[68,92],W:[82,92],k:[56,82],f:[42,88],t:[44,92],K:[26,85],F:[10,89],T:[13,92]},
 mcA:{...PL,k:[60,78],f:[48,86],t:[51,90]},
 mcB:{...PL,K:[60,79],F:[48,87],T:[51,91]},
 lie:{h:[28,85],n:[36,88],p:[60,88],e:[26,88],w:[14,88],E:[26,89],W:[14,89],k:[76,88],f:[90,88],t:[91,82],K:[76,89],F:[90,89],T:[91,83]},
 vup:{h:[40,58],n:[44,68],p:[56,88],e:[56,58],w:[68,52],E:[55,60],W:[67,54],k:[68,70],f:[78,54],t:[82,50],K:[67,71],F:[77,55],T:[81,51]},
 situpA:{h:[22,85],n:[30,88],p:[54,88],e:[30,78],w:[24,82],E:[29,79],W:[23,83],k:[68,72],f:[78,92],K:[67,73],F:[76,92]},
 situpB:{h:[62,52],n:[58,62],p:[52,88],e:[68,68],w:[76,72],E:[67,70],W:[75,74],k:[68,72],f:[78,92],K:[67,73],F:[76,92]},
 crunchB:{h:[38,72],n:[34,80],p:[54,88],e:[42,70],w:[36,68],E:[41,72],W:[35,70],k:[68,72],f:[78,92],K:[67,73],F:[76,92]},
 legA:{h:[22,85],n:[30,88],p:[54,88],e:[42,90],w:[52,90],E:[42,91],W:[52,91],k:[70,86],f:[86,82],t:[88,77],K:[70,87],F:[86,83],T:[88,78]},
 legB:{h:[22,85],n:[30,88],p:[54,88],e:[42,90],w:[52,90],E:[42,91],W:[52,91],k:[58,68],f:[60,48],t:[65,46],K:[57,68],F:[59,48],T:[64,46]},
 dbA:{h:[24,85],n:[32,88],p:[56,88],e:[34,74],w:[36,60],E:[33,75],W:[35,61],k:[60,70],f:[76,70],t:[78,66],K:[59,71],F:[75,71],T:[77,67]},
 dbB:{h:[24,85],n:[32,88],p:[56,88],e:[22,84],w:[10,82],E:[33,75],W:[35,61],k:[60,70],f:[76,70],t:[78,66],K:[74,86],F:[92,84],T:[94,79]},
 bridgeA:{h:[18,85],n:[26,88],p:[50,88],e:[38,90],w:[50,90],E:[38,91],W:[50,91],k:[64,70],f:[72,92],K:[63,71],F:[70,92]},
 bridgeB:{h:[18,85],n:[26,88],p:[50,70],e:[38,90],w:[50,90],E:[38,91],W:[50,91],k:[68,66],f:[72,92],K:[67,67],F:[70,92]},
 supA:{h:[22,84],n:[30,88],p:[56,89],e:[18,88],w:[8,88],E:[18,89],W:[8,89],k:[72,89],f:[88,89],t:[93,90],K:[72,90],F:[88,90],T:[93,91]},
 supB:{h:[22,79],n:[30,85],p:[56,89],e:[18,79],w:[8,73],E:[18,81],W:[8,75],k:[72,86],f:[88,80],t:[93,80],K:[72,87],F:[88,82],T:[93,82]},
 dipA:{h:[42,28],n:[40,38],p:[40,62],e:[37,50],w:[34,62],E:[35,50],W:[32,62],k:[62,64],f:[76,92],K:[60,65],F:[74,92],prop:'chair'},
 dipB:{h:[42,40],n:[40,50],p:[40,74],e:[27,54],w:[34,62],E:[25,55],W:[32,62],k:[62,74],f:[76,92],K:[60,75],F:[74,92],prop:'chair'},
 fold:{h:[56,82],n:[52,73],p:[46,50],e:[55,82],w:[58,92],E:[53,82],W:[56,92],k:[46,71],f:[46,92],K:[45,71],F:[45,92]},
 deep:{h:[64,58],n:[58,64],p:[40,80],e:[60,78],w:[64,92],E:[58,78],W:[62,92],k:[58,72],f:[48,92],K:[55,73],F:[45,92]},
 broadA:{h:[56,38],n:[52,47],p:[36,66],e:[42,56],w:[32,62],E:[41,57],W:[31,63],k:[60,70],f:[54,92],K:[57,71],F:[50,92]},
 broadB:{h:[66,22],n:[60,30],p:[46,52],e:[70,26],w:[80,18],E:[69,28],W:[79,20],k:[58,66],f:[48,78],t:[50,84],K:[54,68],F:[42,78],T:[44,84]},
 tuck:{h:[50,14],n:[50,24],p:[48,50],e:[60,32],w:[66,42],E:[58,33],W:[64,43],k:[64,42],f:[56,60],t:[60,64],K:[62,44],F:[54,62],T:[58,66]},
 kneeA:{h:[52,15],n:[52,25],p:[50,52],e:[60,34],w:[66,26],E:[42,38],W:[38,48],k:[64,56],f:[62,74],t:[66,78],K:[49,72],F:[48,92]},
 kneeB:{h:[52,15],n:[52,25],p:[50,52],e:[42,38],w:[38,48],E:[60,34],W:[66,26],k:[51,72],f:[52,92],K:[64,56],F:[62,74],T:[66,78]},
 runA:{h:[58,16],n:[55,26],p:[50,52],e:[62,36],w:[70,30],E:[44,38],W:[38,46],k:[64,64],f:[60,84],t:[66,86],K:[42,70],F:[30,78],T:[32,84]},
 runB:{h:[58,16],n:[55,26],p:[50,52],e:[44,38],w:[38,46],E:[62,36],W:[70,30],k:[42,70],f:[30,78],t:[32,84],K:[64,64],F:[60,84],T:[66,86]},
 jjA:{front:1,h:[50,15],n:[50,25],p:[50,52],e:[40,38],w:[38,52],E:[60,38],W:[62,52],k:[46,72],f:[45,92],t:[41,92],K:[54,72],F:[55,92],T:[59,92]},
 jjB:{front:1,h:[50,13],n:[50,23],p:[50,50],e:[38,14],w:[32,4],E:[62,14],W:[68,4],k:[40,70],f:[33,90],t:[29,90],K:[60,70],F:[67,90],T:[71,90]},
 dog:{h:[32,80],n:[36,72],p:[56,44],e:[31,82],w:[26,92],E:[29,82],W:[24,92],k:[68,68],f:[80,92],t:[86,92],K:[67,68],F:[78,92],T:[84,92]},
 cobra:{h:[26,58],n:[32,68],p:[54,88],e:[38,80],w:[34,92],E:[36,80],W:[32,92],k:[72,90],f:[90,90],t:[95,91],K:[72,91],F:[90,91],T:[95,92]},
 cat:{h:[78,82],n:[70,68],p:[40,66],c:[55,52],e:[70,80],w:[70,92],E:[68,80],W:[68,92],k:[40,92],f:[18,92],K:[38,92],F:[16,92]},
 cow:{h:[80,60],n:[70,68],p:[40,66],c:[55,76],e:[70,80],w:[70,92],E:[68,80],W:[68,92],k:[40,92],f:[18,92],K:[38,92],F:[16,92]},
 scale:{h:[82,47],n:[72,50],p:[50,54],e:[84,50],w:[96,50],E:[83,52],W:[95,52],k:[50,73],f:[50,92],K:[34,53],F:[18,51],T:[13,48]},
 sldl:{h:[78,58],n:[70,56],p:[50,52],e:[70,66],w:[70,76],E:[68,66],W:[68,76],k:[51,72],f:[52,92],K:[34,50],F:[18,48],T:[13,45]},
 wgsA:{h:[66,50],n:[60,56],p:[46,72],e:[62,70],w:[62,88],E:[60,70],W:[60,88],k:[66,74],f:[70,92],K:[34,86],F:[18,90],T:[22,92]},
 wgsB:{h:[64,48],n:[60,56],p:[46,72],e:[62,70],w:[62,88],E:[58,44],W:[56,32],k:[66,74],f:[70,92],K:[34,86],F:[18,90],T:[22,92]},
 millA:ps({e:[53,13],w:[54,3],E:[48,39],W:[47,52]}),
 millB:ps({e:[62,30],w:[72,36],E:[38,30],W:[28,24]}),
 kbswA:{h:[68,40],n:[60,42],p:[44,54],e:[56,54],w:[52,66],E:[54,55],W:[50,67],k:[52,72],f:[50,92],K:[49,72],F:[47,92],kb:[52,72]},
 kbswB:{...ST0,e:[62,27],w:[74,27],E:[61,29],W:[73,29],kb:[78,32]},
 gobA:{...ST0,e:[58,38],w:[58,30],E:[56,39],W:[56,31],kb:[62,32]},
 gobB:{h:[56,36],n:[52,45],p:[36,66],e:[58,56],w:[60,47],E:[56,57],W:[58,48],k:[60,70],f:[54,92],K:[57,71],F:[50,92],kb:[64,49]},
 kbup:{...ST0,...ARMSUP,kb:[55,5]},
 carA:{...ST0,k:[58,72],f:[62,92],K:[44,72],F:[38,92],w:[53,54],kb:[53,61]},
 carB:{...ST0,k:[44,72],f:[40,92],K:[57,72],F:[61,92],w:[51,54],kb:[51,61]},
 rowA:{h:[70,40],n:[62,42],p:[40,50],e:[62,56],w:[62,68],E:[60,56],W:[60,68],k:[48,70],f:[46,92],K:[44,70],F:[42,92],kb:[62,74]},
 rowB:{h:[70,40],n:[62,42],p:[40,50],e:[52,40],w:[58,50],E:[60,56],W:[60,68],k:[48,70],f:[46,92],K:[44,70],F:[42,92],kb:[58,56]}
};
function body(P){
 const n=P.n,p=P.p,arm=(e,w)=>`M${n[0]} ${n[1]}L${P[e][0]} ${P[e][1]}L${P[w][0]} ${P[w][1]}`;
 const leg=(k,f,t)=>{const T=P[t]||[P[f][0]+(P.front?(P[f][0]<50?-4:4):6),P[f][1]];return `M${p[0]} ${p[1]}L${P[k][0]} ${P[k][1]}L${P[f][0]} ${P[f][1]}L${T[0]} ${T[1]}`};
 const prop=P.prop==='wall'?'<path class="pr" d="M28 14V92"/>':P.prop==='chair'?'<path class="pr" d="M14 62H36M16 62V92M34 62V92"/>':'';
 const torso=P.c?`M${n[0]} ${n[1]}Q${P.c[0]} ${P.c[1]} ${p[0]} ${p[1]}`:`M${n[0]} ${n[1]}L${p[0]} ${p[1]}`;
 return `${prop}<path class="gr" d="M4 93.5H96"/><g stroke="currentColor"><path class="${P.front?'':'far'}" stroke-width="6.5" d="${arm('E','W')}${leg('K','F','T')}"/><path stroke-width="9" d="${torso}"/><path stroke-width="6.5" d="${arm('e','w')}${leg('k','f','t')}"/></g><circle class="hd" cx="${P.h[0]}" cy="${P.h[1]}" r="7"/>${P.kb?`<path stroke="currentColor" stroke-width="2.5" d="M${P.kb[0]-4} ${P.kb[1]}a4 4 0 0 1 8 0"/><circle class="hd" cx="${P.kb[0]}" cy="${P.kb[1]+5}" r="5.5"/>`:''}`;
}
function fig(id,mode){
 const m=MV[id];if(!m)return '';
 const P=m.po.map(k=>PO[k]);
 if(mode==='anim'&&P.length>1)return `<svg class="fig anim" viewBox="0 0 100 100" aria-hidden="true"><g class="a0">${body(P[0])}</g><g class="a1">${body(P[1])}</g></svg>`;
 if(!mode&&P.length<2)return `<svg class="fig" viewBox="0 0 200 100" role="img" aria-label="${esc(m.nom)}"><g transform="translate(50 0)">${body(P[0])}</g></svg>`;
 if(mode==='one'||P.length<2)return `<svg class="fig" viewBox="0 0 100 100" aria-hidden="true">${body(P[mode==='one'&&P.length>1?1:0])}</svg>`;
 return `<svg class="fig" viewBox="0 0 200 100" role="img" aria-label="${esc(m.nom)}"><g>${body(P[0])}</g><g transform="translate(100 0)">${body(P[1])}</g></svg>`;
}

/* ---------- mouvements ---------- */
const GR={jambes:'Jambes',haut:'Haut du corps',gainage:'Gainage',cardio:'Cardio',mobilite:'Mobilité',kettlebell:'Kettlebell'};
const MVL=[
 ['squats','Squats','jambes','r',20,['stand','squat'],'Pieds largeur d\'épaules, hanches en arrière, cuisses au moins parallèles au sol, talons au sol.'],
 ['squats-sautes','Squats sautés','jambes','r',15,['squat','jump'],'Descends en squat puis explose vers le haut ; réception souple, enchaîne.'],
 ['fentes','Fentes','jambes','r',20,['stand','lunge'],'Grand pas en avant, genou arrière proche du sol, buste droit. Alterne les jambes.'],
 ['fentes-arriere','Fentes arrière','jambes','r',20,['stand','lunge'],'Recule une jambe, descends le genou arrière, pousse sur le talon avant pour revenir.'],
 ['fentes-sautees','Fentes sautées','jambes','r',20,['lunge','lungejump'],'Depuis la fente, saute et inverse les jambes en l\'air.'],
 ['chaise','Chaise','jambes','t',45,['wallsit'],'Dos plaqué au mur, cuisses parallèles au sol, genoux au-dessus des chevilles.'],
 ['mollets','Mollets (montées sur pointes)','jambes','r',20,['stand','tiptoe'],'Monte haut sur les pointes, redescends lentement. Sur une jambe pour durcir.'],
 ['pont-fessier','Pont fessier (hip raise)','jambes','r',20,['bridgeA','bridgeB'],'Sur le dos, pieds au sol : monte le bassin en serrant les fessiers, sans cambrer.'],
 ['sdt-unipodal','Soulevé de terre unipodal','jambes','r',10,['stand','sldl'],'Sur une jambe, bascule le buste en avant dos plat, jambe arrière tendue dans l\'alignement.'],
 ['pompes','Pompes','haut','r',15,['plank','pushlow'],'Corps gainé de la tête aux pieds, mains sous les épaules, poitrine près du sol.'],
 ['inchworm','Pompes inchworm','haut','r',10,['fold','plank'],'Mains au sol jambes tendues, marche jusqu\'à la planche, une pompe, reviens.'],
 ['dips','Dips sur chaise','haut','r',15,['dipA','dipB'],'Mains sur le bord d\'une chaise, descends en pliant les coudes vers l\'arrière.'],
 ['planche','Planche','gainage','t',45,['forearm'],'Sur les avant-bras, corps aligné, fessiers et abdos serrés, ne laisse pas tomber le bassin.'],
 ['planche-lat','Planche latérale','gainage','t',30,['sideplank'],'Sur un appui main ou coude, bassin haut, corps aligné. Fais les deux côtés.'],
 ['planche-lat-twist','Planche latérale twist','gainage','r',15,['sideplank','sidetwist'],'En planche latérale, passe le bras du dessus sous le buste puis rouvre.'],
 ['genou-coude','Planche genou-coude','gainage','r',20,['forearm','kneeelbow'],'En planche, amène un genou vers le coude du même côté, alterne.'],
 ['mountain-climbers','Mountain climbers','gainage','r',30,['mcA','mcB'],'En planche haute, ramène les genoux vers la poitrine en alternance, rythme rapide.'],
 ['jack-knives','Jack knives','gainage','r',20,['lie','vup'],'Allongé bras derrière la tête, ferme le corps en V : mains vers les pieds.'],
 ['sit-ups','Sit-ups','gainage','r',20,['situpA','situpB'],'Genoux fléchis, enroule le buste jusqu\'en haut puis redescends contrôlé.'],
 ['crunch','Crunch','gainage','r',20,['situpA','crunchB'],'Décolle seulement les épaules, bas du dos au sol, expire en montant.'],
 ['releve-jambes','Relevé de jambes','gainage','r',15,['legA','legB'],'Sur le dos, jambes tendues : monte-les à la verticale, redescends sans toucher le sol.'],
 ['dead-bug','Dead bug','gainage','r',20,['dbA','dbB'],'Sur le dos, bras et jambes en l\'air : étends bras et jambe opposés, dos plaqué.'],
 ['superman','Superman','gainage','r',15,['supA','supB'],'À plat ventre, décolle bras et jambes ensemble, tiens une seconde en haut.'],
 ['burpees','Burpees','cardio','r',10,['plank','jump'],'Mains au sol, saute en planche, poitrine au sol, reviens et saute bras en l\'air.'],
 ['sprawls','Sprawls','cardio','r',15,['pushlow','stand'],'Comme un burpee sans saut : descends à plat, reviens debout le plus vite possible.'],
 ['jumping-jacks','Jumping jacks','cardio','r',30,['jjA','jjB'],'Écarte bras et jambes en sautant, reviens pieds joints.'],
 ['broad-jumps','Burpee broad jumps','cardio','r',10,['broadA','broadB'],'Un burpee puis un saut en longueur pieds joints vers l\'avant. Distance en Hyrox : 80 m.'],
 ['froggers','Froggers','cardio','r',15,['plank','deep'],'Depuis la planche, saute les pieds près des mains en squat profond, retourne en planche.'],
 ['tuck-jumps','Tuck jumps','cardio','r',10,['squat','tuck'],'Saut vertical en ramenant les genoux vers la poitrine.'],
 ['montees-genoux','Montées de genoux','cardio','t',30,['kneeA','kneeB'],'Course sur place, genoux à hauteur de hanches, bras actifs.'],
 ['course','Course','cardio','m',600,['runA','runB'],'Course à pied : distance à allure soutenue ou selon la consigne.'],
 ['chien-cobra','Chien tête en bas → cobra','mobilite','r',10,['dog','cobra'],'Bassin haut en V, puis descends en cobra buste ouvert, et remonte.'],
 ['chat-vache','Chat-vache','mobilite','r',10,['cat','cow'],'À quatre pattes, arrondis le dos puis creuse-le en ouvrant la poitrine.'],
 ['fente-rotation','Fente + rotation','mobilite','r',10,['lunge','lungerot'],'En fente, tourne le buste vers la jambe avant. Fais 2 côtés.'],
 ['world-greatest','World\'s greatest stretch','mobilite','r',10,['wgsA','wgsB'],'Fente basse, main au sol, ouvre le bras opposé vers le ciel. 2 côtés.'],
 ['standing-scale','Standing scale (équilibre)','mobilite','r',10,['stand','scale'],'Sur une jambe, bascule en T, bras devant, jambe arrière tendue. 2 côtés.'],
 ['moulinets','Moulinets d\'épaules','mobilite','r',10,['millA','millB'],'Grands cercles de bras, alterne avant et arrière.'],
 ['kb-swing','Kettlebell swing','kettlebell','r',15,['kbswA','kbswB'],'Charnière de hanche, dos plat : la poussée des hanches projette la kettlebell à hauteur d\'épaules.','kb'],
 ['goblet-squat','Goblet squat','kettlebell','r',12,['gobA','gobB'],'Kettlebell tenue contre la poitrine, coudes entre les genoux en bas du squat.','kb'],
 ['kb-thruster','Thruster kettlebell','kettlebell','r',10,['gobB','kbup'],'Goblet squat puis poussée au-dessus de la tête dans le même élan.','kb'],
 ['kb-rowing','Rowing kettlebell','kettlebell','r',10,['rowA','rowB'],'Buste penché dos plat, tire la kettlebell vers la hanche, coude près du corps. 2 côtés.','kb'],
 ['farmers-carry','Farmers carry','kettlebell','m',100,['carA','carB'],'Marche rapide, kettlebells le long du corps, épaules basses et gainage serré.','kb']
];
const MV={};MVL.forEach(([id,nom,grp,u,def,po,tip,eq])=>MV[id]={id,nom,grp,u,def,po,tip,eq});

/* ---------- séances ---------- */
const R=(dist,note)=>({k:'run',dist,note});
const X=(n,ex,charge)=>({k:'reps',n,ex,charge});
const D=(dist,ex,charge)=>({k:'dist',dist,ex,charge});
const T=(sec,ex)=>({k:'time',sec,ex});
const P=sec=>({k:'rest',sec});
const E=(n,ex,charge)=>({k:'emom',sec:60,n,ex,charge});
const TIMED={time:1,rest:1,emom:1};
const CATS={hybride:['Hybride','#5584e0'],hyrox:['Hyrox','#0c0c11'],ppg:['PPG','#89aff9','#0c0c11'],echauf:['Échauffement','#f2eee2','#0c0c11'],force:['Force','#1e376e']};
const STN=[[D(1000,'SkiErg'),'SkiErg'],[D(50,'Sled push','152 kg'),'Sled push'],[D(50,'Sled pull','103 kg'),'Sled pull'],[D(80,'broad-jumps'),'Burpee broad jumps'],[D(1000,'Rameur'),'Rameur'],[D(200,'Farmers carry','2 × 24 kg'),'Farmers carry'],[D(100,'Sandbag lunges','20 kg'),'Sandbag lunges'],[X(100,'Wall balls','6 kg'),'Wall balls']];
const sim=(idx,d)=>idx.map((j,i)=>({titre:`Station ${i+1} · ${STN[j][1]}`,etapes:[R(d),STN[j][0]]}));
const tri=(a,b,c)=>[10,20,30].map((n,i)=>({titre:`Tour ${i+1}`,etapes:[X(n,a),X(n,b),X(n,c)]}));
const hsm=d=>[[X(80,'mountain-climbers'),'SkiErg'],[X(40,'squats-sautes'),'Sled push'],[X(30,'pompes'),'Sled pull'],[D(80,'broad-jumps'),'Burpee broad jumps'],[X(60,'jack-knives'),'Rameur'],[T(120,'chaise'),'Farmers carry'],[D(100,'fentes'),'Sandbag lunges'],[X(100,'squats'),'Wall balls']].map(([s,n],i)=>({titre:`Station ${i+1} · façon ${n}`,etapes:[R(d),s]}));
const one=(blocs)=>[{nom:'Standard',blocs}];
const SB='Sans matériel';
const BANK=[
 {id:'double-600',titre:'Double 600',cat:'hybride',format:'2 tours pour le temps',duree:"25–30'",wu:"5–10' d'échauffement",mat:SB,desc:'Course et poids du corps : 4 × 600 m et 300 répétitions au total.',
  variantes:one([{titre:'Pour le temps',rep:2,etapes:[R(600),X(30,'burpees'),X(30,'fentes'),X(30,'jack-knives'),R(600),X(30,'mountain-climbers'),X(30,'squats')]}])},
 {id:'quatre-600',titre:'Quatre 600',cat:'hybride',format:'4 tours pour le temps',duree:"25'",wu:"5–10' d'échauffement",mat:SB,desc:'Un 600 m puis un circuit court jambes et haut du corps, quatre fois.',
  variantes:one([{titre:'Tour',rep:4,etapes:[R(600),X(20,'squats'),X(10,'pompes'),X(20,'fentes'),X(10,'burpees')]}])},
 {id:'cinq-600',titre:'Cinq 600',cat:'hybride',format:'5 tours pour le temps',duree:"30'",wu:"5–10' d'échauffement",mat:SB,desc:'Cinq tours de 600 m et 60 répétitions : régularité avant tout.',
  variantes:one([{titre:'Tour',rep:5,etapes:[R(600),X(15,'burpees'),X(15,'jack-knives'),X(15,'squats'),X(15,'pompes')]}])},
 {id:'abdos-600',titre:'Abdos puis 600',cat:'hybride',format:'4 tours pour le temps',duree:"25'",wu:"5–10' d'échauffement",mat:SB,desc:'Gainage et burpees avant de courir : on part en course sur un corps déjà fatigué.',
  variantes:one([{titre:'Tour',rep:4,etapes:[X(20,'jack-knives'),X(20,'pont-fessier'),X(20,'burpees'),R(600)]}])},
 {id:'emom-20-pdc',titre:'EMOM 20 poids du corps',cat:'ppg',format:'Chaque minute, 20 minutes',duree:"20'",wu:"5–10' d'échauffement",mat:SB,desc:'Cinq minutes différentes, quatre fois. Fais les répétitions, récupère jusqu\'à la minute suivante.',
  variantes:one([{titre:'Tour',rep:4,etapes:[E(30,'jumping-jacks'),E(10,'burpees'),E(10,'sit-ups'),E(10,'burpees'),E(10,'pompes')]}])},
 {id:'emom-gainage',titre:'EMOM gainage',cat:'ppg',format:'Chaque minute, 20 minutes',duree:"20'",wu:'Échauffement A',mat:SB,desc:'Gainage statique et dynamique à la minute. Pour les planches, tiens 40 s puis récupère.',
  variantes:one([{titre:'Tour',rep:4,etapes:[E('40 s','planche'),E('40 s','planche-lat','gauche'),E('40 s','planche-lat','droite'),E(20,'jack-knives'),E('2 × 10','sdt-unipodal')]}])},
 {id:'renfo-lent',titre:'Renfo tempo lent',cat:'ppg',format:'4 tours, tempo lent',duree:"25'",wu:"5–10' d'échauffement",mat:'Une chaise',desc:'Mouvements contrôlés, descente lente : la qualité prime sur la vitesse.',
  variantes:one([{titre:'Tour',rep:4,etapes:[X(15,'superman'),X('2 × 15','dips'),X(15,'jack-knives'),X(10,'burpees'),X('2 × 10','fentes'),P(30)]}])},
 {id:'gainage-lent',titre:'Gainage tempo lent',cat:'ppg',format:'4 tours, tempo lent',duree:"20'",wu:'Échauffement A',mat:SB,desc:'Rotation et sangle abdominale, sans précipitation.',
  variantes:one([{titre:'Tour',rep:4,etapes:[X('2 × 10','genou-coude'),X('2 × 10','planche-lat-twist'),X('2 × 10','releve-jambes'),X(20,'crunch'),P(20)]}])},
 {id:'mobilite-gainage',titre:'Mobilité + gainage',cat:'ppg',format:'Échauffement + 4 tours',duree:"30'",wu:'Inclus',mat:SB,desc:'Routine de mobilité complète puis quatre tours de gainage et haut du corps.',
  variantes:one([{titre:'Échauffement',etapes:[X(10,'chien-cobra'),X(10,'chat-vache'),X('2 × 10','fente-rotation'),X(15,'pompes'),X('2 × 10','world-greatest')]},{titre:'Tour',rep:4,etapes:[X(10,'inchworm'),X(10,'releve-jambes'),X('2 × 15','planche-lat-twist'),X(10,'jack-knives')]}])},
 {id:'triade',titre:'Triade',cat:'ppg',format:'3 tours, 10-20-30',duree:"15–25'",wu:"5' d'échauffement",mat:SB,desc:'Trois exercices, trois tours qui montent en répétitions. Choisis la version selon la journée.',
  variantes:[{nom:'Endurance',blocs:tri('sprawls','mountain-climbers','montees-genoux')},{nom:'Standard',blocs:tri('burpees','mountain-climbers','jumping-jacks')},{nom:'Force',blocs:tri('squats-sautes','froggers','tuck-jumps')}]},
 {id:'pieds-jambes',titre:'Pieds et jambes',cat:'ppg',format:'3 tours',duree:"20'",wu:"5' de footing",mat:SB,desc:'Pliométrie et renforcement du bas de jambe : réactivité au sol et solidité des mollets.',
  variantes:one([{titre:'Tour',rep:3,etapes:[X(20,'squats-sautes'),X(20,'fentes-sautees'),T(30,'montees-genoux'),X(20,'mollets'),T(45,'chaise'),P(60)]}])},
 {id:'gainage-coureur',titre:'Gainage coureur',cat:'ppg',format:'3 tours',duree:"18'",wu:'Mobilité hanches',mat:SB,desc:'Tronc et hanches stables pour garder une bonne posture en fin de course.',
  variantes:one([{titre:'Tour',rep:3,etapes:[T(45,'planche'),T(30,'planche-lat'),T(30,'planche-lat'),X(20,'dead-bug'),X(15,'pont-fessier'),P(60)]}])},
 {id:'hyrox-maison',titre:'Hyrox sans matériel',cat:'hyrox',format:'8 × (course + station)',duree:"40–75'",wu:"10' d'échauffement",mat:SB,desc:'Chaque station Hyrox remplacée par un exercice au poids du corps qui sollicite les mêmes muscles.',
  variantes:[{nom:'1 km',blocs:hsm(1000)},{nom:'500 m',blocs:hsm(500)}]},
 {id:'hyrox-complete',eq:['salle'],titre:'Simulation Hyrox',cat:'hyrox',format:'8 × (1 km + station)',duree:"70–100'",wu:"15' d'échauffement",mat:'Salle équipée',desc:'La course complète dans l\'ordre officiel des stations, pour caler allures et transitions.',
  variantes:[{nom:'Complète',blocs:sim([0,1,2,3,4,5,6,7],1000)},{nom:'Demi',blocs:sim([0,3,4,7],1000)}]},
 {id:'kb-run',titre:'Kettlebell et 400',cat:'hybride',format:'4 tours pour le temps',duree:"30'",wu:"10' d'échauffement",mat:'Une kettlebell',desc:'Course courte et kettlebell en enchaînement, avec un portage pour finir chaque tour.',
  variantes:one([{titre:'Tour',rep:4,etapes:[R(400),X(20,'kb-swing'),X(15,'goblet-squat'),D(100,'farmers-carry'),X(10,'burpees')]}])},
 {id:'emom-kb',titre:'EMOM kettlebell',cat:'ppg',format:'Chaque minute, 16 minutes',duree:"16'",wu:"5–10' d'échauffement",mat:'Une kettlebell',desc:'Quatre mouvements de kettlebell à la minute, quatre fois.',
  variantes:one([{titre:'Tour',rep:4,etapes:[E(15,'kb-swing'),E(12,'goblet-squat'),E('2 × 10','kb-rowing'),E(10,'kb-thruster')]}])},
 {id:'echauf-a',titre:'Échauffement A',cat:'echauf',format:'1 tour',duree:"6–8'",wu:'—',mat:SB,desc:'Mobilité colonne, hanches et épaules avant une séance.',
  variantes:one([{titre:'Routine',etapes:[X(10,'chien-cobra'),X(10,'chat-vache'),X('2 × 10','fente-rotation'),X('2 × 10','standing-scale'),X(5,'inchworm'),X('2 × 10','world-greatest')]}])},
 {id:'echauf-b',titre:'Échauffement B',cat:'echauf',format:'1 tour',duree:"6–8'",wu:'—',mat:SB,desc:'Épaules et chaîne postérieure, avec activation des abdos.',
  variantes:one([{titre:'Routine',etapes:[X('2 × 10','moulinets'),X(10,'chien-cobra'),X(10,'inchworm'),X('2 × 10','world-greatest'),X(10,'jack-knives')]}])},
 {id:'echauf-c',titre:'Échauffement C',cat:'echauf',format:'1 tour',duree:"5–7'",wu:'—',mat:SB,desc:'Version courte orientée jambes.',
  variantes:one([{titre:'Routine',etapes:[X('2 × 10','moulinets'),X(10,'chien-cobra'),X(10,'squats'),X(10,'jack-knives'),X('2 × 10','fentes-arriere')]}])},
 {id:'bench',eq:['barre'],titre:'Développé couché',cat:'force',format:'Montée + 5 séries',duree:"25'",wu:'Épaules et coiffe',mat:'Barre, banc',desc:'Montée en charge progressive puis 5 séries lourdes avec 2 minutes de récupération.',
  variantes:one([{titre:'Montée en charge',etapes:[X(6,'Développé couché','38 kg'),P(60),X(4,'Développé couché','48 kg'),P(120)]},{titre:'Série',rep:5,etapes:[X(10,'Développé couché','54 kg'),P(120)]}])}
];

const km=m=>m>=1000?String(m/1000).replace('.',',')+' km':m+' m';
const dur=s=>s<60?s+' s':(s%60?Math.floor(s/60)+"'"+String(s%60).padStart(2,'0'):s/60+"'");
const clock=ms=>{const s=Math.max(0,Math.floor(ms/1000));const h=Math.floor(s/3600),m=Math.floor(s/60)%60,ss=s%60;return(h?h+':'+String(m).padStart(2,'0'):String(m).padStart(2,'0'))+':'+String(ss).padStart(2,'0')};
const exName=x=>MV[x]?.nom||x;
function lbl(st){
 const c=st.charge?' · '+st.charge:'',nm=exName(st.ex);
 if(st.k==='run')return{q:km(st.dist),ex:'Course'+(st.note?' · '+st.note:''),m:'course'};
 if(st.k==='dist')return{q:km(st.dist),ex:nm+c,m:st.ex};
 if(st.k==='time')return{q:dur(st.sec),ex:nm+c,m:st.ex};
 if(st.k==='rest')return{q:dur(st.sec),ex:'Repos'};
 if(st.k==='emom')return{q:st.n,ex:nm+c,m:st.ex};
 return{q:st.n,ex:nm+c,m:st.ex};
}
function expand(s,vi){
 const out=[];
 for(const b of s.variantes[vi].blocs){const n=b.rep||1;for(let r=1;r<=n;r++)for(const st of b.etapes)out.push({...st,grp:n>1?`${b.titre} ${r}/${n}`:b.titre})}
 return out;
}
