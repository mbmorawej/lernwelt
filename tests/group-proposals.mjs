import assert from 'node:assert/strict';
import {proposeGroups} from '../hardware/engine/group-proposals.js';
const shape=(index,min,max)=>({index,ids:[index%2],box:{min:{toArray:()=>min},max:{toArray:()=>max}}});
const a=shape(0,[0,0,0],[10,1,10]),b=shape(1,[2,1.1,2],[5,1.6,5]),c=shape(2,[1,0,1],[9,1,9]);
function run(shells,status='complete'){return proposeGroups({shells,report:{status,components:shells}})}
assert.equal(run([a,b]).groups[0].members[0].region,1);
assert.equal(run([b,a]).groups[0].base,0);
assert.equal(run([a,b,c]).ambiguous.length,1);
assert.equal(run([a,b,c]).groups.length,0);
assert.equal(run([a,b],'partial').groups.length,0);
assert.equal(run([a,b],'partial').status,'incomplete');
assert.equal(run([a,shape(1,[1,2,1],[6,2.1,6])]).groups.length,0);
assert.equal(run([a,shape(1,[1,.9,1],[6,1.1,6])]).groups.length,0);
assert.equal(run([a,b]).approval,false);
console.log('PASS');
