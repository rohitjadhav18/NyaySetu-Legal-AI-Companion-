const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
(async () => {
 const base='http://localhost:5000/api';
 const session=JSON.parse(fs.readFileSync(path.join(__dirname,'../.smoke-session.local'),'utf8'));
 const login=await fetch(base+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(session)}).then(r=>r.json());
 for(const [file,type] of [['sample.pdf','application/pdf'],['sample.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document'],['sample.png','image/png']]){
  const form=new FormData();form.append('document',new Blob([fs.readFileSync(path.join(__dirname,'fixtures',file))],{type}),file);
  const r=await fetch(base+'/upload/document',{method:'POST',headers:{Authorization:'Bearer '+login.token},body:form,signal:AbortSignal.timeout(90000)});const d=await r.json();
  assert.equal(r.status,200,file+': '+d.message);assert.ok(d.analysis?.length>50);console.log('PASS upload',file,'analysis characters',d.analysis.length);
 }
 const invalid=new FormData();invalid.append('document',new Blob(['not a PDF'],{type:'application/pdf'}),'broken.pdf');
 const broken=await fetch(base+'/upload/document',{method:'POST',body:invalid});assert.equal(broken.status,422);console.log('PASS corrupt PDF → 422');
 const ai=await fetch(base+'/legal/search?q=doctrine%20of%20promissory%20estoppel',{signal:AbortSignal.timeout(90000)});const d=await ai.json();assert.equal(ai.status,200,d.message);assert.ok(d.terms.length);console.log('PASS AI dictionary fallback');
})().catch(e=>{console.error(e.message);process.exitCode=1});
