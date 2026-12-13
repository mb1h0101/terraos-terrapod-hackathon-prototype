const http=require('http');const fs=require('fs');const path=require('path');
const storePath=path.join(__dirname,'terrapod-history.json');
const sitesPath=path.join(__dirname,'terrapod-sites.json');
let status={online:false,robotId:null,activity:'No telemetry received',lastCommand:null,updatedAt:null,telemetry:{}};
let history=[];try{history=JSON.parse(fs.readFileSync(storePath,'utf8'));}catch(e){}
const defaultSites=[
  {id:'uom-reduit',name:'UoM Réduit Campus · Overview',kind:'Campus map overview',lat:-20.23490,lng:57.49660,zoom:16,boundary:[],source:'University of Mauritius, Réduit'},
  {id:'uom-north-sector',name:'UoM Réduit · North sector',kind:'Campus operational zone',lat:-20.23395,lng:57.49610,zoom:17,boundary:[],source:'TerraOS campus map zone'},
  {id:'uom-central-sector',name:'UoM Réduit · Central sector',kind:'Campus operational zone',lat:-20.23490,lng:57.49660,zoom:17,boundary:[],source:'TerraOS campus map zone'},
  {id:'uom-east-sector',name:'UoM Réduit · East sector',kind:'Campus operational zone',lat:-20.23485,lng:57.49800,zoom:17,boundary:[],source:'TerraOS campus map zone'},
  {id:'uom-south-sector',name:'UoM Réduit · South sector',kind:'Campus operational zone',lat:-20.23600,lng:57.49655,zoom:17,boundary:[],source:'TerraOS campus map zone'}
];
let sites=defaultSites;try{const saved=JSON.parse(fs.readFileSync(sitesPath,'utf8'));if(Array.isArray(saved)&&saved.length)sites=saved;}catch(e){}
const listeners=new Set();
function broadcast(event){const payload='data: '+JSON.stringify(event)+'\n\n';for(const res of listeners){try{res.write(payload)}catch(e){listeners.delete(res)}}}
const commands={start_irrigation:'Start irrigation',run_crop_scan:'Run crop scan',return_to_base:'Return to base'};
function save(){fs.writeFileSync(storePath,JSON.stringify(history.slice(-5000),null,2));}
function saveSites(){fs.writeFileSync(sitesPath,JSON.stringify(sites,null,2));}
async function saveCloud(event){
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)return false;
  try{const r=await fetch(url+'/rest/v1/terrapod_events',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({event_type:event.type,robot_id:event.robotId||null,payload:event})});return r.ok;}catch(e){console.error('Supabase write failed',e.message);return false;}
}
function record(type,data){const event={id:Date.now()+'-'+Math.random().toString(16).slice(2),type,at:new Date().toISOString(),...data};history.push(event);save();saveCloud(event);broadcast(event);}
function json(res,code,data){res.writeHead(code,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'});res.end(JSON.stringify(data));}
function body(req,done){let s='';req.on('data',d=>s+=d);req.on('end',()=>{try{done(null,s?JSON.parse(s):{});}catch(e){done(e);}});}
function csv(v){const keys=['at','type','robotId','activity','battery','mode','position','latitude','longitude','heading','temperature','humidity','soilMoisture','cameraStatus','waterLevel','command','result'];return [keys.join(','),...v.map(x=>keys.map(k=>'"'+String(x[k]??'').replaceAll('"','""')+'"').join(','))].join('\n');}
http.createServer((req,res)=>{if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'});return res.end();}const p=new URL(req.url,'http://x').pathname;
if(req.method==='GET'&&p==='/api/v1/robot/status')return json(res,200,status);
if(req.method==='GET'&&p==='/api/v1/sites')return json(res,200,sites);
if(req.method==='POST'&&p==='/api/v1/sites')return body(req,(e,x)=>{if(e)return json(res,400,{error:'Invalid JSON'});const validPoint=p=>Array.isArray(p)&&p.length===2&&Number.isFinite(+p[0])&&Number.isFinite(+p[1]);if(typeof x.id!=='string'||!x.id||typeof x.name!=='string'||!x.name.trim()||!Number.isFinite(+x.lat)||!Number.isFinite(+x.lng)||!Array.isArray(x.boundary)||x.boundary.length<3||!x.boundary.every(validPoint))return json(res,400,{error:'A site requires a name, center coordinate, and at least three valid boundary points'});const site={id:x.id.slice(0,80),name:x.name.trim().slice(0,120),kind:'Surveyed operational boundary',lat:+x.lat,lng:+x.lng,zoom:Math.min(20,Math.max(1,+x.zoom||18)),boundary:x.boundary.map(p=>[+p[0],+p[1]]),source:'Drawn in TerraOS map',createdAt:new Date().toISOString()};sites=sites.filter(s=>s.id!==site.id).concat(site);saveSites();record('site_boundary_saved',{siteId:site.id,activity:'Saved mapped field boundary: '+site.name});return json(res,201,sites);});
if(req.method==='GET'&&p==='/api/v1/history'){const from=new URL(req.url,'http://x').searchParams.get('from'),to=new URL(req.url,'http://x').searchParams.get('to');let records=history;if(from)records=records.filter(x=>x.at>=from);if(to)records=records.filter(x=>x.at<=to+'T23:59:59.999Z');return json(res,200,{records:records.slice(-250).reverse(),storage:process.env.SUPABASE_URL?'Supabase cloud + local recovery store':'local recovery store; set Supabase environment variables to enable cloud writes'});}
if(req.method==='GET'&&p==='/api/v1/stream'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive','Access-Control-Allow-Origin':'*'});res.write('data: '+JSON.stringify({type:'connected',at:new Date().toISOString()})+'\n\n');listeners.add(res);req.on('close',()=>listeners.delete(res));return;}
if(req.method==='GET'&&p==='/api/v1/export.csv'){res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="terrapod-history.csv"','Access-Control-Allow-Origin':'*'});return res.end(csv(history));}
if(req.method==='POST'&&p==='/api/v1/robot/commands')return body(req,(e,x)=>{if(e)return json(res,400,{error:'Invalid JSON'});if(!commands[x.command])return json(res,400,{error:'Unsupported command'});const at=new Date().toISOString();const site=sites.find(s=>s.id===x.siteId);status={...status,lastCommand:x.command,activity:'Gateway accepted: '+commands[x.command],updatedAt:at};record('command',{robotId:status.robotId,command:x.command,siteId:site?.id||null,activity:site?'Site: '+site.name:null,result:'Gateway accepted request; rover bridge must execute it.'});json(res,202,{accepted:true,command:x.command,site:site?{id:site.id,name:site.name}:null,delivery:'Gateway accepted request. Physical action requires the connected rover bridge.',status});});
if(req.method==='POST'&&p==='/api/v1/telemetry')return body(req,(e,x)=>{if(e)return json(res,400,{error:'Invalid JSON'});const t={};['robotId','battery','mode','activity','position','latitude','longitude','heading','temperature','humidity','soilMoisture','cameraStatus','waterLevel'].forEach(k=>{if(x[k]!==undefined)t[k]=x[k];});status={...status,...t,online:true,telemetry:t,updatedAt:new Date().toISOString()};record('telemetry',t);json(res,202,{accepted:true,status});});
const file=p==='/'?'index.html':p.slice(1),f=path.join(__dirname,file);if(!f.startsWith(__dirname)||!fs.existsSync(f)){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});fs.createReadStream(f).pipe(res);}).listen(process.env.PORT||4180,'0.0.0.0',()=>console.log('TerraPod gateway running'));
