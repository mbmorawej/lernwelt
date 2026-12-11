// V027.4.5 – mechanical orientation checks on candidate transforms; not a collision engine.
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=a=>Math.hypot(...a),unit=a=>a.map(v=>v/norm(a));
export const transformPoint=(p,t)=>t.rotation.map((r,i)=>dot(r,p)+t.translationMm[i]);
export const transformVector=(p,t)=>t.rotation.map(r=>dot(r,p));
const corners=m=>Array.from({length:8},(_,i)=>m.minMm.map((v,j)=>i&(1<<j)?m.maxMm[j]:v));
const bounds=ps=>({minMm:[0,1,2].map(i=>Math.min(...ps.map(p=>p[i]))),maxMm:[0,1,2].map(i=>Math.max(...ps.map(p=>p[i])))});
const thinAxis=m=>m.sizeMm.indexOf(Math.min(...m.sizeMm));
const basis=(i,s=1)=>[0,1,2].map(j=>i===j?s:0);
export function inferSurfaces(board,caseReport){
 const pcb=board.meshes.filter(m=>/printed.circuit.board|\bpcb\b/i.test(m.name)).sort((a,b)=>b.sizeMm[thinAxis(b)]-a.sizeMm[thinAxis(a)])[0],tray=caseReport.meshes.find(m=>/motherboard.tray/i.test(m.name)),tips=caseReport.mounting.components.candidates.filter(a=>a.role==='standoff-tip');
 if(!pcb||!tray||!tips.length)return null;
 const bi=thinAxis(pcb),ci=thinAxis(tray),tip=tips[0].positionMm[ci],sign=Math.sign(tip-tray.centerMm[ci]);if(!sign||tips.some(a=>Math.abs(a.positionMm[ci]-tip)>.05))return null;
 const cpu=board.meshes.find(m=>/cpu.socket.housing/i.test(m.name));if(!cpu)return null;const bs=Math.sign(cpu.centerMm[bi]-pcb.centerMm[bi]);if(!bs)return null;
 return {boardAxis:bi,boardNormal:basis(bi,bs),boardContact:bs>0?pcb.minMm[bi]:pcb.maxMm[bi],caseAxis:ci,caseNormal:basis(ci,sign),caseContact:tip,pcb,tray,evidence:'Named PCB, CPU socket, tray and detected coplanar standoff faces; semantic inference'};
}
export function validatePlacement(board,caseReport,match){
 const rules=[],add=(id,state,message,data={})=>rules.push({id,state,message,...data});const t=match?.best,s=inferSurfaces(board,caseReport);
 if(!t||!s)return {version:'027.4.5',status:'unknown',rules:[{id:'inputs',state:'unknown',message:'Montagemuster oder Kontaktflächen fehlen'}],approval:false};
 const n=transformVector(s.boardNormal,t),alignment=dot(n,s.caseNormal);add('orientation',alignment>.999?'pass':'fail','Bauteilseite muss zum Innenraum zeigen',{dot:alignment,boardNormalWorld:n,caseNormal:s.caseNormal});
 const b=transformPoint(s.pcb.centerMm.map((v,i)=>i===s.boardAxis?s.boardContact:v),t),delta=b[s.caseAxis]-s.caseContact;add('contact',Math.abs(delta)<=.1?'pass':'fail','PCB-Auflageebene gegen Standoff-Ebene',{deltaMm:delta});
 const io=board.meshes.filter(m=>/rear.io.shield/i.test(m.name)),rear=caseReport.meshes.filter(m=>/steel.chassis.panels/i.test(m.name)).find(m=>Math.min(...m.sizeMm)<.02);
 if(io.length&&rear){const ri=thinAxis(rear),plane=rear.centerMm[ri],bb=bounds(io.flatMap(m=>corners(m).map(p=>transformPoint(p,t)))),gap=Math.max(bb.minMm[ri]-plane,plane-bb.maxMm[ri],0);add('rear-io-plane',gap<=1?'pass':'fail','I/O-Shield muss die Rückwandebene erreichen',{gapMm:gap,rearPlaneMm:plane,shieldBoundsMm:bb});add('rear-io-aperture','unknown','Rückwandausschnitt und Portfreigang nicht geometrisch geprüft')}else add('rear-io-plane','unknown','Rückwand oder I/O-Shield nicht erkannt');
 const slots=board.meshes.filter(m=>/pcie.*slot.*_1$/i.test(m.name)),covers=caseReport.meshes.filter(m=>/expansion.slot.covers/i.test(m.name));add('pcie','unknown','Slot- und Bracket-Ausrichtung benötigt einzelne Öffnungen',{slotCentersMm:slots.map(m=>transformPoint(m.centerMm,t)),coverBoundsMm:covers.map(m=>({minMm:m.minMm,maxMm:m.maxMm}))});
 const boardBounds=bounds(board.meshes.flatMap(m=>corners(m).map(p=>transformPoint(p,t))));const penetration=s.caseNormal[s.caseAxis]>0?s.caseContact-boardBounds.minMm[s.caseAxis]:boardBounds.maxMm[s.caseAxis]-s.caseContact;
 add('half-space',penetration>.1?'fail':'pass','Grobe Hüllkörperprüfung auf der Tray-Seite (kein Dreieckstest)',{penetrationMm:penetration});
 add('collision','unknown','Vollständige Mesh-Kollision und Einführweg nicht geprüft');
 return {version:'027.4.5',status:rules.some(r=>r.state==='fail')?'rejected':'unverified',rules,surfaces:s,approval:false,limitations:['Semantic surface inference, not general CAD recognition','AABB and plane checks only','No mirrored or rescaled geometry','No automatic mounting authorization']};
}
export function runOrientationTests(){
 const t={rotation:[[0,-1,0],[1,0,0],[0,0,1]],translationMm:[-78.04,165,21]},mesh=(name,minMm,maxMm)=>({name,minMm,maxMm,sizeMm:sub(maxMm,minMm),centerMm:minMm.map((v,i)=>(v+maxMm[i])/2)});
 const board={meshes:[mesh('Printed_circuit_board_1',[0,.61,-244],[305,2.21,0]),mesh('CPU_socket_housing',[212,2.21,-176],[260,6.21,-124]),mesh('Rear_IO_shield',[146,0,-245],[304.75,44.45,-244.6])]},c={meshes:[mesh('Motherboard_tray',[-85.8,100,-234],[-85,489,200]),mesh('Steel_chassis_panels_2',[-114,18,-235],[114,489,-235])],mounting:{components:{candidates:[{role:'standoff-tip',positionMm:[-78.65,181,-212]}]}}};const r=validatePlacement(board,c,{best:t});return [{name:'wrong normal rejected',pass:r.rules.find(x=>x.id==='orientation')?.state==='fail'},{name:'contact plane match',pass:r.rules.find(x=>x.id==='contact')?.state==='pass'},{name:'rear mismatch',pass:r.rules.find(x=>x.id==='rear-io-plane')?.state==='fail'},{name:'tray penetration',pass:r.rules.find(x=>x.id==='half-space')?.state==='fail'},{name:'no approval',pass:r.approval===false}];
}
