import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {start,fixture,get} from './local.mjs';
let ctx,a,b;before(async()=>{ctx=await start('despues');a=await fixture(ctx,101);b=await fixture(ctx,102);});
after(async()=>{if(ctx)await ctx.close();});
test('C01 Registro crea 13 categorias sin depender del GET',async()=>{
  assert.equal(await ctx.Category.countDocuments({userId:a.id}),13);
});
test('C02 Diez GET repiten contenido y orden sin escrituras',async()=>{
  const expected=(await get(ctx,a)).body.data.map(x=>x.id);
  const ops=[];ctx.mongoose.set('debug',(_,method)=>ops.push(method));
  try {for(let i=0;i<10;i++) {const r=await get(ctx,a);assert.equal(r.status,200);assert.deepEqual(r.body.data.map(x=>x.id),expected);}}
  finally{ctx.mongoose.set('debug',false);}
  assert.equal(ops.filter(x=>x==='updateOne').length,0);
  assert.equal(ops.filter(x=>x==='find').length,10);
});
test('C03 Filtros retornan 8 gastos y 5 ingresos ordenados por MongoDB',async()=>{
  for(const [type,count] of [['expense',8],['income',5]]) {
    const r=await get(ctx,a,type);assert.equal(r.body.data.length,count);assert.ok(r.body.data.every(x=>x.type===type));
    const expected=await ctx.Category.find({userId:a.id,type}).sort({type:1,name:1});
    assert.deepEqual(r.body.data.map(x=>x.id),expected.map(x=>x.id));
  }
});
test('C04 Restablecer restaura 13 categorias y conserva las del otro usuario',async()=>{
  const before=await ctx.Category.find({userId:b.id}).sort({_id:1});
  await ctx.reset(a.id);assert.equal(await ctx.Category.countDocuments({userId:a.id}),13);
  const after=await ctx.Category.find({userId:b.id}).sort({_id:1});
  assert.deepEqual(after.map(x=>x.id),before.map(x=>x.id));
});
test('C05 JWT aisla cuentas y token invalido recibe 401',async()=>{
  const r=await get(ctx,a);assert.ok(r.body.data.every(x=>x.userId===a.id));
  const invalid=await get(ctx,{token:'token-invalido'});assert.equal(invalid.status,401);
});
test('C06 Cuenta antigua vacia se inicializa una vez fuera del GET',async()=>{
  const id=new ctx.mongoose.Types.ObjectId();await ctx.seed(id);await ctx.seed(id);
  assert.equal(await ctx.Category.countDocuments({userId:id}),13);
  assert.equal((await ctx.service.getUserCategories(id)).length,13);
});
test('C07 Filtro invalido rechaza 400 sin consultar ni escribir',async()=>{
  const ops=[];ctx.mongoose.set('debug',(_,method)=>ops.push(method));let r;
  try {r=await get(ctx,a,'invalid');}finally{ctx.mongoose.set('debug',false);}
  assert.equal(r.status,400);assert.equal(ops.length,0);
});
test('C08 El listado no recrea una categoria eliminada por el usuario',async()=>{
  const chosen=await ctx.Category.findOne({userId:a.id,name:'Alimentación'});
  await ctx.service.deleteCategory(chosen.id,a.id);
  const r=await get(ctx,a);assert.ok(!r.body.data.some(x=>x.name==='Alimentación'));
});
