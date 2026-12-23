import fs from 'node:fs/promises';
import path from 'node:path';
import {start,fixture,get,evidence} from './local.mjs';
const version=process.argv[2];const ctx=await start(version,5055);
const users=[];for(let i=1;i<=10;i++)users.push(await fixture(ctx,i));
const records=[];
for(const user of users){const r=await get(ctx,user);records.push({token:user.token,ids:r.body.data.map(x=>x.id).join(';')});}
await fs.mkdir(evidence,{recursive:true});
await fs.writeFile(path.join(evidence,'tokens.csv'),records.map(x=>`${x.token},${x.ids}`).join('\n')+'\n');
console.log(`READY ${version} ${ctx.url} 10 cuentas sinteticas, MongoDB temporal, sin .env`);
let stopping=false;
async function stop(){if(stopping)return;stopping=true;await ctx.close();process.exit(0);}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
process.stdin.resume();process.stdin.on('data',chunk=>{if(chunk.toString().includes('stop'))void stop();});
