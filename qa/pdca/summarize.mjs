import fs from 'node:fs/promises';
import path from 'node:path';
import {evidence} from './local.mjs';
// Percentil R-6 (posicion p*(n+1)), igual al estimador Legacy de Commons Math usado por JMeter.
function percentile(values,p){const a=[...values].sort((x,y)=>x-y);const index=p*(a.length+1);if(index<=1)return a[0];if(index>=a.length)return a.at(-1);const low=Math.floor(index);return a[low-1]+(index-low)*(a[low]-a[low-1]);}
const runs=[];
for(const version of ['antes','despues'])for(const threads of [1,5,10])for(let repeat=1;repeat<=3;repeat++) {
  const name=`${version}_${threads}_r${repeat}`;
  const text=await fs.readFile(path.join(evidence,`${name}.jtl`),'utf8');
  const lines=text.trim().split(/\r?\n/);const header=lines.shift().split(',');
  const rows=lines.map(line=>Object.fromEntries(line.split(',').map((value,i)=>[header[i],value])));
  if(rows.length!==threads*30)throw new Error(`Numero de muestras inesperado ${name}`);
  const errors=rows.filter(x=>x.success!=='true'||x.responseCode!=='200').length;
  const start=Math.min(...rows.map(x=>+x.timeStamp));const end=Math.max(...rows.map(x=>+x.timeStamp + +x.elapsed));
  const elapsed=rows.map(x=>+x.elapsed);
  const log=await fs.readFile(path.join(evidence,`${name}_jmeter.log`),'utf8');
  if(/Timeout waiting for|SynchronizingTimer.*WARN|Error in script|ERROR/.test(log))throw new Error(`Revisar log de ${name}`);
  runs.push({version,threads,repeat,samples:rows.length,errors,p50:percentile(elapsed,.5),p95:percentile(elapsed,.95),mean:elapsed.reduce((a,b)=>a+b)/elapsed.length,requestsPerSecond:rows.length*1000/(end-start)});
}
const summary=[];for(const threads of [1,5,10]){
  const before=runs.filter(x=>x.version==='antes'&&x.threads===threads);const after=runs.filter(x=>x.version==='despues'&&x.threads===threads);
  const median=(rows,key)=>percentile(rows.map(x=>x[key]),.5);
  const p95Before=median(before,'p95'),p95After=median(after,'p95');
  summary.push({threads,samplesPerVersion:threads*90,p95Before,p95After,improvement:100*(p95Before-p95After)/p95Before,p50Before:median(before,'p50'),p50After:median(after,'p50'),errorsBefore:before.reduce((s,x)=>s+x.errors,0),errorsAfter:after.reduce((s,x)=>s+x.errors,0)});
}
const result={date:new Date().toISOString(),percentileEstimator:'R-6 legacy p*(n+1), interpolacion lineal; comparar con statistics.json del dashboard JMeter',runs,summary};
await fs.writeFile(path.join(evidence,'comparacion.json'),JSON.stringify(result,null,2));
await fs.writeFile(path.join(evidence,'comparacion_corridas.csv'),Object.keys(runs[0]).join(',')+'\n'+runs.map(r=>Object.values(r).join(',')).join('\n')+'\n');
console.table(summary);console.log('18 corridas completas; 2880 muestras; JTL integro sin filas descartadas.');
if(runs.some(r=>r.errors))process.exitCode=1;
