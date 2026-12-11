import json, urllib.request
base='http://127.0.0.1:4180'
page=urllib.request.urlopen(base+'/').read().decode()
assert 'Universal Device Connector' in page and 'TerraPod Student Prototype' in page
req=urllib.request.Request(base+'/api/v1/telemetry',data=json.dumps({'battery':82,'activity':'Gateway verification','position':'55%','mode':'AUTO'}).encode(),headers={'Content-Type':'application/json'},method='POST')
t=json.load(urllib.request.urlopen(req)); assert t['accepted'] and t['status']['battery']==82
req=urllib.request.Request(base+'/api/v1/robot/commands',data=json.dumps({'command':'return_to_base'}).encode(),headers={'Content-Type':'application/json'},method='POST')
c=json.load(urllib.request.urlopen(req)); assert c['accepted'] and c['status']['activity']=='Returning to solar hub'
print('website-api-ok',t['status']['battery'],c['status']['activity'])
