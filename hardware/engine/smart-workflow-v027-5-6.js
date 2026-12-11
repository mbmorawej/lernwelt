// UHEE V027.5.6: sequential, guarded diagnostic workflow, not an approval engine.
export const release='027.5.6-r1';
export async function executeSmartFlow(api){
 const log=[];const emit=(phase,state,note)=>{const entry={phase,state,note,at:new Date().toISOString()};log.push(entry);api.onEvent?.(entry)};
 const stop=(reason)=>{emit('complete','partial',reason);return {status:'partial',reason,events:log,approval:false}};
 const goodTests=s=>Array.isArray(s.tests)&&s.tests.length>0&&s.tests.every(t=>t.pass===true);
 try{
 emit('analysis','running','Modelle und Prüfdaten analysieren');
 await api.analyze();let s=api.state();
 if(!s.reportId||s.error)return stop(s.error||'Analyse nicht verfügbar');
 if(!goodTests(s))return stop('Engine-Selbsttest fehlgeschlagen oder fehlt');
 emit('analysis','done','Analyse erfasst');
 if(s.mode==='assembly'){
  if(s.incompatible){emit('case','skipped','Technische Inkompatibilität');return stop('Technische Inkompatibilität; keine automatische Reparatur')}
  if(s.canRepair&&!s.repairChoice){emit('case','running','Bekannte Diagnosevariante prüfen');await api.repair();s=api.state();if(s.error||!s.repairReady)return stop(s.error||'Gehäuse-Diagnose nicht vollständig');emit('case','done','Separate Gehäusevariante geprüft')}
  else emit('case','skipped','Keine passende automatische Gehäusevariante');
  if(s.repairReady&&!s.isolationFault){emit('shield','running','Anschlüsse in Diagnosevariante prüfen');await api.shield();s=api.state();if(s.shieldStatus!=='tested')return stop(s.shieldError||'Shield-Voraussetzungen nicht erfüllt');if(s.isolationFault)return stop('Isolationsfehler');emit('shield','done','Shield-Diagnose erfasst')}
  else emit('shield','skipped','Keine geeignete Reparaturposition oder Isolationsfehler');
 }
 emit('report','running','Prüfbericht zusammenstellen');await api.finalize();s=api.state();if(s.error||s.isolationFault)return stop(s.error||'Isolationsprüfung fehlgeschlagen');
 emit('report','done','Bericht verfügbar; keine Montagefreigabe');emit('complete','done','Prüfung beendet; offene Nachweise bleiben');
 return {status:'completed',events:log,approval:false};
 }catch(e){return stop(String(e?.message??e))}
}
export async function runSmartTests(){
 const fixture=async(overrides={},changes={})=>{let s={mode:'assembly',reportId:'fixture',tests:[{pass:true}],canRepair:true,repairChoice:null,repairReady:false,shieldStatus:null,...overrides},calls=[];
 const result=await executeSmartFlow({state:()=>s,analyze:async()=>{calls.push('analysis');Object.assign(s,changes.analysis)},repair:async()=>{calls.push('case');Object.assign(s,{repairChoice:'accepted',repairReady:true},changes.case)},shield:async()=>{calls.push('shield');Object.assign(s,{shieldStatus:'tested'},changes.shield)},finalize:async()=>{calls.push('report');Object.assign(s,changes.report)}});return {calls,result}};
 const a=await fixture(),b=await fixture({canRepair:false}),c=await fixture({}, {case:{error:'fixture repair failure'}}),d=await fixture({}, {shield:{shieldStatus:'error',shieldError:'fixture guard'}}),e=await fixture({tests:[{pass:false}]}),f=await fixture({mode:'component'}),g=await fixture({incompatible:true}),h=await fixture({}, {report:{isolationFault:true}}),i=await fixture({reportId:null});
 return [{name:'automatic sequential stages',pass:a.calls.join(',')==='analysis,case,shield,report'&&a.result.status==='completed'},{name:'unknown repair never forced',pass:b.calls.join(',')==='analysis,report'},{name:'repair failure stops and exports partial',pass:c.calls.join(',')==='analysis,case'&&c.result.status==='partial'},{name:'shield guard failure is partial',pass:d.result.status==='partial'&&d.calls.join(',')==='analysis,case,shield'},{name:'failed self-test blocks repair',pass:e.calls.join(',')==='analysis'&&e.result.status==='partial'},{name:'component mode skips assembly',pass:f.calls.join(',')==='analysis,report'},{name:'incompatible pair blocks repair',pass:g.calls.join(',')==='analysis'&&g.result.status==='partial'},{name:'isolation failure stays partial',pass:h.result.status==='partial'},{name:'absent analysis evidence stops',pass:i.result.status==='partial'},{name:'no automatic approval',pass:[a,b,c,d,e,f,g,h,i].every(x=>x.result.approval===false)}];
}
