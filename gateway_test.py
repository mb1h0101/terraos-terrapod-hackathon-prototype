import json, urllib.request

base='http://127.0.0.1:4180'
page=urllib.request.urlopen(base+'/').read().decode()
assert 'Field map & route' in page and 'Live operations' in page and 'Field & missions' in page and 'System & records' in page and 'Verified telemetry trend' in page and '/api/v1/sites' in page

req=urllib.request.Request(base+'/api/v1/telemetry',data=json.dumps({'robotId':'TERRAPOD-QA','battery':82,'activity':'Gateway verification','latitude':-20.23490,'longitude':57.49660,'mode':'AUTO','soilMoisture':47}).encode(),headers={'Content-Type':'application/json'},method='POST')
t=json.load(urllib.request.urlopen(req)); assert t['accepted'] and t['status']['telemetry']['latitude']==-20.23490

site={'id':'qa-site','name':'QA Survey Boundary','lat':-20.235,'lng':57.497,'zoom':18,'boundary':[[-20.235,57.497],[-20.2351,57.4972],[-20.2352,57.497]]}
req=urllib.request.Request(base+'/api/v1/sites',data=json.dumps(site).encode(),headers={'Content-Type':'application/json'},method='POST')
saved=json.load(urllib.request.urlopen(req)); assert any(x['id']=='qa-site' for x in saved)

req=urllib.request.Request(base+'/api/v1/robot/commands',data=json.dumps({'command':'return_to_base','siteId':'qa-site'}).encode(),headers={'Content-Type':'application/json'},method='POST')
c=json.load(urllib.request.urlopen(req)); assert c['accepted'] and c['site']['id']=='qa-site'
print('website-api-ok',t['status']['battery'],c['site']['name'])
