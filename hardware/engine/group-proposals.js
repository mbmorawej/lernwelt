// World-space boxes suggest candidates only. No transforms or assembly permissions.
export function proposeGroups({report,shells}){
 const out={approval:false,method:'parallel faces of world AABBs',status:'review',groups:[],ambiguous:[],splitMeshes:[],closed:shells.length};
 const byMesh=new Map();
 for(const s of shells)for(const id of s.ids){
  if(!byMesh.has(id))byMesh.set(id,[]);
  byMesh.get(id).push(s.index)
 }
 for(const [mesh,regions] of byMesh)if(regions.length>1)out.splitMeshes.push({mesh,regions});
 if(report.status!=='complete'||shells.length>512||report.degenerate||shells.length!==report.components.length){
  out.status='incomplete';return out
 }
 const shapes=shells.map(s=>{
  const lo=s.box.min.toArray(),hi=s.box.max.toArray(),size=hi.map((x,i)=>x-lo[i]);
  const axis=size.indexOf(Math.min(...size)),plane=[0,1,2].filter(i=>i!==axis);
  return {index:s.index,lo,hi,size,axis,plane,area:size[plane[0]]*size[plane[1]]}
 });
 out.regions=shapes.map(s=>({index:s.index,sizeMm:s.size.map(v=>+(v*1000).toFixed(3))}));
 const groups=new Map();
 for(const child of shapes){
  const options=[];
  for(const base of shapes){
   const k=base.axis;
   if(base.area<=child.area*1.1||child.axis!==k||base.plane.some(i=>base.size[i]<4*base.size[k]))continue;
   const gap=Math.max(child.lo[k]-base.hi[k],base.lo[k]-child.hi[k]);
   if(gap< -1e-7||gap>Math.min(base.size[k],child.size[k])*0.6)continue;
   if(base.plane.some(i=>child.lo[i]<base.lo[i]-1e-7||child.hi[i]>base.hi[i]+1e-7))continue;
   options.push({base:base.index,region:child.index,gapMm:+(gap*1000).toFixed(4),axis:'XYZ'[k]})
  }
  if(options.length>1)out.ambiguous.push({region:child.index,options});
  else if(options.length){
   const {base,...evidence}=options[0];
   if(!groups.has(base))groups.set(base,{base,members:[]});
   groups.get(base).members.push(evidence)
  }
 }
 out.groups=[...groups.values()];return out
}
