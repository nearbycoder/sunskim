"""Build the published SUNSKIM evidence from the test outputs, without raw logs.

Run from a checkout with VerifyBatch.ps1, CheckWindows.ps1 and pilot results.
The input logs stay local. Only allowlisted measurements and screenshots leave
the test folders. See Verification.md for invocation and test boundaries.
"""
import argparse
import csv
from hashlib import sha256
import io
import json
from pathlib import Path
import re
import statistics

from PIL import Image

OUT = Path(__file__).resolve().parent
QA = OUT.parent
ROOT = QA.parent
LOGS = ROOT/'BuildLogs'
LAYOUTS = dict(Main=(1920,1080), Tall=(900,1600), Ultra=(2560,1080),
               Narrow=(800,1728), Standard=(1440,1080), Square=(1080,1080), Slate=(1080,1440))
STYLES = {1:'mixed', 5:'wheels', 9:'boots', 11:'freight', 14:'boots', 15:'wheels',
          22:'mixed', 29:'boots', 34:'freight', 43:'freight', 54:'wheels', 73:'mixed'}


def check(ok, message):
    if not ok:
        raise ValueError(message)


def read(path):
    data = path.read_bytes()
    return data.decode('utf-16' if data.startswith(b'\xff\xfe') else 'utf-8-sig', errors='replace').replace('\r\n','\n')


def emit(name, value):
    (OUT/name).write_text(value.rstrip()+'\n', encoding='utf8', newline='\n')


def table(name, rows):
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=list(rows[0]), lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
    emit(name, buf.getvalue())


def extract(pattern, text):
    match = re.search(pattern, text)
    check(match, 'Missing test record '+pattern)
    return match.groups()


def log(name, suffix='.log'):
    text = read(LOGS/(name+suffix))
    if suffix == '.log':
        check('SUNTEST END failures=0' in text and 'SUNTEST FAIL' not in text, 'Incomplete run '+name)
    return text


def picture(path, name, limit=1440):
    with Image.open(path) as img:
        img = img.convert('RGB')
        img.thumbnail((limit,limit),Image.Resampling.LANCZOS)
        img.save(OUT/(name+'.webp'), quality=91, method=5)


def screens(prefix, edition=''):
    layout_rows, checks = [], []
    for label,(width,height) in LAYOUTS.items():
        run = prefix+label
        text = log(run)
        passed = re.findall('SUNTEST PASS (.*)', text)
        check(len(passed) >= 154 and (not checks or checks == passed), 'Different checks in '+run)
        checks = passed
        check('SUNTEST ROUTES clear=1 gates=72 laps=42 rigs=7' in text, 'Missing route coverage')
        check('SUNTEST tuning tracks=12 ranks=2304' in text, 'Missing ranks')
        shots = sorted((QA/run).glob('*.png'))
        check(len(shots) == (58 if edition else 56), 'Incomplete captures '+run)
        if edition:
            check(len(passed) >= 164 and 'Four shared plans match expected ranks' in text and
                  'Touch bulk purchase spends only the quoted cost' in text, 'Missing workshop checks')
        for shot in shots:
            with Image.open(shot) as image:
                check(image.size == (width,height), 'Wrong resolution '+shot.name)
                image.verify()
        layout_rows.append(dict(run=run,width=width,height=height,passed=len(passed),failures=0,captures=len(shots)))
    table(edition+'Layouts.csv', layout_rows)
    emit(edition+'ControlsQA.txt', '\n'.join('PASS '+check for check in checks))
    keep = [('Main', ['04-Sweep','05-Xbox','06-Shop','28-Conveyor','31-PaintShop','36-Timed']),
            ('Narrow', ['08-Touch','34-RouteMap'])]
    if edition:
        keep = [('Main', ['06-LongHauls']), ('Narrow', ['06-Scouting']), ('Slate', ['06-Shop'])]
    for layout, names in keep:
        for name in names:
            picture(QA/(prefix+layout)/(name+'.png'),edition+name.split('-')[1])
    return {'checks':sum(row['passed'] for row in layout_rows),'captures':sum(row['captures'] for row in layout_rows),
            'runs':len(layout_rows),'routeLaps':42}


def campaign_summary(engine, case, periods, elapsed, **extra):
    check(len(periods)==72 and min(periods)>=300 and max(periods)<=600, 'Cadence outside 5-10 minutes '+case)
    check(elapsed>=8*3600 and abs(sum(periods)-elapsed)<2, 'Invalid duration '+case)
    return dict(engine=engine,case=case,seconds=round(elapsed,2),blueprints=72,purchased=2304,
                minMinutes=round(min(periods)/60,3),meanMinutes=round(statistics.mean(periods)/60,3),
                maxMinutes=round(max(periods)/60,3),**extra)


def native_journeys(prefix, edition=''):
    grades, summaries = [], []
    for name in ('Mixed','Boots','Sixty'):
        text = log(prefix+name)
        hz, foot = extract('SUNTEST JOURNEY input_hz=10 simulation_hz=([0-9]+) foot=([01])',text)
        periods = []
        pattern = (r'SUNTEST JOURNEY grade=(\d+) blueprint=(.+?) period=([\d.]+)s elapsed=([\d.]+)s '
                   r'active=([\d.]+)s restored=([\d.]+)% ranks=(\d+) shipped=(\d+)')
        for grade, label, period, elapsed, active, clean, ranks, sent in re.findall(pattern, text):
            periods.append(float(period))
            check(int(grade)==len(periods) and int(ranks)==int(grade)*32, 'Bad grade '+grade)
            check(float(active)>=420*int(grade)-.15, 'Insufficient active cleaning')
            grades.append(dict(run=name,grade=int(grade),blueprint=label,seconds=period,elapsed=elapsed,
                               activeSeconds=active,restoredPercent=clean,ranks=ranks,shipped=sent))
        check(float(grades[-1]['restoredPercent'])==100, 'Unfinished Unreal campaign')
        result, = extract('SUNTEST JOURNEY result (.*)',text)
        parts = dict(pair.split('=') for pair in result.split())
        check(parts['cadence']=='72/72' and parts['left']=='0' and int(parts['remote'])>0, 'Invalid result')
        summaries.append(campaign_summary('Unreal',name,periods,float(parts['simulated'][:-1]),
            activeSeconds=float(parts['active'][:-1]),simulationHz=int(hz),onFoot=bool(int(foot)),
            deliveries=int(parts['shipments']),manual=int(parts['manual']),remote=int(parts['remote'])))
    table(edition+'UnrealGrades.csv', grades)
    return summaries


def web_report(path):
    data=json.loads(read(path))
    case=data['scenario']+'-'+str(data['seed'])
    check(data['grade']==72 and data['saveCount']==12 and data['purchases']==2304, 'Incomplete '+case)
    check(data['cleared']==data['total']==data['held']+data['shipped']+data['inTransit']==18368263, 'Lost cargo '+case)
    check(data['remoteFees']>0 and data['records'][-1]['clean']==100, 'Unfinished campaign '+case)
    periods=[]
    prev=0
    for r in data['records']:
        check(r['grade']==len(periods)+1 and r['ranks']==32*r['grade'], 'Bad rank count')
        check(abs((r['time']-prev)-r['minutes']*60)<.05, 'Bad grade interval')
        periods.append(r['minutes']*60)
        prev=r['time']
    check(min(periods)>=420-.04 and abs(data['elapsed']-prev)<.1, 'Clock mismatch')
    if data['scenario']=='freight':
        check(data['beltLoads']>25 and data['stations']>10, 'Missing freight')
    summary=campaign_summary('Web',case,periods,data['elapsed'],deliveries=r['shipments'],cores=r['core'],
                             belts=data['belts'],fieldRelays=data['stations'],beltLoads=data['beltLoads'])
    return data,summary


def web_journeys(prefix):
    records,summaries=[],[]
    for seed,style in STYLES.items():
        data,summary=web_report(LOGS/f'{prefix}-{seed}.json')
        check(data['seed']==seed and data['scenario']==style, 'Unexpected pilot')
        summaries.append(summary)
        for r in data['records']:
            records.append(dict(run=summary['case'],grade=r['grade'],minutes=r['minutes'],elapsed=r['time'],
                restoredPercent=r['clean'],equipment=r['kit'],shipments=r['shipments'],
                belts=r['beltLoads'],ranks=r['ranks'],cores=r['core']))
    table('BrowserGrades.csv', records)
    return summaries


def timing(prefix, edition=''):
    series=[]
    for label,width,height in [('Fluid',1920,1080),('High',2560,1440)]:
        run=prefix+label
        text=log(run)
        frames=read(QA/run/'Timing.csv')
        rows=list(csv.DictReader(io.StringIO(frames)))
        ms=sorted(float(row['time_ms']) for row in rows)
        n=len(ms)
        check(n>40 and all(int(r['frame'])==i for i,r in enumerate(rows)), 'Missing samples')
        recorded, fps, p99, distance=extract(
            r'SUNTEST STRESS n=(\d+) .*?average_fps=([\d.]+) .*?p99=([\d.]+)ms .*?distance=([\d.]+)m',text)
        check(int(recorded)==n and abs(float(fps)-1000/statistics.mean(ms))<.015, 'Invalid timing summary')
        check(abs(float(p99)-ms[int(n*.99)])<.001, 'Invalid p99')
        check('RTX 4080' in text and 'i9-13900K' in text,'Update test hardware description')
        check(len(re.findall(r'SUNTEST STRESS .+? restored=',text))==8, 'Missing stress route')
        emit(f'{edition}Timing{height}.csv',frames)
        series.append(dict(width=width,height=height,frames=n,seconds=round(sum(ms)*.001,3),
            averageFPS=float(fps),p50ms=ms[int(n*.5)],p95ms=ms[int(n*.95)],p99ms=ms[int(n*.99)],
            maxMs=ms[-1],over16_67ms=sum(t>16.67 for t in ms),over33_34ms=sum(t>33.34 for t in ms),
            metres=float(distance)))
    return series


def network(prefix, edition='', browser=None):
    checks=[]
    for name in ['Crew','Drop','Large','Finale']:
        text=log(prefix+name,'.run.txt')
        rows=re.findall('SOLARNET (.+PASS.*)',text)
        check(rows and 'SOLARNET FAIL' not in text, name+' failed')
        checks.extend(name+' '+row for row in rows)
        if name=='Finale':
            host,=extract('HOST FINAL PASS (.*)',text)
            guest,=extract('GUEST FINAL PASS (.*)',text)
            check(host==guest, 'Final state divergence')
        elif name=='Drop':
            check('GUEST RETURN PASS' in text,'Guest did not return after host loss')
        else:
            for match in ['HOST BELT PASS','GUEST PAINT PASS','GUEST UPGRADE PASS',
                          'GUEST SELL PASS','LOGOUT PASS','GUEST LOCK PASS']:
                check(match in text,name+' missing '+match)
    check('failed join notice' in log(prefix+'Connect'),'Missing failed join')
    fleet=log(prefix+'Fleet','.run.txt')
    participants=re.findall('SOLARSCALE PASS id=([0-9]+) tank=[0-9]+ (.*)',fleet)
    check(sorted(int(i) for i,_ in participants)==list(range(1,17))
          and len({state for i,state in participants})==1,'Fleet disagreement')
    checks.append('Fleet 16 peers '+participants[0][1])
    web=read(browser or LOGS/(prefix+'Web.txt'))
    webchecks=re.findall('SUNTEST PASS (.*)',web)
    check(len(webchecks)==(4 if edition else 3) and '16 pilots' in web and 'IndexedDB' in web,
          'Web loopback failed')
    if edition:
        check('simultaneous guest orders' in web and 'stale and malformed orders rejected' in web,
              'Missing workshop loopback coverage')
    checks.extend(webchecks)
    emit(edition+'Crew.txt','\n'.join(checks))


def audio(prefix, edition=''):
    text=log(prefix+'Score')
    pieces=re.findall(r'SCORE start=\d+ at=([\d.]+) piece=(\w+) duration=([\d.]+)',text)
    check([p[1] for p in pieces]==['Starwake','Driftglass','Railglow','Umbra','Starwake'],'Score order')
    hz,seconds,peak=extract(r'SCORE hz=(\d+) channels=2 seconds=(\d+) peak=([\d.]+)',text)
    meters=read(QA/(prefix+'Score')/'Score.csv')
    check(len(meters.splitlines())==int(seconds)+1 and float(peak)<1,'Unexpected score levels')
    emit(edition+'Score.csv',meters)
    result={'sampleRate':int(hz),'channels':2,'measuredSeconds':int(seconds),'peak':float(peak),
            'cueStarts':[{'track':name,'at':float(t),'duration':float(length)} for t,name,length in pieces]}
    if edition:
        return result
    reel=log(prefix+'Reel')
    check('SUNTEST END failures=0 demo=2400' in reel,'Reel incomplete')
    check('SUNTEST MIX hz=48000 channels=2 seconds=40.000' in reel, 'Unexpected reel mix')
    stats=read(LOGS/(prefix+'ReelMeters.txt'))
    lufs=re.findall(r'I:\s+(-?[\d.]+) LUFS',stats)
    peaks=re.findall(r'Peak:\s+(-?[\d.]+) dBFS',stats)
    check(len(lufs)==2 and len(peaks)==2 and all(float(p)<0 for p in peaks),'Missing loudness readings')
    result['trailer']={'seconds':40,'frames':2400,'integratedLUFS':float(lufs[0]),'truePeakDBFS':float(peaks[0])}
    return result


def platforms(prefix, edition=''):
    cases=[]
    for label,w,h,api in [('D3D12',1920,1080,'D3D12'),('D3D11',1600,900,'D3D11'),('Tall',900,1600,'D3D12')]:
        folder=QA/(prefix+label)
        report=read(folder/'Report.txt')
        check(report.startswith('SUNSKIM 2 startup check') and 'Failures=0' in report and
              'Shipments=1' in report and 'No profile written' in report,'Bad launcher test')
        dust,credits=extract(r'Dust=(\d+)\s+Credits=(\d+)',report)
        check(int(dust)>0 and dust==credits, 'Bad delivery')
        for shot in ['Title','Sweep','Delivery','Map']:
            with Image.open(folder/(shot+'.png')) as img:
                check(img.size==(w,h), 'Launcher resolution mismatch')
                img.verify()
        cases.append({'api':api,'width':w,'height':h,'dust':int(dust),'credits':int(credits),'failures':0})
    picture(QA/(prefix+'D3D12')/'Delivery.png',edition+'Shipping')
    picture(QA/(prefix+'Tall')/'Title.png',edition+'PortraitTitle')
    if edition:
        return cases
    android=LOGS/'AndroidV2/Guest'
    for name in ['LaunchBuild02','LaunchMobileBack','LaunchXbox','LaunchStickEnd']:
        picture(android/(name+'.png'),name)
    return cases


def endurance(path, base, require_wall):
    data,summary=web_report(path)
    check(data['realtime']==require_wall and (not require_wall or data['seconds']+.01>=data['elapsed']),
          'Unverified clock')
    samples=data['samples']
    check(len(samples)>90 and data['saves']>2500, 'Missing storage snapshots')
    check(all(b['active']>=a['active'] and b['seconds']>=a['seconds'] and b['cleaned']>=a['cleaned']
              for a,b in zip(samples,samples[1:])), 'Checkpoints went backwards')
    changed=[]
    for key,want in data['inputHashes'].items():
        path=(ROOT/'Web'/key).resolve()
        check(path.is_relative_to(ROOT),'Unexpected source path')
        if sha256(path.read_bytes()).hexdigest()!=want:
            changed.append(key)
    if data.get('backend')=='IndexedDB':
        check(not changed and data['freightReads']>25 and data['finalReload'],'Incomplete IndexedDB run')
    else:
        check(set(changed)<={'src/save.js'},'Unexpected pilot change')
    picks=['started','finished','realtime','seed','scenario','seconds','elapsed','grade','total','cleared','purchases',
           'held','inTransit','shipped','saveCount','saves','peakBytes','peakExport','inputHashes','backend','credits',
           'freightReads','finalReload','transactions','writeP50ms','writeP99ms','writeMaxMs','fixtureSha256']
    summary.update({k:data[k] for k in picks if k in data})
    summary['wallSeconds']=summary.pop('seconds')
    summary['simulatedSeconds']=summary.pop('elapsed')
    summary['sourceChangesSinceStart']=changed
    if require_wall:
        cols = ['grade','minutes','time','clean','kit','shipments','beltLoads','ranks','core']
        rows = [{k:r[k] for k in cols} for r in data['records']]
        check(all(re.fullmatch('[a-zA-Z ]+',r['kit']) for r in rows), 'Bad kit name')
        table(base+'Grades.csv',rows)
    table(base+'Samples.csv',samples)
    emit(base+'.json',json.dumps(summary,indent=2))


def fields(line, columns):
    """Only allow known numeric fields into public evidence."""
    tokens = line.strip().split()
    required = columns.split()
    check(len(tokens)==len(required), 'Incomplete record')
    row = {}
    for k,token in zip(required,tokens):
        name, value = token.split('=')
        check(name==k and re.fullmatch(r'\d+(?:\.\d+)?',value),'Unexpected '+k+' value')
        row[k] = float(value) if '.' in value else int(value)
    return row


def shift_markers(text):
    levels = [fields('grade='+line, 'grade period elapsed wall active restored ranks trips lines relays')
              for line in re.findall(r'SUNTEST LIVE grade=(.*)',text)]
    samples = [fields(line,'time wall active grade cleaned saves reopens frames rssMiB')
               for line in re.findall(r'SUNTEST LIVE sample (.*)',text)]
    last = elapsed = 0
    for i,row in enumerate(levels,1):
        check(row['grade']==i and row['ranks']<=32*i+1 and row['restored']>last,'Unexpected grade')
        check(row['wall']+.25>=row['elapsed']>=row['active']>=420*i-.25,'Throughput limit')
        check(abs(row['elapsed']-elapsed-row['period'])<.003,'Grade clock mismatch')
        last,elapsed = row['restored'],row['elapsed']
    for a,b in zip(samples,samples[1:]):
        check(all(b[k]>=a[k] for k in a if k!='rssMiB'),'Checkpoint regression')
        check(299<b['time']-a['time']<301 and b['active']<=b['time']<=b['wall']+.25,
              'Missing sample or invalid clock')
    return levels,samples


def unreal_endurance(label, manual=False):
    text = log(label)
    check('SUNTEST LIVE start total=18312665 cap=16 smoke=0' in text,'Wrong test configuration')
    levels,samples = shift_markers(text)
    result, = extract('SUNTEST END failures=0 endurance=complete (.*)',text)
    final = fields(result, 'frames elapsed wall active cleaned total grades cadence ranks trips local belt remote '
                           'lines relays saves reopens tools rigs shipped carried transit polished')
    check(len(levels)==final['grades']==72 and final['ranks']==2304,'Missing grades or tuning')
    check(len(samples)>90 and 0<=final['elapsed']-samples[-1]['time']<=305,'Missing timing checkpoints')
    check(final['wall']+.25>=final['elapsed']>=final['active']>=28800,'Short shift')
    check(final['cleaned']==final['total']==18312665==levels[-1]['restored']
          and sum(final[k] for k in ['shipped','carried','transit','polished'])==final['total'],'Lost cargo')
    check(final['tools']==255 and final['rigs']==127,'Not all equipment worked')
    check(min(final[k] for k in ['local','belt','remote'])>0,'Delivery coverage')
    check(final['reopens']>=12 and final['saves']>1200,'Insufficient persistence coverage')
    periods = [row['period'] for row in levels]
    gaps = [round(row['wall']-(levels[i-1]['wall'] if i else 0),3) for i,row in enumerate(levels)]
    check(sum(300<=p<=600 for p in periods)==final['cadence'],'Cadence mismatch')
    for row,delta in zip(levels,gaps):
        row['wallInterval'] = delta
    summary = dict(engine='Unreal',resolution='960x540',frameCap=16,realtime=True,
                   **final,wallMinSeconds=min(gaps),wallMaxSeconds=max(gaps),
                   wallMeanSeconds=round(statistics.mean(gaps),3),wallWithinTarget=sum(300<=p<=600 for p in gaps),
                   minGradeSeconds=min(periods),maxGradeSeconds=max(periods),
                   minSampleMiB=min(s['rssMiB'] for s in samples),maxSampleMiB=max(s['rssMiB'] for s in samples))
    base = 'WallClockPlans' if manual else 'WallClockUnreal'
    if manual:
        plans = [fields(line,'grade priority count paid cost before after')
                 for line in re.findall(r'SUNTEST PLAN (.*)', text)]
        check(4 <= len(plans) <= 72 and plans[-1]['grade']==71 and plans[0]['grade']==0, 'Missing manual orders')
        count = 0
        for i,order in enumerate(plans):
            check(order['priority']==(i+1)%4 and order['paid']==count, 'Wrong purchase order')
            check(i==0 or order['grade']>plans[i-1]['grade'], 'Repeated manual order in the same grade')
            check(order['count']>0 and order['cost']==order['before']-order['after']>0, 'Plan cost mismatch')
            count += order['count']
        summary.update(manualOrders=len(plans),manualRanks=count,autoRanks=final['ranks']-count)
        table(base+'Purchases.csv',plans)
    table(base+'Grades.csv',levels)
    table(base+'Samples.csv',samples)
    emit(base+'.json',json.dumps(summary,indent=2))
    shots = ['Plan01','Plan02','Restored'] if manual else ['MovingDust','Shift36','Shift60','Restored']
    for name in shots:
        picture(QA/label/(name+'.png'),('Manual' if manual else 'Live')+name)
    print('PASS Unreal endurance',summary)


def rendered_endurance(path):
    data = json.loads(read(path))
    check(data['scenario']=='campaign' and data['reloaded'] and data['firstFit'], 'Incomplete WebGL campaign')
    check(data['width']==960 and data['height']==540 and data['frameCap']==30, 'Unexpected render configuration')
    check(8*3600<=data['elapsed']<=data['wall']+.25 and data['wall']<=data['processSeconds']+2,
          'Invalid wall clock')
    check(data['saves']>2000 and data['frames']>500000, 'Insufficient WebGL persistence or rendering coverage')
    check(0<data['remote'] and 0<data['loads'] and 0<data['local'] and len(set(data['gear']))==14,
          'Missing delivery or equipment')
    check(all(not v for v in data['initial'].values()), 'Expected a fresh start')
    source = data['hashes']
    expected = [*sorted((ROOT/'Web/src').glob('*.js')), *sorted((ROOT/'Campaign').glob('*.js')),
                ROOT/'Web/test/live.fixture.js']
    check({p.relative_to(ROOT).as_posix():sha256(p.read_bytes()).hexdigest() for p in expected}==source,
          'Rendered pilot used different JavaScript sources')
    check(data['releaseSha256']==sha256((ROOT/'docs/play/game.js').read_bytes()).hexdigest(),
          'Rendered pilot used a different release bundle')
    final = data['final']
    check(final['grade']==data['grades']==len(data['records'])==72 and final['done'] and final['ranks']==2304,
          'Unfinished rendered shift')
    check(final['cleaned']==18368263 and data['firstDirect']*100>=final['cleaned']*97 and final['fees']>0,
          'Early or missing remote access')
    event, = data['events']
    check(event['name']=='fit' and event['cost']==4626 and event['ranks']==3 and event['credits']==1574,
          'First shipment and plan')
    rows, samples = data['records'], data['samples']
    check(len(samples)>90 and data['elapsed']-samples[-1]['elapsed']<310, 'Missing rendered samples')
    cols = 'elapsed wall frames saves grade ranks credits trips cleaned held shipped freight fees lines relays cores slot done'.split()
    def numbers(point):
        check(all(type(point[k]) in (int,float,bool) and point[k]>=0 for k in cols), 'Non-numeric data')
        check(point['cleaned']==point['shipped']+point['held']+point['freight'], 'Lost cargo')
        return {k:point[k] for k in cols}
    trace = [numbers(p) for p in samples]
    for a,b in zip(trace,trace[1:]):
        check(299<b['elapsed']-a['elapsed']<303 and b['frames']>a['frames'] and b['wall']>a['wall'],
              'Rendered sampling gap')
        check(all(b[k]>=a[k] for k in ['saves','grade','ranks','trips','cleaned','shipped','fees','lines','relays','cores']),
              'Rendered checkpoint regressed')
    levels = []
    for i,point in enumerate(rows,1):
        row = numbers(point)
        check(row['grade']==i and row['elapsed']+.05>=420*i and row['ranks']<=32*i+1, 'Invalid rendered grade')
        for k in ['blueprint','kit']:
            check(re.fullmatch(r"[a-zA-Z][a-zA-Z0-9 .'/+&-]*", point[k]), 'Unexpected equipment name')
            row[k]=point[k]
        for k in ['seconds','wallInterval','loads','local','remote']:
            check(type(point[k]) in (int,float) and point[k]>=0, 'Unexpected measure')
            row[k]=point[k]
        check(abs(row['wall']-(levels[-1]['wall'] if levels else 0)-row['wallInterval'])<.1,
              'Inconsistent wall interval')
        levels.append(row)
    periods = [x['wallInterval'] for x in levels]
    keep = 'started finished frames saves frameCap width height elapsed wall grades reloaded local loads remote firstDirect warps peakDry releaseSha256 fixtureSha256'.split()
    summary = dict(engine='Browser WebGL 2', realtime=True, **{k:data[k] for k in keep},
                   final={k:final[k] for k in cols if k in final},firstPurchase=numbers(event),
                   firstCost=event['cost'],gear=data['gear'],wallWithinTarget=sum(300<=x<=600 for x in periods),
                   wallMinSeconds=min(periods),wallMaxSeconds=max(periods),wallMeanSeconds=round(statistics.mean(periods),3),
                   meanRenderedFps=round(data['frames']/data['wall'],3))
    table('WallClockRenderedGrades.csv',levels)
    table('WallClockRenderedSamples.csv',trace)
    emit('WallClockRendered.json',json.dumps(summary,indent=2))
    print('PASS WebGL campaign',data['frames'],'frames,',data['wall'],'seconds')


def android_update():
    # Re-read just this generated campaign's numeric history. No raw saves or
    # device logs belong in a release or the evidence directory.
    guest = LOGS/'AndroidV2'
    uploads = [('Browser', LOGS/'FleetTest.sunskim'), ('Android', guest/'ReturnedAurora.sunskim'),
               ('Browser', guest/'FleetOnWeb.sunskim')]
    rows = []
    for source,path in uploads:
        raw = path.read_bytes()
        data = json.loads(raw)
        check(data['game']=='sunskim' and data['version']==2, 'Unknown save kind')
        d = data['data']
        check(len(d['lines'])==39 and len(d['relays'])==16 and not d['packets'], 'Freight changed')
        check(d['sent']+d['load']==d['cleaned'] and d['sent']==13234392, 'Transfer lost cargo')
        check(sum(d['ranks'])==1920 and d['grade']==60 and d['trips']==226, 'Transfer changed rank')
        stats = {k:d[k] for k in ('grade','cleaned','sent','load','credits','trips','vehicle')}
        stats.update(ranks=sum(d['ranks']), cores=sum(d['found']), conveyors=len(d['lines']), relays=len(d['relays']))
        check(all(type(v) is int and v>=0 for v in stats.values()), 'Unexpected transfer statistic')
        rows.append(dict(source=source,bytes=len(raw),**stats))
    check([r['load'] for r in rows]==[0,6899,7010] and [r['vehicle'] for r in rows]==[0,6,6], 'Unexpected cargo')
    check([r['cores'] for r in rows]==[66,67,67] and [r['credits'] for r in rows]==[3737568,3750068,3750068],
          'Core collection was not preserved')
    table('AndroidTransfer.csv',rows)
    for name in ['Departing','Resume3','Settled','TapHelp','LateStill','ColdAurora']:
        picture(guest/'Guest'/('Patch'+name+'.png'),'Patch'+name)
    print('PASS Android 2.0.1 transfer', len(rows), 'states')
    for name in ['Sweep','TouchHelp','ResumePortrait','Locked','Unlock97','RemotePaid','Closing2','FinalRestored']:
        picture(guest/'Guest'/('PatchNew'+name+'.png'),'Android202'+name)


def browser_frames(paths):
    from runpy import run_path
    metrics = run_path(str(ROOT/'Web/test/frame-pacing.py'))['metrics']
    runs,stages = [],[]
    hashes = {'2.0.0':'501cea8aeb20fba578d195d63199b21e36821b9d48e08a73354a4e3f37adad85',
              '2.0.1':'06ee8fbd185d4cb287dbc9bcee0cf58ad2e458507bbba81a488078a9915b13ff',
              '2.0.2':'41366adf3c19c01cb8a703bf47978f3361c706315dd8fbc8fdb03a6746099713',
              '2.1.0':'025062f0550845f1d3483d162212b9ef3062bec6e53e01a7b520b61dd9a99d2a'}
    for index,path in enumerate(paths,1):
        data = json.loads(read(path))
        # The earliest runs predate the bundle fingerprint in frame-pacing.py.
        if re.fullmatch(r'V2PublicFrames[1-5]', path.stem):
            version = '2.0.0'
        elif re.fullmatch(r'V2Lamps[1-3]|V201GuestFrames[1-2]', path.stem):
            version = '2.0.1'
        else:
            version = next((v for v,h in hashes.items() if h == data.get('gameSha256')), None)
        check(version and ('gameSha256' not in data or hashes[version]==data['gameSha256']), 'Unrecognized game')
        if 'gameSha256' in data:
            check(data['saveSha256']=='40345b5549906c64ea23792ad2a0bcb35d1bf083c6775143fdde212c2144dde7',
                  'Unexpected benchmark fixture')
        check(data['initial']==dict(grade=60,lines=39,relays=16,restored=13234392),'Different initial route')
        check(len(data['phases'])==14 and data['initial']['grade']==60 and data['initial']['lines']>=25,
              'Incomplete fleet benchmark')
        check(len({p['tool'] for p in data['phases']})==14,'Missing equipment')
        check('RTX 4080' in data['renderer'] and 'Direct3D11' in data['renderer'], 'Update GPU description')
        intervals, resolutions = [],[]
        for p in data['phases']:
            check(p['cargo']>0 and re.fullmatch('[a-zA-Z ]+',p['tool']),'Unexpected equipment')
            check(all(type(t) is int and t>=0 for t in p['intervals']),'Invalid measurements')
            frames = metrics(p['intervals'])
            check(frames==p['metrics'],'Phase summary mismatch')
            intervals.extend(p['intervals'])
            w,h = p['bufferWidth'],p['bufferHeight']
            resolutions.append((w,h))
            stages.append(dict(run=index,version=version,gear=p['tool'],bufferWidth=w,bufferHeight=h,dust=p['cargo'],**frames))
        summary = metrics(intervals)
        check(summary==data['summary'],'Run summary mismatch')
        gpu = data.get('gpu',[])
        smallest, largest = min(resolutions),max(resolutions)
        runs.append(dict(run=index,version=version,width=data['width'],height=data['height'],
                         minEndBuffer='%dx%d'%smallest,maxEndBuffer='%dx%d'%largest,
                         baselineGpuPct=gpu[0]['percent'] if gpu else '',
                         meanGpuPct=round(statistics.mean(r['percent'] for r in gpu),1) if gpu else '',
                         **summary))
    table('BrowserFrames.csv',runs)
    table('BrowserEquipment.csv',stages)
    print('PASS',len(runs),'browser timing runs with',len(stages),'loadouts')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--supplement-only', action='store_true',
                        help='Only reduce explicitly requested runs. Preserve previously recorded 2.0 results.')
    parser.add_argument('--prefix',default='V2Launch')
    parser.add_argument('--zip-prefix',default='V2Zip')
    parser.add_argument('--web-prefix',default='radar')
    parser.add_argument('--fast',type=Path,default=LOGS/'V2LiveFast01.json')
    parser.add_argument('--mixed',type=Path)
    parser.add_argument('--freight',type=Path)
    parser.add_argument('--android-update', action='store_true', help='Compare the grade 60 mobile exports')
    parser.add_argument('--native',help='Completed SolarEndurance label')
    parser.add_argument('--plans',help='Completed Unreal -PlanShift run')
    parser.add_argument('--workshop',help='Packaged 2.1 layout and journey prefix')
    parser.add_argument('--workshop-zip',help='Shipping launcher checks for an extracted 2.1 Windows ZIP')
    parser.add_argument('--workshop-batch',help='Packaged 2.1 timing, score and network prefix')
    parser.add_argument('--workshop-loopback',type=Path,help='2.1 browser loopback report for --workshop-batch')
    parser.add_argument('--rendered',type=Path,help='Full WebGL campaign report')
    parser.add_argument('--frames',nargs='+',type=Path,help='Browser performance data in run order')
    args=parser.parse_args()
    p=args.prefix
    if bool(args.workshop_batch)!=bool(args.workshop_loopback):
        parser.error('Use --workshop-batch and --workshop-loopback together')
    if not args.supplement_only:
        report={'layouts':screens(p),'unreal':native_journeys(p),'web':web_journeys(args.web_prefix),
                'frameTime':timing(p),'audio':audio(p),'shipping':platforms(args.zip_prefix)}
        network(p)
        endurance(args.fast,'IndexedDB',False)
    if args.mixed:
        endurance(args.mixed,'WallClockMixed',True)
    if args.freight:
        endurance(args.freight,'WallClockFreight',True)
    if args.android_update:
        android_update()
    if args.native:
        unreal_endurance(args.native)
    if args.plans:
        unreal_endurance(args.plans, True)
    if args.workshop:
        updated = dict(layouts=screens(args.workshop,'Workshop'), journeys=native_journeys(args.workshop,'Workshop'))
        emit('Workshop.json',json.dumps(updated,indent=2))
    if args.workshop_zip:
        emit('WorkshopShipping.json',json.dumps(platforms(args.workshop_zip,'Workshop'),indent=2))
    if args.workshop_batch:
        prefix=args.workshop_batch
        network(prefix,'Workshop',args.workshop_loopback)
        emit('WorkshopBatch.json',json.dumps(dict(frameTime=timing(prefix,'Workshop'),
                                                   audio=audio(prefix,'Workshop')),indent=2))
    if args.rendered:
        rendered_endurance(args.rendered)
    if args.frames:
        browser_frames(args.frames)
    if args.supplement_only:
        print('PASS supplemental evidence')
        return
    emit('Results.json',json.dumps(report,indent=2))
    print('PASS',report['layouts'])
    for group in ['unreal','web']:
        runs=report[group]
        print(group,len(runs),'runs, hours',min(r['seconds'] for r in runs)/3600,max(r['seconds'] for r in runs)/3600,
              'minutes per grade',min(r['minMinutes'] for r in runs),max(r['maxMinutes'] for r in runs))
    print(report['frameTime'])


if __name__=='__main__':
    main()
