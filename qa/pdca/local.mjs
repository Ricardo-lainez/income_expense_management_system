import path from 'node:path';
import fs from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import express from '../../backend/node_modules/express/index.js';
import mongoose from '../../backend/node_modules/mongoose/index.js';
import {MongoMemoryServer} from '../../backend/node_modules/mongodb-memory-server/index.js';
export const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export const evidence=path.join(root,'outputs/01a14070-2f40-7222-a919-e930e5b34abc/evidencias');
export async function start(version,port=0) {
  if(!['antes','despues'].includes(version))throw new Error('Version invalida');
  process.env.JWT_SECRET='pdca-local-synthetic-key-not-production';
  process.env.JWT_EXPIRE='1d';process.env.NODE_ENV='test';process.env.BCRYPT_ROUNDS='4';
  const load=(file)=>import(pathToFileURL(path.join(root,'tmp/pdca-pilot',version,'backend/src',file)).href);
  const [{default:routes},{default:authRoutes},{default:service,ensureDefaultCategoriesForUser:seed},
    {default:Category},{default:auth},{resetAllUserData:reset},{errorHandler},{generateToken}]=await Promise.all([
    load('routes/categoryRoutes.js'),load('routes/authRoutes.js'),load('services/categoryService.js'),
    load('models/Category.js'),load('services/authService.js'),load('services/userDataService.js'),
    load('middlewares/errorHandler.js'),load('utils/authUtils.js')]);
  const binary=path.join(root,'backend/node_modules/.cache/mongodb-memory-server/mongod-x64-win32-8.2.6.exe');
  let binaryOptions={};try {await fs.access(binary);binaryOptions={systemBinary:binary};}catch{}
  const mongo=await MongoMemoryServer.create({binary:binaryOptions});
  await mongoose.connect(mongo.getUri());
  await Category.init();
  const app=express();app.use(express.json());app.use('/api/auth',authRoutes);app.use('/api/categories',routes);app.use(errorHandler);
  const server=app.listen(port,'127.0.0.1');await new Promise(r=>server.once('listening',r));
  const url=`http://127.0.0.1:${server.address().port}`;
  return {mongoose,Category,service,seed,auth,reset,generateToken,url,
    async close(){mongoose.set('debug',false);await new Promise(r=>server.close(r));await mongoose.disconnect();await mongo.stop();}};
}
export async function fixture(ctx,n=1) {
  const result=await ctx.auth.registerUser({name:`Usuario PDCA ${n}`,email:`pdca${n}@example.test`,password:'PdcaLocal123!'});
  return {id:result.user.userId,token:result.token};
}
export async function get(ctx,user,filter='expense') {
  const response=await fetch(`${ctx.url}/api/categories${filter===null?'':`?type=${filter}`}`,{headers:{Authorization:`Bearer ${user.token}`}});
  return {status:response.status,body:await response.json()};
}
