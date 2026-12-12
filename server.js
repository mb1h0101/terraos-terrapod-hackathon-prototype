const http=require('http');
const fs=require('fs');
const path=require('path');

let status={online:false,robotId:null,activity:'No telemetry received',lastCommand:null,updatedAt:null,telemetry:{}};
const commands={start_irrigation:'Start irrigation',run_crop_scan:'Run crop scan',return_to_base:'Return to base'};
function json(res,code,data){res.writeHead(code,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'});res.end(JSON.stringify(data));}
function readBody(req,done){let body='';req.on('data',d=>body+=d);req.on('end',()=>{try{done(null,body?JSON.parse(body):{});}catch(e){done(e);}});}
const app=http.createServer((req,res)=>{
  if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'});return res.end();}
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(req.method==='GET'&&pathname==='/api/v1/robot/status')return json(res,200,status);
  if(req.method==='POST'&&pathname==='/api/v1/robot/commands')return readBody(req,(err,p)=>{
    if(err)return json(res,400,{error:'Invalid JSON'});
    if(!commands[p.command])return json(res,400,{error:'Unsupported command'});
    status={...status,lastCommand:p.command,activity:'Gateway accepted: '+commands[p.command],updatedAt:new Date().toISOString()};
    json(res,202,{accepted:true,command:p.command,delivery:'Gateway accepted request. No physical robot bridge is configured in this prototype.',status});
  });
  if(req.method==='POST'&&pathname==='/api/v1/telemetry')return readBody(req,(err,telemetry)=>{
    if(err)return json(res,400,{error:'Invalid JSON'});
    const allowed={};
    ['robotId','battery','mode','activity','position','temperature','humidity','soilMoisture'].forEach(k=>{if(telemetry[k]!==undefined)allowed[k]=telemetry[k];});
    status={...status,...allowed,online:true,telemetry:allowed,updatedAt:new Date().toISOString()};
    json(res,202,{accepted:true,status});
  });
  const file=pathname==='/'?'index.html':pathname.slice(1);
  const filePath=path.join(__dirname,file);
  if(!filePath.startsWith(__dirname)||!fs.existsSync(filePath)){res.writeHead(404);return res.end('Not found');}
  res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});
  fs.createReadStream(filePath).pipe(res);
});
app.listen(process.env.PORT||4180,'0.0.0.0',()=>console.log('TerraPod gateway running'));
