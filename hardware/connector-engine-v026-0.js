// Universal connector validation, independent of Three.js and component models.
export const connectorTypes=['fan-pwm4','fan-dc3','atx24','eps8','pcie6','pcie8','12v-2x6','sata-power','sata-data','usb2','usb3','usb-c-header','hd-audio','front-panel','rgb12v','argb5v'];
const vec=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
export function validateAnchor(a){return !!(a&&typeof a.id==='string'&&a.id.trim()&&connectorTypes.includes(a.type)&&vec(a.position,3)&&vec(a.quaternion,4)&&Math.abs(Math.hypot(...a.quaternion)-1)<.001&&Number.isFinite(a.voltage)&&a.voltage>=0&&Number.isFinite(a.maxCurrent)&&a.maxCurrent>=0&&['plug','socket'].includes(a.gender))}
export function checkConnection(plug,port,ctx={}){
 if(!validateAnchor(plug)||!validateAnchor(port)||!plug.verified||!port.verified)return {ok:false,reason:'Anschluss nicht verifiziert'};
 if(plug.gender!=='plug'||port.gender!=='socket')return {ok:false,reason:'Stecker/Buchse unpassend'};
 if(!Array.isArray(plug.allowedTargets)||!plug.allowedTargets.includes(port.id))return {ok:false,reason:'Anschluss nicht freigegeben'};
 if(plug.type!==port.type&&!(plug.type==='fan-dc3'&&port.type==='fan-pwm4'&&port.acceptsDC===true))return {ok:false,reason:'Steckertyp unpassend'};
 if(plug.voltage!==port.voltage||!Number.isFinite(plug.current)||plug.current<0||plug.current>port.maxCurrent)return {ok:false,reason:'Elektrische Daten unpassend'};
 if(ctx.occupied?.includes(port.id))return {ok:false,reason:'Anschluss belegt'};
 if(!Number.isFinite(ctx.routeLengthMm)||!Number.isFinite(plug.lengthMm)||ctx.routeLengthMm>plug.lengthMm)return {ok:false,reason:'Kabellänge nicht ausreichend oder ungeprüft'};
 if(!Number.isFinite(ctx.distanceMm)||!Number.isFinite(plug.snapMm)||ctx.distanceMm>plug.snapMm||!Number.isFinite(ctx.angleDeg)||!Number.isFinite(plug.angleDeg)||ctx.angleDeg>plug.angleDeg)return {ok:false,reason:'Stecker ausrichten'};
 if(ctx.collision!==false)return {ok:false,reason:'Kollision nicht ausgeschlossen'};
 return {ok:true,reason:'Verbindung zulässig'};
}
export function validateProfile(p){const errors=[];if(!p||p.schemaVersion!==1)errors.push('Profilformat');if(!p?.componentId||!p?.name||!p?.asset)errors.push('Modell fehlt');if(!p?.source||!p?.license)errors.push('Quelle/Lizenz fehlt');if(!Array.isArray(p?.anchors)||p.anchors.some(a=>!validateAnchor(a)))errors.push('Anker ungültig');if(new Set((p?.anchors||[]).map(a=>a.id)).size!==(p?.anchors||[]).length)errors.push('Anker-ID doppelt');return errors;}
