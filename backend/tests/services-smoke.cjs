const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
require('dotenv').config({path:path.join(__dirname,'../.env'),quiet:true});
(async()=>{
 const session=JSON.parse(fs.readFileSync(path.join(__dirname,'../.smoke-session.local'),'utf8'));
 const base='http://localhost:5000';
 const login=await fetch(base+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(session)}).then(r=>r.json());
 for(const language of ['hi','mr']){
  const r=await fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+login.token},body:JSON.stringify({message:'This is a language test. Reply with a one-line greeting.',language}),signal:AbortSignal.timeout(90000)});const d=await r.json();assert.equal(r.status,200,d.message);assert.match(d.reply,/[\u0900-\u097f]/);console.log('PASS',language,'reply contains Devanagari');
 }
 const stranger=require('jsonwebtoken').sign({id:'507f1f77bcf86cd799439011'},process.env.JWT_SECRET,{expiresIn:'1m'});
 const listed=await fetch(base+'/api/chat/threads',{headers:{Authorization:'Bearer '+login.token}}).then(r=>r.json());
 const isolated=await fetch(base+'/api/chat/threads/'+listed.threads[0].threadId,{headers:{Authorization:'Bearer '+stranger}});assert.equal(isolated.status,404);console.log('PASS cross-user thread access blocked');
 const m=require('mongoose');await m.connect(process.env.MONGO_URI);const indexes=await m.connection.db.collection('threads').indexes();assert.ok(indexes.some(i=>i.unique&&i.key.threadId===1));assert.ok(indexes.some(i=>i.key.userId===1&&i.key.updatedAt===-1));console.log('PASS Atlas unique thread and recent-history indexes');await m.disconnect();
 for(const route of ['/','/chat','/settings']){const r=await fetch(base+route);assert.equal(r.status,200);assert.match(await r.text(),/<div id="root">/);console.log('PASS production SPA',route)}
 const vite=await fetch('http://localhost:5173/api/health');assert.equal(vite.status,200);assert.equal((await vite.json()).database,true);console.log('PASS Vite same-origin API proxy');
 console.log('FINAL SERVICE CHECKS PASSED');
})().catch(e=>{console.error(e.message);process.exitCode=1});
