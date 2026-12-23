import fs from 'node:fs/promises';
import path from 'node:path';
import {start,fixture,get,evidence} from './local.mjs';
const version=process.argv[2];const ctx=await start(version);
try {
  const user=await fixture(ctx);await get(ctx,user);const requests=[];
  for(let i=1;i<=10;i++) {
    const ops=[];ctx.mongoose.set('debug',(_,method)=>ops.push(method));
    const r=await get(ctx,user);ctx.mongoose.set('debug',false);
    requests.push({request:i,status:r.status,categories:r.body.data.length,updateOne:ops.filter(x=>x==='updateOne').length,find:ops.filter(x=>x==='find').length,total:ops.length});
  }
  const result={date:new Date().toISOString(),version,requests};
  await fs.mkdir(evidence,{recursive:true});await fs.writeFile(path.join(evidence,`operaciones_${version}.json`),JSON.stringify(result,null,2));
  console.table(requests);console.log(`Version ${version}: ${requests.reduce((s,r)=>s+r.total,0)} operaciones para 10 GET.`);
} finally {await ctx.close();}
