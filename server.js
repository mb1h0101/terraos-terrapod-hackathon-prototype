const http=require('http');const fs=require('fs');const path=require('path');
const storePath=path.join(__dirname,'terrapod-history.json');
let status={online:false,robotId:null,activity:'No telemetry received',lastCommand:null,updatedAt:null,telemetry:{}};
let history=[];try{history=JSON.parse(fs.readFileSync(storePath,'utf8'));}catch(e){}
const commands={start_irrigation:'Start irrigation',run_crop_scan:'Run crop scan',return_to_base:'Return to base'};
function save(){fs.writeFileSync(storePath,JSON.stringify(history.slice(-5000),null,2));}
async function saveCloud(event){
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)return false;
  try{const r=await fetch(url+'/rest/v1/terrapod_events',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({event_type:event.type,robot_id:event.robotId||null,payload:event})});return r.ok;}catch(e){console.error('Supabase write failed',e.message);return false;}
}
function record(type,data){const event={id:Date.now()+'-'+Math.random().toString(16).slice(2),type,at:new Date().toISOString(),...data};history.push(event);save();saveCloud(event);}
function json(res,code,data){res.writeHead(code,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'});res.end(JSON.stringify(data));}
function body(req,done){let s='';req.on('data',d=>s+=d);req.on('end',()=>{try{done(null,s?JSON.parse(s):{});}catch(e){done(e);}});}
function csv(v){const keys=['at','type','robotId','activity','battery','mode','position','temperature','humidity','soilMoisture','command','result'];return [keys.join(','),...v.map(x=>keys.map(k=>'"'+String(x[k]??'').replaceAll('"','""')+'"').join(','))].join('\n');}
http.createServer((req,res)=>{if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'});return res.end();}const p=new URL(req.url,'http://x').pathname;
if(req.method==='GET'&&p==='/api/v1/robot/status')return json(res,200,status);
if(req.method==='GET'&&p==='/api/v1/history')return json(res,200,{records:history.slice(-250).reverse(),storage:process.env.SUPABASE_URL?'Supabase cloud + local recovery store':'local recovery store; set Supabase environment variables to enable cloud writes'});
if(req.method==='GET'&&p==='/api/v1/export.csv'){res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="terrapod-history.csv"','Access-Control-Allow-Origin':'*'});return res.end(csv(history));}
if(req.method==='POST'&&p==='/api/v1/robot/commands')return body(req,(e,x)=>{if(e)return json(res,400,{error:'Invalid JSON'});if(!commands[x.command])return json(res,400,{error:'Unsupported command'});const at=new Date().toISOString();status={...status,lastCommand:x.command,activity:'Gateway accepted: '+commands[x.command],updatedAt:at};record('command',{robotId:status.robotId,command:x.command,result:'Gateway accepted request; rover bridge must execute it.'});json(res,202,{accepted:true,command:x.command,delivery:'Gateway accepted request. Physical action requires the connected rover bridge.',status});});
if(req.method==='POST'&&p==='/api/v1/telemetry')return body(req,(e,x)=>{if(e)return json(res,400,{error:'Invalid JSON'});const t={};['robotId','battery','mode','activity','position','temperature','humidity','soilMoisture'].forEach(k=>{if(x[k]!==undefined)t[k]=x[k];});status={...status,...t,online:true,telemetry:t,updatedAt:new Date().toISOString()};record('telemetry',t);json(res,202,{accepted:true,status});});
const file=p==='/'?'index.html':p.slice(1),f=path.join(__dirname,file);if(!f.startsWith(__dirname)||!fs.existsSync(f)){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});fs.createReadStream(f).pipe(res);}).listen(process.env.PORT||4180,'0.0.0.0',()=>console.log('TerraPod gateway running'));