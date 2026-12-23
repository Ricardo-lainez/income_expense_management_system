import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const dir=path.join(root,'tmp/pdca-pilot');
const source=path.join(root,'backend');
const mode=process.argv[2] || 'init';
if(mode==='init') {
  for(const version of ['antes','despues']) {
    const target=path.join(dir,version,'backend');
    await fs.mkdir(target,{recursive:true});
    await fs.cp(path.join(source,'src'),path.join(target,'src'),{recursive:true});
    await fs.copyFile(path.join(source,'package.json'),path.join(target,'package.json'));
    try { await fs.symlink(path.join(source,'node_modules'),path.join(target,'node_modules'),'junction'); }
    catch(e) { if(e.code!=='EEXIST')throw e; }
  }
  console.log('Copias antes y despues preparadas. No se copian archivos .env. Backend original intacto.');
} else if(mode==='apply') {
  const target=path.join(dir,'despues/backend/src/services/categoryService.js');
  const text=await fs.readFile(target,'utf8');
  const old='async getUserCategories(userId, filters = {}) {\n    await ensureDefaultCategoriesForUser(userId);\n';
  const normalized=text.replace(/\r\n/g,'\n');
  if(!normalized.includes(old))throw new Error('La copia no coincide con el punto esperado de cambio');
  await fs.writeFile(target,normalized.replace(old,'async getUserCategories(userId, filters = {}) {\n'));
  console.log('Cambio aplicado SOLO en tmp/pdca-pilot/despues/backend: GET sin inicializacion.');
} else throw new Error('Usar init o apply');
