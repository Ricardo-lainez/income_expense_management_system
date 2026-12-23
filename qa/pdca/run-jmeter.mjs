import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {root,evidence} from './local.mjs';
const java=process.env.PDCA_JAVA || 'C:/Program Files/Eclipse Adoptium/jdk-17.0.17.10-hotspot/bin/java.exe';
const jar=process.env.PDCA_JMETER_JAR || path.join(root,'tmp/pdca-tools/apache-jmeter-5.6.3/bin/ApacheJMeter.jar');
const versions=process.argv.slice(2);if(!versions.length)versions.push('antes','despues');
await fs.mkdir(evidence,{recursive:true});
for(const version of versions) {
  if(!['antes','despues'].includes(version))throw new Error('Version invalida');
  const server=spawn(process.execPath,['qa/pdca/server.mjs',version],{cwd:root,stdio:['pipe','pipe','pipe']});
  let output='';server.stdout.on('data',chunk=>{output+=chunk;process.stdout.write(chunk);});server.stderr.on('data',c=>process.stderr.write(c));
  try {
    await new Promise((resolve,reject)=>{const limit=setTimeout(()=>reject(new Error('Servidor no listo')),60000);const interval=setInterval(()=>{if(output.includes('READY')){clearTimeout(limit);clearInterval(interval);resolve();}else if(server.exitCode!==null){clearTimeout(limit);clearInterval(interval);reject(new Error(output));}},100);});
    const lines=(await fs.readFile(path.join(evidence,'tokens.csv'),'utf8')).trim().split('\n');
    for(const threads of [1,5,10]) {
      console.log(`Calentamiento HTTP ${version} ${threads} clientes durante 30 segundos (excluido de JTL).`);
      const end=Date.now()+30000;
      while(Date.now()<end){await Promise.all(lines.slice(0,threads).map(async line=>{const response=await fetch('http://127.0.0.1:5055/api/categories?type=expense',{headers:{Authorization:`Bearer ${line.split(',')[0]}`}});if(response.status!==200)throw new Error('Calentamiento fallo');await response.arrayBuffer();}));await new Promise(r=>setTimeout(r,100));}
      for(let repeat=1;repeat<=3;repeat++) {
        const name=`${version}_${threads}_r${repeat}`;
        const args=['-Xms128m','-Xmx512m','-jar',jar,'-n','-t','qa/pdca/categorias.jmx',`-Jthreads=${threads}`,'-Jloops=30',`-Jtokens=${path.join(evidence,'tokens.csv')}`,'-Jjmeterengine.force.system.exit=true','-l',path.join(evidence,`${name}.jtl`),'-j',path.join(evidence,`${name}_jmeter.log`)];
        try{await fs.access(path.join(evidence,`${name}.jtl`));throw new Error(`Ya existe ${name}.jtl; mover resultados antes de repetir`);}catch(e){if(e.code!=='ENOENT')throw e;}
        const command=`java -Xms128m -Xmx512m -jar "${jar}" -n -t qa/pdca/categorias.jmx -Jthreads=${threads} -Jloops=30 -Jtokens="${path.join(evidence,'tokens.csv')}" -Jjmeterengine.force.system.exit=true -l "${path.join(evidence,`${name}.jtl`)}" -j "${path.join(evidence,`${name}_jmeter.log`)}"`;
        console.log(`EJECUTANDO ${name}`);let log=`Fecha UTC: ${new Date().toISOString()}\nDirectorio: ${root}\nComando: ${command}\n\n`;
        const child=spawn(java,args,{cwd:root,stdio:['ignore','pipe','pipe']});
        for(const stream of [child.stdout,child.stderr])stream.on('data',chunk=>{log+=chunk;});
        const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',resolve);});
        log+=`\nExit code: ${code}\n`;await fs.writeFile(path.join(evidence,`${name}_comando.log`),log);
        console.log(log.split('\n').filter(x=>/summary =|Exit code|Error/.test(x)).join('\n'));
        if(code!==0)throw new Error(`JMeter fallo ${name}`);
      }
    }
  } finally {server.stdin.write('stop\n');await new Promise(resolve=>{if(server.exitCode!==null)resolve();else server.once('close',resolve);});}
}
