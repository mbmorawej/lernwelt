// Diagnostic evidence only. Distances refer to model millimetres.
const distance=(p,q)=>Math.hypot(...p.map((x,i)=>x-q[i]));
const point=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
export const categories={
 support:['Auflage plausibel',0x008577,'Bohrung, Schraubenmaß und Abstandshalter vor Montage prüfen.'],
 overlap:['Überlappung gemessen',0xe32943,'Einbaulage, Öffnung und Freiraum prüfen. Messprobe ist kein Verschiebeweg.'],
 crossing:['Flächenschnitt',0xed8400,'Geschlossene Geometrie und Freiraum beider Teile prüfen.'],
 uncertain:['Ungeklärt',0x8955ce,'Kontaktflächen und Netzgrenzen einzeln prüfen.']
};
export function mounts(board,base,pose){
 const tips=base?.mounting?.components?.candidates?.filter(t=>t.role==='standoff-tip')||[],bores=board?.mounting?.bores||[];
 if(!point(pose?.translationMm)||!Array.isArray(pose.rotation)||pose.rotation.length!==3||!pose.rotation.every(point))return [];
 const world=p=>pose.rotation.map((r,i)=>pose.translationMm[i]+r.reduce((n,x,j)=>n+x*p[j],0));
 const out=[];
 for(const pair of pose.pairs||[]){
  const tip=tips[pair.target],bore=bores[pair.source];
  if(!point(tip?.positionMm)||!bore?.endpoints?.length||!bore.endpoints.every(point))continue;
  const delta=Math.min(...bore.endpoints.map(p=>distance(world(p),tip.positionMm)));
  if(delta<=.1&&tip.radiusMm>0&&Number.isFinite(tip.radiusMm))out.push({tip:tip.id,bore:bore.id,positionMm:tip.positionMm,errorMm:delta,radiusMm:tip.radiusMm})
 }
 return out
}
export function classify(a,anchors=[]){
 const results=new Map((a?.topology?.results||[]).map(t=>[t.index,t.tests||[]]));
 const shellSet=new Set(),counts={support:0,overlap:0,crossing:0,uncertain:0};
 const rows=(a?.hits||[]).map((h,i)=>{
  const tests=results.get(i)||[],samples=tests.filter(t=>t.measurement?.status==='sampled-overlap'&&t.measurement.maxSampleMm>0);
  const shells=samples.filter(t=>t.shells).map(t=>t.shells.join('/'));
  shells.forEach(s=>shellSet.add(s));
  const values=samples.map(t=>t.measurement.maxSampleMm);
  if(h.overlap?.status==='sampled-overlap'&&h.overlap.maxSampleMm>0)values.push(h.overlap.maxSampleMm);
  const mm=values.length?Math.max(...values):null;
  const vertices=(h.segmentsMm||[]).flat(),bounds=h.overlapBoundsMm;
  const plane=point(bounds?.minMm)&&point(bounds.maxMm)&&bounds.minMm.some((x,k)=>Math.abs(bounds.maxMm[k]-x)<=.01);
  const near=new Set();
  const supported=plane&&vertices.length>0&&vertices.every(p=>{
   if(!point(p))return false;
   const j=anchors.findIndex(t=>distance(p,t.positionMm)<=t.radiusMm*2.5+.1);
   if(j<0)return false;near.add(j);return true
  });
  const partial=!!(h.limitReached||h.localizationError||a.errors?.length||a.skipped?.length);
  const type=mm?'overlap':h.properCrossings>0?'crossing':supported&&!partial&&h.properCrossings===0&&tests.length&&tests.every(t=>t.measurement?.status==='zero-extent')?'support':'uncertain';
  const sites=type==='support'?[...near].map(j=>anchors[j]):[];
  const reason=mm?'Größte positive Stichprobe '+mm.toFixed(3)+' Modell-mm':type==='support'?sites.length+' passende Bohrungspositionen · ebene Berührung ohne messbare Dicke':type==='crossing'?h.properCrossings+' querende Dreieckspaare · Volumen ungeklärt':'Keine eindeutige Volumen- oder Auflageprobe';
  counts[type]++;
  return {index:i,board:h.boardMesh,base:h.caseMesh,type,reason:reason+(partial?' · unvollständig':''),suggestion:categories[type][2],sites,shells,maxSampleMm:mm,partial,approval:false}
 });
 return {rows,counts,anchors,uniquePositiveShellPairs:shellSet.size,approval:false,scope:'Original audit per pose. Endpoint tolerance 0.1 model mm, planar extent 0.01, tip neighbourhood 2.5 radii + 0.1. No screw or thread verification.'}
}
export function evidenceTests(){
 const tip={id:'a',role:'standoff-tip',positionMm:[1,0,0],radiusMm:1},pose={translationMm:[1,0,0],rotation:[[1,0,0],[0,1,0],[0,0,1]],pairs:[{source:0,target:0}]};
 const anchors=mounts({mounting:{bores:[{id:'b',endpoints:[[0,0,0]]}]}},{mounting:{components:{candidates:[tip]}}},pose);
 const hit={properCrossings:0,segmentsMm:[[[1,0,0],[1,1,0]]],overlapBoundsMm:{minMm:[1,0,0],maxMm:[1,1,1]}};
 const audit={hits:[hit,{...hit,limitReached:true},{properCrossings:2},{properCrossings:0},hit],topology:{results:[0,1,3].map(index=>({index,tests:[{measurement:index===3?{status:'sampled-overlap',maxSampleMm:1}:{status:'zero-extent'}}]}))}};
 const r=classify(audit,anchors);
 return ['support','uncertain','crossing','overlap','uncertain'].map((t,i)=>({name:'Kontaktbefund '+(i+1)+' · '+t,pass:r.rows[i].type===t&&!r.approval})).concat({name:'Keine Auflage ohne Bohrung',pass:classify(audit).counts.support===0})
}