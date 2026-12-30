"""Build the published SUNSKIM evidence from the test outputs, without raw logs.

Run from a checkout with VerifyBatch.ps1, CheckWindows.ps1 and pilot results.
The input logs stay local. Only allowlisted measurements and screenshots leave
the test folders. See Verification.md for invocation and test boundaries.
"""
import argparse
from collections import Counter
import csv
from datetime import datetime
from hashlib import sha256
import io
import json
import math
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


def partial_handoff(label):
    """Verify the short Development pilot from the shuttle through the next pass."""
    text = log(label)
    check('SUNTEST LIVE start total=18312665 cap=16 smoke=1' in text,'Not a partial tank test')
    trip = fields(extract(r'SUNTEST HANDOFF (.*)',text)[0],'grade load capacity trip')
    plan = fields(extract(r'SUNTEST PLAN (.*)',text)[0],'grade priority count paid cost before after')
    end = fields(extract(r'SUNTEST END failures=0 endurance=smoke (.*)',text)[0],
                 'frames elapsed wall active cleaned total grades cadence ranks trips local belt remote '
                 'lines relays saves reopens tools rigs shipped carried transit polished')
    check(trip['grade']==0 and trip['trip']==1 and 0<trip['load']<trip['capacity']==6200,
          'No partial shuttle delivery')
    _,prices = campaign_costs(end['total'])
    check(plan['paid']==0 and plan['count']>=1 and plan['before']==trip['load'] and
          plan['before']-plan['after']==plan['cost']==sum(prices[:plan['count']]),'Unexpected order')
    check(end['ranks']>=plan['count'] and end['local']>=1 and end['reopens'] and
          end['cleaned']>trip['load'] and end['shipped']>=trip['load'] and
          end['cleaned']==end['shipped']+end['carried']+end['transit'],'Failed to resume')
    emit('PartialHandoff.json',json.dumps(dict(trip=trip,plan=plan,final=end),indent=2))
    picture(QA/label/'FirstLoad.png','PartialHandoff')
    print('PASS shuttle arrival, payment, manual order and resume',trip)


def replay_handoff(label):
    """Check a copy of a stalled pilot's slot against the independently reopened save."""
    import struct
    import zlib
    text = log(label)
    trip = fields(extract(r'SUNTEST HANDOFF (.*)',text)[0],'grade load capacity trip')
    change = fields(extract(r'SUNTEST RECOVERY (.*)',text)[0],'prior cargo priorSent collected sent')
    end = fields(extract(r'SUNTEST END failures=0 endurance=recovery (.*)',text)[0],
                 'frames elapsed wall active cleaned total grades cadence ranks trips local belt remote '
                 'lines relays saves reopens tools rigs shipped carried transit polished')
    slotdir = QA/label/'SaveGames'
    before = slotdir/'SunskimTest_Handoff.sun'
    after, = [p for p in slotdir.glob('SunskimTest_*.sun') if p!=before]
    def totals(path):
        raw = path.read_bytes()
        u = lambda n: struct.unpack_from('<I',raw,n)[0]
        check(u(0)==0x32534B56 and u(4)==18312665 and u(len(raw)-4)==zlib.crc32(raw[:-4]),
              'Invalid Unreal test checkpoint')
        return dict(cleaned=u(8),cargo=u(84),grade=u(220),trips=u(228),sent=u(232),
                    ranks=sum(u(i) for i in range(244,292,4)),sha256=sha256(raw).hexdigest())
    a,b = totals(before),totals(after)
    check(0<trip['load']==a['cargo']==change['cargo']<trip['capacity'] and
          a['grade']==trip['grade'] and a['sent']==change['priorSent'] and
          a['cleaned']==change['prior']==a['sent']+a['cargo'] and
          a['trips']+1==trip['trip']<=b['trips'],'Wrong preflight totals')
    check(b['sent']-a['sent']==change['sent']>=a['cargo'] and
          b['cleaned']-a['cleaned']==change['collected']>0 and
          b['cleaned']==b['cargo']+b['sent'] and end['reopens'] and end['local'] and
          end['elapsed']>end['wall'],'No recovery or resumption on disk')
    emit('ReplayedHandoff.json',json.dumps(dict(before=a,trip=trip,change=change,after=b,
         testSeconds=end['wall']),indent=2))
    picture(QA/label/'FirstLoad.png','ReplayedHandoff')
    print('PASS replayed cargo handoff',trip,change)


def unreal_endurance(label, manual=False, solo=False):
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
    active = [round(row['active']-(levels[i-1]['active'] if i else 0),3) for i,row in enumerate(levels)]
    for row,delta,work in zip(levels,gaps,active):
        check(419.9<=work<=row['period']+.25 and delta+.25>=row['period'],'Inconsistent productive time')
        row['wallInterval'] = delta
        row['activeInterval'] = work
    samples[0]['windowFps'] = ''
    for prev,cur in zip(samples,samples[1:]):
        cur['windowFps'] = round((cur['frames']-prev['frames'])/(cur['wall']-prev['wall']),3)
        check(cur['windowFps']>0,'No rendered frames between checkpoints')
    summary = dict(engine='Unreal',resolution='960x540',frameCap=16,realtime=True,
                   **final,wallMinSeconds=min(gaps),wallMaxSeconds=max(gaps),
                   wallMeanSeconds=round(statistics.mean(gaps),3),wallWithinTarget=sum(300<=p<=600 for p in gaps),
                   activeMinSeconds=min(active),activeMaxSeconds=max(active),lastGradeWall=levels[-1]['wall'],
                   minSampleFps=min(s['windowFps'] for s in samples[1:]),
                   minGradeSeconds=min(periods),maxGradeSeconds=max(periods),
                   minSampleMiB=min(s['rssMiB'] for s in samples),maxSampleMiB=max(s['rssMiB'] for s in samples))
    base = 'WallClockPlans' if manual else 'WallClockUnreal'
    if solo:
        base += 'Solo'
    if manual:
        plans = [fields(line,'grade priority count paid cost before after')
                 for line in re.findall(r'SUNTEST PLAN (.*)', text)]
        check(4 <= len(plans) <= 72 and plans[-1]['grade']==71 and plans[0]['grade']==0, 'Missing manual orders')
        _, prices = campaign_costs(final['total'])
        count = 0
        for i,order in enumerate(plans):
            check(order['priority']==(i+1)%4 and order['paid']==count, 'Wrong purchase order')
            check(i==0 or order['grade']>plans[i-1]['grade'], 'Repeated manual order in the same grade')
            end = count+order['count']
            check(count<end<=len(prices) and order['cost']==order['before']-order['after']==sum(prices[count:end]),
                  'Plan cost mismatch')
            count += order['count']
        summary.update(manualOrders=len(plans),manualRanks=count,manualSpent=sum(prices[:count]),
                       autoRanks=final['ranks']-count,autoSpent=sum(prices[count:]))
        table(base+'Purchases.csv',plans)
    table(base+'Grades.csv',levels)
    table(base+'Samples.csv',samples)
    emit(base+'.json',json.dumps(summary,indent=2))
    shots = ['Plan01','Plan02','Restored'] if manual else ['MovingDust','Shift36','Shift60','Restored']
    prefix = ('Solo' if solo else '')+('Manual' if manual else 'Live')
    for name in shots:
        picture(QA/label/(name+'.png'),prefix+name)
    print('PASS Unreal endurance',summary)


def rendered_sources(data, touch):
    source = data['hashes']
    expected = [*sorted((ROOT/'Web/src').glob('*.js')), *sorted((ROOT/'Campaign').glob('*.js'))]
    if touch:
        expected.extend([ROOT/'Web/test/handset.fixture.js', ROOT/'Web/test/touch-pointer.js',
                         ROOT/'docs/play/game.css', ROOT/'docs/play/index.html'])
    else:
        expected.append(ROOT/'Web/test/live.fixture.js')
    check({p.relative_to(ROOT).as_posix():sha256(p.read_bytes()).hexdigest() for p in expected}==source,
          'Rendered pilot used different sources')
    check(data['releaseSha256']==sha256((ROOT/'docs/play/game.js').read_bytes()).hexdigest(),
          'Rendered pilot used a different release bundle')
    catalog = json.loads(read(ROOT/'docs/equipment.js').split('const sunskimKits=')[1].strip().removesuffix(';'))
    return [v['name'] for v in sorted(catalog['tools']+catalog['vehicles'],key=lambda obj:obj['grade'])]


def rendered_report(path, touch=False):
    data = json.loads(read(path))
    check(data['scenario']=='campaign' and data['reloaded'], 'Incomplete WebGL campaign')
    check(data['frameCap']==30, 'Unexpected frame cap')
    check(8*3600<=data['elapsed']<=data['wall']+.25 and data['wall']<=data['processSeconds']+2,
          'Invalid wall clock')
    check(data['saves']>2000 and data['frames']>500000, 'Insufficient WebGL persistence or rendering coverage')
    gear = rendered_sources(data,touch)
    check(0<data['remote'] and 0<data['loads'] and 0<data['local'] and data['gear']==gear,
          'Missing delivery or equipment')
    check(all(not v for v in data['initial'].values()), 'Expected a fresh start')
    final = data['final']
    check(final['grade']==len(data['records'])==72 and final['done'] and final['ranks']==2304,
          'Unfinished rendered shift')
    check(final['cleaned']==18368263 and data['firstDirect']*100>=final['cleaned']*97 and final['fees']>0,
          'Early or missing remote access')
    # A restored sector adds 35,000 once. At any checkpoint the unaccounted
    # balance after shipments, cores, fees and all purchases must be a whole
    # number of sector rewards. On the final sweep all six must be present.
    _, prices = campaign_costs(final['cleaned'])
    for series in (data['samples'],data['records'],data['events']):
        sectors = 0
        for point in [*series, final]:
            sent = point['sent' if touch else 'shipped']
            residual = point['credits']+sum(prices[:point['ranks']])+point['fees']-sent-point['cores']*12500
            count, remainder = divmod(residual,35000)
            check(remainder==0 and sectors<=count<=6, 'Unexplained credit change')
            sectors = count
        check(sectors==6, 'Missing sector reward')
    event = data['events'][0]
    check(event['name']=='fit' and event['cost']==4626 and event['ranks']==3 and event['cleaned']==6200
          and event['credits']==1574+12500*event['cores'],
          'First shipment and plan')
    check(re.fullmatch(r'[a-f0-9]{64}', data['fixtureSha256']), 'Invalid fixture digest')
    for key in ['started','finished']:
        check(re.fullmatch(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z',data[key]), 'Invalid timestamp')
    return data


def rendered_endurance(path):
    data = rendered_report(path)
    check(data['width']==960 and data['height']==540 and data['firstFit'] and data['grades']==72,
          'Unexpected render configuration or grades')
    final = data['final']
    event, = data['events']
    rows, samples = data['records'], data['samples']
    check(len(samples)>90 and samples[0]['elapsed']<1 and
          0<=data['elapsed']-samples[-1]['elapsed']<315, 'Missing rendered samples')
    cols = 'elapsed wall frames saves grade ranks credits trips cleaned held shipped freight fees lines relays cores slot done'.split()
    def numbers(point):
        check(all(type(point[k]) in (int,float,bool) and point[k]>=0 for k in cols), 'Non-numeric data')
        check(point['cleaned']==point['shipped']+point['held']+point['freight'], 'Lost cargo')
        return {k:point[k] for k in cols}
    trace = [numbers(p) for p in samples]
    for a,b in zip(trace,trace[1:]):
        # The loop takes its next reading after 300 seconds. An in-progress
        # shuttle trip and handoff finish before control returns to that loop.
        # Grade intervals use separate timestamps, never this sample clock.
        span = b['elapsed']-a['elapsed']
        check(299.999<=span<315 and (span<303 or b['trips']>a['trips']) and
              b['frames']>a['frames'] and b['wall']>a['wall'],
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


def touch_cases(paths):
    rows = []
    for path in paths:
        data = json.loads(read(path))
        gear = rendered_sources(data,True)
        case, state, touch = data['scenario'], data['final'], data['contacts']
        check(data['device']=='touch' and data['reloaded'] and data['height']+data['width']==1234,
              'Incomplete touch test')
        check(touch['captures']==touch['presses']+touch['walks']+touch['looks'],'Touch capture mismatch')
        check(state['sent']+state['transit']+state['held']==state['cleaned'],'Touch cargo mismatch')
        if case=='first':
            check(data['paid']==4626 and state['ranks']==3 and state['credits']==1574+state['cores']*12500
                  and data['warps']==1 and state['sent']==6200,'First touch shipment')
        elif case=='late':
            check(data['gear']==gear and state['grade']==60 and touch['concurrent']>=3
                  and touch['jumps']==14,'Incomplete fleet coverage')
        elif case=='remote':
            event, = data['events']
            amount = state['sent']-event['sent']
            check(event['percent']=='96.98%' and event['cleaned']*100<18368263*97<=data['firstDirect']*100
                  and data['remote']==1 and state['fees']>0 and state['credits']-event['credits']==amount*4//5,
                  'Unlock or fee mismatch')
        elif case=='finale':
            check(state['grade']==72 and state['done'] and state['ranks']==2304 and state['cleaned']==18368263,
                  'Touch finale incomplete')
        row = dict(width=data['width'],height=data['height'],mirror=data['mirror'],wall=data['wall'],
                   gear=len(data['gear']),frames=data['frames'],simultaneous=touch['concurrent'],jumps=touch['jumps'],
                   captures=touch['captures'],grade=state['grade'],ranks=state['ranks'],cleaned=state['cleaned'],
                   credits=state['credits'],remote=data['remote'],reload=data['reloaded'])
        check(all(type(value) in (int,float,bool) and value>=0 for value in row.values()),'Invalid measurement')
        rows.append(dict(case=case,**row))
    key = lambda row: (row['width'],row['mirror'],row['case'])
    check(sorted(map(key,rows))==[(w,m,c) for w in [390,844] for m in [False,True]
                                 for c in ['finale','first','late','remote']], 'Missing or duplicate touch case')
    table('TouchCases.csv',sorted(rows,key=key))
    print('PASS',len(rows),'touch cases')


def campaign_costs(total):
    """Derive the grade boundaries and rank prices independently of both games."""
    divisor = 10000*72*72
    cuts = [(total*99*g*(24*72+76*g)+divisor//2)//divisor for g in range(73)]
    prices = [(b-a)*78//3200 for a,b in zip(cuts,cuts[1:]) for _ in range(32)]
    return cuts, prices


def touch_purchases(events, total):
    """Recompute every price independently of the workshop and its quote."""
    plans = ['Fit evenly','Wide passes','Long hauls','Scouting']
    _, prices = campaign_costs(total)
    orders = []
    last = -1
    paid = 0
    for evt in events:
        g, n, focus = evt['grade'], evt['count'], evt['focus']
        check(evt['name']=='fit' and last<g<=72 and focus==(g+2)%4, 'Manual plan sequence')
        check(0<n<=2304-paid and evt['ranks']==paid+n, 'Ranks changed outside the workshop')
        cost = sum(prices[paid:paid+n])
        check(cost==evt['cost']==evt['before']-evt['credits'], 'Incorrect plan price')
        orders.append(dict(grade=g,wall=evt['wall'],plan=plans[focus],count=n,ranks=paid+n,
                           before=evt['before'],cost=cost,after=evt['credits']))
        last, paid = g, paid+n
    return orders


def peer_row(record, initial=0):
    """Check a WebRTC checkpoint against the cargo, earnings and filtration rules."""
    total = 18368263
    cuts, prices = campaign_costs(total)
    keys = ('grade wall elapsed cleaned sent held freight locker trips fees credits ranks '
            'cores lines relays blocked rejoins saves').split()
    row = {k:record[k] for k in keys}
    for k in ('swept','orders'):
        check(len(record[k])==3,'Missing peer measurements')
        row.update({k+str(i):v for i,v in enumerate(record[k],1)})
    for k,v in row.items():
        kinds = (float,int) if k in ('wall','elapsed') else (int,)
        check(type(v) in kinds and math.isfinite(v) and v>=0,'Invalid peer measurement '+k)
    g,n = row['grade'],row['cleaned']
    check(g<=72 and (n==total if g==72 else cuts[g]<=n<cuts[g+1]),'Unexpected peer grade')
    check(row['elapsed']+.1>=420*g and row['held']>=row['locker'] and row['fees']<=row['sent'] and
          row['lines']<=64 and row['relays']<=24 and row['cores']<=72,'Invalid shared state')
    check(n==row['sent']+row['held']+row['freight'] and
          sum(record['swept'])+initial==(cuts[72] if g==72 else n),'Crew cargo imbalance')
    check(not row['fees'] or n*100>=total*97,'Early remote credit')
    earned = 2304 if g==72 else g*32+(n-cuts[g])*32//(cuts[g+1]-cuts[g])
    check(row['ranks']<=earned,'Unearned ranks')
    base = row['sent']-row['fees']+row['cores']*12500-sum(prices[:row['ranks']])
    sectors = row['credits']-base
    check(sectors in range(0,6*35000+1,35000) and (g<72 or sectors==6*35000),'Invalid credits')
    return row


def peer_sessions(paths, source=ROOT):
    """Check every input against the checkout that ran the campaign."""
    source = source.resolve(strict=True)
    sources = [source/'Web/test/crew-shift.fixture.js',source/'Web/test/peers.js',source/'Web/bun.lock',
               *(source/'Web/src').glob('*.js'),*(source/'Campaign').glob('*.js')]
    expected = {f.relative_to(source).as_posix():sha256(f.read_bytes()).hexdigest() for f in sources}
    names = ['first','late','remote','finale','campaign']
    fixtures = dict(late='FleetTest',remote='Approach97',finale='Approach99')
    data = [json.loads(read(p)) for p in paths]
    check(len(data) in (4,5) and [d['case'] for d in data]==names[:len(data)],
          'Supply first, late, remote and finale in order, then optionally a full campaign')
    check(len({d['fixtureSha256'] for d in data})==1,'Different WebRTC drivers')
    catalog = json.loads(read(ROOT/'docs/equipment.js').split('const sunskimKits=')[1].strip().removesuffix(';'))
    gear = {item['name'] for item in catalog['tools']+catalog['vehicles']}
    total = 18368263
    results = []
    for d in data:
        case = d['case']
        check(d['hashes']==expected and d['renderer']=='WebRTC loopback, three peers, no renderer',
              'Unrecognised peer test')
        init = d['initial']
        check(init['total']==total and 0<d['longestStep']<=.1 and d['steps']>0 and
              0<=d['elapsed']-init['elapsed']<=d['wall']+.02<=d['processSeconds']+1,'Inconsistent peer clock')
        if case in fixtures:
            body = (LOGS/(fixtures[case]+'.sunskim')).read_bytes()
            check(d['saveSha256']==sha256(body).hexdigest(),'Unexpected test save')
            start = json.loads(body)['data']
            check(all(start[k]==init[k] for k in ['grade','cleaned','trips','fees','total']) and
                  abs(start['elapsed']-init['elapsed'])<.001,'Bad starting state')
        else:
            check(not any(init[k] for k in ['grade','cleaned','elapsed','trips','fees']),'Expected fresh start')
        summary = peer_row(d,init['cleaned'])
        check(len(d['events'])==d['rejoins'] and d['soloRestores']==2+d['rejoins'] and
              d['locker']<=d['hostLocker']<=d['held'],'Invalid solo or host recovery')
        for evt in d['events']:
            check(evt['kind']=='rejoin' and 0<evt['cargo']<=evt['locker']<=evt['held'] and
                  evt['pilot'] in (2,3),'Bad guest cargo at rejoin')
        for i,p in enumerate(d['stats']):
            check(p['pilot']==i+1 and p['sweeps']==d['swept'][i]>0 and p['orders']==d['orders'][i] and
                  set(p['kits'])<=gear and all(type(p[k]) is int and p[k]>=0 for k in
                  ['local','belts','remote','misses']),'Invalid peer controls')
        check(len(d['stats'])==3,'Expected three players')
        row = dict(test=case,startingGrade=init['grade'],startingDust=init['cleaned'],**summary,
                   soloRestores=d['soloRestores'],hostLocker=d['hostLocker'])
        if case in ('first','late'):
            check(d['rejoins']==1 and d['blocked']==1 and d['trips']-init['trips']>=3 and
                  all(p['belts'] or p['local'] for p in d['stats']),'Guest recovery or delivery missing')
        if case in ('remote','campaign'):
            check(d['previous']*100<total*97<=d['remoteAt']*100 and d['fees']>init['fees'] and
                  0<d['remoteAt']-d['previous']<=110 and d['blocked']>0,'Remote threshold')
        if case in ('finale','campaign'):
            check(d['grade']==72 and d['ranks']==2304 and d['elapsed']>=d['completedAt']>=72*420,
                  'Early or incomplete finish')
        if case!='campaign':
            results.append(row)
            continue
        check(d['rejoins']==2 and [e['grade'] for e in d['events']]==[24,48] and
              [e['pilot'] for e in d['events']]==[2,3] and d['saves']==14 and d['blocked']>=71,
              'Missing WebRTC checkpoints')
        check(len(d['records'])==72 and len(d['samples'])>=504,'Incomplete long shift')
        grades, samples = [], []
        prev = dict(wall=0,elapsed=0)
        for i,record in enumerate(d['records'],1):
            g = peer_row(record)
            check(g['grade']==i and g['wall']+.01>=g['elapsed'] and g['elapsed']-prev['elapsed']>=419.89 and
                  abs(g['wall']-prev['wall']-record['wallInterval'])<.003,'WebRTC grade time')
            check(record['kit'] in gear and all(g[k]>=prev.get(k,0) for k in
                  ['sent','trips','ranks','swept1','swept2','swept3','fees','lines','relays','cores']),
                  'Regression in crew progress')
            grades.append(dict(**g,kit=record['kit'],wallInterval=record['wallInterval']))
            prev = g
        for i,sample in enumerate(d['samples'],1):
            g = peer_row(sample)
            check(0<=g['wall']-60*i<20 and g['elapsed']<=g['wall']+.01,'Invalid minute sample')
            samples.append(g)
        check(abs(d['wall']-grades[-1]['wall'])<10 and abs(d['wall']-samples[-1]['wall'])<=61,
              'Missing finale')
        check(set().union(*(p['kits'] for p in d['stats']))==gear,'Missing equipment')
        summary = dict(**row,previous=d['previous'],remoteAt=d['remoteAt'],completedAt=d['completedAt'],
                       minInterval=min(g['wallInterval'] for g in grades),maxInterval=max(g['wallInterval'] for g in grades),
                       rejoinedCargo=[e['cargo'] for e in d['events']],driver=expected['Web/test/crew-shift.fixture.js'],
                       channels=expected['Web/src/crew.js'])
        emit('WebRTCShift.json',json.dumps(summary,indent=2))
        table('WebRTCGrades.csv',grades)
        table('WebRTCMinutes.csv',samples)
    table('WebRTCRoutes.csv',results)
    print('PASS',len(data),'three-player WebRTC sessions')


def crew_campaigns(paths):
    """Measure one shared campaign budget. Network fidelity is checked separately."""
    total = 18368263
    cuts, prices = campaign_costs(total)
    files = ['simulation/team.mjs','bun.lock','src/commands.js','src/tuning.js','src/shift.js','src/drive.js',
             'src/world.js','src/planet.js','src/navigation.js','src/freight.js','src/save.js','src/storage.js',
             '../Campaign/catalog.js','../Campaign/rules.js','../Campaign/plans.js']
    expected = {name:sha256((ROOT/'Web'/name).read_bytes()).hexdigest() for name in files}
    levels, pilots, reports = [], [], []
    def measurements(record, names):
        row = {k:record[k] for k in names.split()}
        for k,x in row.items():
            kinds = (int,float) if k in ('elapsed','period','wall') else (int,)
            check(type(x) in kinds and math.isfinite(x) and x>=0,'Invalid crew measurement '+k)
        return row
    data = sorted((json.loads(read(path)) for path in paths),key=lambda d:(d['realtime'],d['size']))
    cases = [(d['realtime'],d['size']) for d in data]
    check(cases in ([(False,n) for n in (2,4,8,16)],[(False,n) for n in (2,4,8,16)]+[(True,16)]),
          'Supply four accelerated crew sizes and optionally a real-time crew of 16')
    for d in data:
        check(type(d['realtime']) is bool and d['inputHashes']==expected,'Changed crew inputs')
        info = measurements(d,'size wall elapsed total priorRemote firstRemote blocked polished credits reloads maxBytes')
        live, n = d['realtime'], info['size']
        name = ('wall-' if live else 'accelerated-')+str(n)
        check(info['total']==total and info['polished']==total-cuts[72] and info['reloads']==12,
              'Invalid crew completion')
        check(info['priorRemote']*100<total*97<=info['firstRemote']*100 and
              0<info['firstRemote']-info['priorRemote']<=110 and 71<=info['blocked']<=72,'Remote gate')
        for key in ('started','finished'):
            check(re.fullmatch(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z',d[key]),'Invalid crew timestamp')
        duration = (datetime.fromisoformat(d['finished'])-datetime.fromisoformat(d['started'])).total_seconds()
        check(abs(duration-info['wall'])<2,'Crew clock discrepancy')
        check(len(d['records'])==72 and len(d['crew'])==n,'Incomplete crew report')
        previous = dict(elapsed=0,wall=0)
        periods, wall_periods, slots = [], [], set()
        for index,record in enumerate(d['records'],1):
            row = measurements(record,'grade slot period elapsed wall cleaned shipped held transit ranks trips '
                               'fees cores lines relays')
            check(row['grade']==index and row['ranks']==index*32, 'Invalid shared ranks')
            check(abs(row['elapsed']-previous['elapsed']-row['period'])<.003 and
                  row['elapsed']+.05>=index*420 and row['period']>=419.899, 'Filter overrun')
            check(row['cleaned']==row['shipped']+row['held']+row['transit'],'Crew cargo mismatch')
            # One steering input covers six 60 Hz steps. The last ones can start the next grade.
            limit = (cuts[index+1]-cuts[index]+4199)//4200 if index<72 else 0
            check(cuts[index]<=row['cleaned']<=cuts[index]+limit if index<72 else row['cleaned']==total,
                  'Bad crew grade boundary')
            check(not row['fees'] or row['cleaned']*100>=total*97,'Early remote fee')
            check(all(row[k]>=previous.get(k,0) for k in ('shipped','fees','trips','cores','lines','relays'))
                  and row['wall']>previous['wall'],'Crew checkpoint regressed')
            if live:
                check(row['wall']+.01>=row['elapsed'],'Simulation ran ahead of the wall clock')
            wall_periods.append(round(row['wall']-previous['wall'],3))
            periods.append(row['period'])
            slots.add(row['slot'])
            previous = row
            levels.append(dict(run=name,**row))
        check(slots==set(range(14)) and row['cores']==72 and 0<row['lines']<=64 and 0<row['relays']<=24,
              'Incomplete gear or cargo checks')
        check(row['elapsed']==info['elapsed'] and info['wall']>=row['wall'] and row['fees']>0,
              'Invalid crew finale')
        check(info['credits']==row['shipped']-row['fees']+72*12500+6*35000-sum(prices),'Wrong crew balance')
        crew = [measurements(p,'pilot swept local belts remote') for p in d['crew']]
        check(all(p['pilot']==i and p['swept']>0 for i,p in enumerate(crew,1)),'Idle crew member')
        sums = {k:sum(p[k] for p in crew) for k in ('swept','local','belts','remote')}
        check(sums['swept']==cuts[72] and all(sums.values()),'Invalid crew contributions')
        check(row['transit']==0 and row['trips']==sums['local']+sums['belts']+sums['remote'],'Wrong trip count')
        pilots.extend(dict(run=name,**p) for p in crew)
        summary = campaign_summary('Web',name,periods,info['elapsed'],**sums,
                                   shipped=row['shipped'],held=row['held'],fees=row['fees'],trips=row['trips'],
                                   lines=row['lines'],relays=row['relays'],cores=row['cores'],spent=sum(prices))
        summary.update({k:v for k,v in info.items() if k!='elapsed'})
        if live:
            check(info['wall']>=info['elapsed'],'Short wall clock')
            summary.update(started=d['started'],finished=d['finished'],fastestWall=min(wall_periods),
                           slowestWall=max(wall_periods),withinTarget=sum(300<=s<=600 for s in wall_periods))
        reports.append(summary)
    table('CrewGrades.csv',levels)
    table('CrewPilots.csv',pilots)
    emit('CrewCampaigns.json',json.dumps(dict(inputHashes=expected,runs=reports),indent=2))
    print('PASS',len(reports),'shared campaigns,',len(pilots),'pilots and',len(levels),'blueprints')


def handset_endurance(path):
    data = rendered_report(path, touch=True)
    check(data['device']=='touch' and (data['width'],data['height']) in [(390,844),(844,390)],
          'Unexpected touch viewport')
    final = data['final']
    total = final['cleaned']
    keys = 'grade ranks credits trips cleaned load held sent transit fees lines relays cores slot done'.split()
    timer = 'wall elapsed frames saves'.split()
    def numbers(point, cols):
        check(all(type(point[k]) in (int,float,bool) and point[k]>=0 for k in cols), 'Bad touch record')
        return {k:point[k] for k in cols}
    def snapshot(point, fields=()):
        state = numbers(point, keys)
        check(state['cleaned']==state['sent']+state['held']+state['transit']<=total
              and state['held']>=state['load'], 'Lost touch cargo')
        check(not state['fees'] or state['cleaned']*100>=total*97, 'Early remote fee')
        return {**numbers(point, fields), **state}
    trace = [snapshot(p,timer) for p in data['samples']]
    check(len(trace)>90 and trace[0]['elapsed']<1 and 0<=data['elapsed']-trace[-1]['elapsed']<310,
          'Missing touch checkpoints')
    for a,b in zip(trace,trace[1:]):
        check(285<b['elapsed']-a['elapsed']<315 and b['frames']>a['frames'] and b['wall']>a['wall'],
              'Touch sampling gap')
        check(all(b[k]>=a[k] for k in ['saves','grade','ranks','trips','cleaned','sent','fees','lines','relays','cores']),
              'Touch checkpoint regressed')
    levels = []
    previous = dict(elapsed=0,wall=0)
    for i,p in enumerate(data['records'],1):
        row = snapshot(p,timer+'seconds wallInterval orders local loads remote'.split())
        check(row['grade']==i and row['elapsed']+.05>=420*i and row['ranks']<=32*i, 'Invalid touch grade')
        check(abs(row['elapsed']-previous['elapsed']-row['seconds'])<.003 and
              abs(row['wall']-previous['wall']-row['wallInterval'])<.003, 'Inconsistent grade times')
        check(p['kit'] in data['gear'] and re.fullmatch(r"[a-zA-Z][a-zA-Z0-9 .'/+&-]*",p['blueprint']),
              'Unexpected touch equipment')
        row.update(blueprint=p['blueprint'],kit=p['kit'])
        levels.append(row)
        previous = row
    for event in data['events']:
        snapshot(event,timer+'count cost focus before'.split())
    orders = touch_purchases(data['events'], total)
    check(70<=len(orders)==data['orders'] and orders[-1]['ranks']==2304
          and sum(row['cost'] for row in orders)==data['paid'], 'Incomplete manual workshop')
    check(final['credits']==final['sent']-final['fees']+final['cores']*12500+6*35000-data['paid'],
          'Unexpected final balance')
    contacts = numbers(data['contacts'],'buttons presses walks looks swipes jumps scrolls captures concurrent'.split())
    check(contacts['concurrent']>=3 and contacts['jumps']>0 and contacts['swipes']>10000
          and contacts['captures']==sum(contacts[k] for k in ('presses','walks','looks')), 'Touch input coverage')
    gaps = [row['wallInterval'] for row in levels]
    summary = dict(engine='Browser WebGL 2', realtime=True, device='Synthetic touch',
                   started=data['started'],finished=data['finished'],releaseSha256=data['releaseSha256'],
                   fixtureSha256=data['fixtureSha256'],contacts=contacts,final=snapshot(final),gear=data['gear'],
                   wallWithinTarget=sum(300<=x<=600 for x in gaps),wallMinSeconds=min(gaps),wallMaxSeconds=max(gaps),
                   wallMeanSeconds=round(statistics.mean(gaps),3),meanRenderedFps=round(data['frames']/data['wall'],3))
    summary.update(numbers(data,timer+'width height mirror frameCap reloaded orders paid local loads remote firstDirect warps peakDry'.split()))
    table('WallClockTouchGrades.csv',levels)
    table('WallClockTouchSamples.csv',trace)
    table('WallClockTouchPurchases.csv',orders)
    emit('WallClockTouch.json',json.dumps(summary,indent=2))
    print('PASS WebGL touch campaign',data['orders'],'purchases,',data['wall'],'seconds')


def linux_transfers(release='2.1.1'):
    """Reconcile files saved through GTK, including the return trip from a browser."""
    import tarfile
    check(release in ('2.1.1','2.1.2','2.1.3'),'Unknown Linux build')
    version = release.replace('.','')
    box = LOGS/'DesktopV2'/('LinuxFinal'+version)
    archive = ROOT/'Release'/release/'Downloads'/('Sunskim-'+release+'-Linux-x86_64.tar.gz')
    mobile = LOGS/('AndroidV2/Signed211SignedMax.sunskim' if release=='2.1.1'
                   else f'Phone{version}/Play{version}Max.sunskim')
    with tarfile.open(archive, 'r:gz') as tar:
        game, = [p for p in tar if p.isfile() and Path(p.name).name=='Sunskim']
        check(game.mode & 0o111 and tar.extractfile(game).read()==(box/'Sunskim').read_bytes(),
              'Linux executable differs from archive')
    probe = read(box/'probe.txt')
    check('Test stopped ' in probe and 'PASS: 82 assets, routing, GIO streams' in probe and
          'WebKitGTK 2.52.6' in probe, 'Incomplete Linux run')
    for name in ('Back','Postgame'):
        result = read(LOGS/('V'+version+'LinuxStable'+name+'.run.txt'))
        check('PASS offline production | sunskim-vesper-'+OFFLINE_IDS[release] in result and
              'rejected corrupt and cancelled replacement' in result,'Missing browser return')
        if name=='Postgame':
            check('72 clean worksites, 72 cores, 2304 ranks, offline reload' in result,'Missing postgame')
    rows, states = [], {}
    for key in ('first','kept','back','paid','late','sixty','victory','finale','cold','postgame'):
        raw = (box/(key+'.sunskim')).read_bytes()
        obj = json.loads(raw)
        check(obj['game']=='sunskim' and obj['version']==2 and len(raw)<=4*1024**2,'Wrong file format')
        states[key] = obj
        d = obj['data']
        check(d['total']==18368263 and d['cleaned']==d['sent']+d['load'] and
              not d['locker'] and not d['packets'] and not d['flight'],'Lost cargo')
        source = dict(back='Browser',postgame='Browser',late='Fleet fixture',victory='Android '+release)
        rows.append(dict(test=key,source=source.get(key,'Linux'),bytes=len(raw),sha256=sha256(raw).hexdigest(),
                         grade=d['grade'],cleaned=d['cleaned'],sent=d['sent'],aboard=d['load'],
                         trips=d['trips'],credits=d['credits'],fees=d['fees'],conveyors=len(d['lines']),
                         relays=len(d['relays']),ranks=sum(d['ranks']),cores=sum(d['found'])))
    check(rows[0]['sha256']==rows[1]['sha256'],'Cancelled replacement changed the original')
    check(rows[4]['sha256']==sha256((LOGS/'FleetTest.sunskim').read_bytes()).hexdigest() and
          rows[6]['sha256']==sha256(mobile.read_bytes()).hexdigest(),
          'Unexpected imported campaign')
    for a,b,changed in [('first','back','elapsed cleaned load travel up front'),
                        ('back','paid','elapsed credits sent trips load up front bookmark'),
                        ('late','sixty','elapsed front'),('victory','finale','elapsed'),
                        ('finale','cold','elapsed'),('cold','postgame','elapsed up front')]:
        left,right = states[a],states[b]
        check((left['terrain']!=right['terrain'])==(a=='first'),'Unexpected change in glass')
        old,new = left['data'],right['data']
        # Travel in the restored campaign can advance the play clock by a
        # frame. The time of victory and every economy field must stay fixed.
        check(old['elapsed']<=new['elapsed'] and old['completedAt']==new['completedAt'],
              'Campaign clock changed incorrectly in '+b)
        if a=='late':
            check(math.dist(old['front'],new['front'])<1e-8,'Camera moved during grade 60 restore')
        check(old.keys()==new.keys() and all(new[k]==v for k,v in old.items() if k not in changed.split()),
              'Unexpected change in '+b)
    first,back,paid = (states[n]['data'] for n in ('first','back','paid'))
    check(first['load']>0 and back['load']>first['load']+100 and back['trips']==0 and
          back['sent']==back['credits']==paid['load']==0 and paid['sent']==back['load']==paid['credits']
          and paid['trips']==1 and paid['bookmark'] and math.dist(paid['bookmark'][0],back['up'])<1e-8,
          'Wrong first sale')
    check(rows[5]['grade']==60 and rows[5]['ranks']==1920 and rows[5]['conveyors']==39 and
          rows[8]['grade']==rows[8]['cores']==72 and rows[8]['ranks']==2304 and
          rows[8]['conveyors']==55 and rows[8]['relays']==18 and
          states['cold']['data']['up']!=states['postgame']['data']['up'],'Missing late-game travel')
    table('Linux'+version+'Transfer.csv',rows)
    for name in ('Swept','ReviewLate','LoadAgain','Deliver','LateGarage','WorkshopCompact','FinaleCold'):
        # Exclude the empty area around the application on the virtual display.
        with Image.open(box/(name+'.png')) as image:
            rgb = image.convert('RGB')
            area = (51,61,471,635) if name=='WorkshopCompact' else (51,61,972,579)
            check(rgb.getbbox()==area,'Wrong Linux viewport')
            rgb.crop(area).save(OUT/('Linux'+version+name+'.webp'), quality=91, method=5)
    print('PASS Linux file dialogs, cancelled replacement, two restarts and',len(rows),'save records')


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


def android_workshop():
    """Verify both directions of the 2.1 save transfer, including the postgame."""
    guest = LOGS/'AndroidV2'
    rows, snapshots = [], []
    for key, source in [('Shift','Android'),('Back','Browser'),('Max','Android'),('Postgame','Browser')]:
        raw = (guest/('Portable210'+key+'.sunskim')).read_bytes()
        state = json.loads(raw)
        check(state['game']=='sunskim' and state['version']==2, 'Unexpected game or save version')
        d = state['data']
        snapshots.append(d)
        check(d['total']==18368263 and d['cleaned']==d['sent']+d['load'] and not d['packets']
              and not d['locker'] and not d['flight'], 'Lost dust or unfinished shipment')
        stats = {k:d[k] for k in ('grade','cleaned','sent','load','credits','trips','fees','vehicle')}
        stats.update(ranks=sum(d['ranks']),cores=sum(d['found']),conveyors=len(d['lines']),relays=len(d['relays']))
        check(all(type(v) is int and v>=0 for v in stats.values()), 'Unexpected transfer statistic')
        rows.append(dict(test=key,source=source,bytes=len(raw),sha256=sha256(raw).hexdigest(),**stats))
    initial, carried, final, resumed = snapshots
    check(initial['credits']==6200-4626+814 and initial['sent']==7014 and initial['trips']==2 and
          initial['ranks']==[2,1]+[0]*10 and len(initial['lines'])==1, 'Early purchase or freight changed')
    check(initial['load']==0 and carried['load']>100, 'Browser sweep missing')
    check(final['grade']==72 and final['cleaned']==18368263 and sum(final['found'])==72 and
          final['ranks']==[192]*12 and len(final['lines'])==55 and len(final['relays'])==18 and
          final['credits']==5195484 and final['trips']==255 and final['completedAt']>=8*3600,
          'Incomplete postgame transfer')
    for before,after in [(initial,carried),(final,resumed)]:
        for field in ['completedAt','credits','trips','sent','fees','vehicle','ranks','found','lines','relays']:
            check(before[field]==after[field], 'Changed during transfer: '+field)
        check(before['up']!=after['up'], 'Movement missing')
    table('Android210Transfer.csv',rows)
    for name in ['BeforeRoadB','Retained','WideTall','Bought','FieldGuide','FieldSweep','InTransit',
                 'Arrival','BrowserBack','Locked97','Beyond97','Shipment','Before99','Polish','Complete','Core72']:
        picture(guest/'Guest'/('PatchV210'+name+'.png'),'Android210'+name)
    print('PASS 2.1 Android transfer and completed shift')


def signed_receipts(guest, stem, serial):
    """Compare the bytes the Android guest exported with the files read on the host."""
    total = 18368263
    cuts, prices = campaign_costs(total)
    rows, states = [], {}
    for name in ('Pad','PadWeb','Paid','Approach97','Remote','Approach99','Victory','Max','MaxWeb','Return'):
        fixture = name.startswith('Approach')
        from_web = name.endswith('Web')
        src = guest.parent/(name+'.sunskim') if fixture else guest/(stem+name+'.sunskim')
        raw = src.read_bytes()
        digest = sha256(raw).hexdigest()
        if not fixture:
            filename = {'PadWeb':'Browser','MaxWeb':'After'}.get(name,'SUNSKIM')
            check(digest+'  /sdcard/'+filename+'.sunskim' in serial,'Missing Android transfer '+name)
        data = states[name] = json.loads(raw)
        check(data['game']=='sunskim' and data['version']==2 and len(raw)<=4*1024**2,
              'Unsupported save format')
        d = data['data']
        count, cores = sum(d['ranks']),sum(d['found'])
        check(d['total']==total and 0<=d['sent']<=d['cleaned']<=total and
              d['cleaned']==d['sent']+d['load'] and not d['locker'] and
              not d['flight'] and not d['packets'],'Unaccounted cargo in '+name)
        check(len(d['ranks'])==12 and all(0<=v<=192 for v in d['ranks']) and
              0<=cores<=72 and 0<=d['claimed']<64 and 0<=d['fees']<=d['sent'] and
              d['sent']-d['fees']+cores*12500+d['claimed'].bit_count()*35000-sum(prices[:count])
              ==d['credits'],'Balance mismatch in '+name)
        source = 'Pilot' if fixture else 'Browser' if from_web else 'Android'
        rows.append(dict(test=name,source=source,bytes=len(raw),sha256=digest,grade=d['grade'],
                         cleaned=d['cleaned'],sent=d['sent'],aboard=d['load'],trips=d['trips'],
                         credits=d['credits'],fees=d['fees'],conveyors=len(d['lines']),
                         relays=len(d['relays']),ranks=count,cores=cores))
    for a,b,changed in [('Pad','PadWeb','cleaned load travel'),
                        ('PadWeb','Paid','credits sent trips load lift ranks bookmark'),
                        ('Approach97','Remote','cleaned credits sent trips load fees altView travel'),
                        ('Approach99','Victory','cleaned completedAt credits sent load grade claimed travel ranks'),
                        ('Victory','Max','credits sent trips load fees travel found'),
                        ('Max','MaxWeb','')]:
        left,right = states[a],states[b]
        check((left['terrain']!=right['terrain'])==(a in ('Pad','Approach97','Approach99')),
              'Unexpected terrain change in '+b)
        old,new = left['data'],right['data']
        allowed = {'elapsed','up','front',*changed.split()}
        check(old.keys()==new.keys() and all(new[k]==v for k,v in old.items() if k not in allowed)
              and new['elapsed']>=old['elapsed'] and new['up']!=old['up'],'Unexpected change in '+b)
    pad,web,paid,start,remote,last,win,done,returned,cold = [s['data'] for s in states.values()]
    check(pad['grade']==0 and pad['sent']==pad['credits']>0 and pad['trips']==1 and
          len(pad['lines'])==1 and pad['load']>0 and web['load']>pad['load']+100 and
          web['travel']>pad['travel'],'Missing conveyor sale or browser sweep')
    # All runs selected Long hauls. The first two ranks are tank and belt.
    # At this stage the earned rank limit binds before the available cash.
    earned = web['cleaned']*32//cuts[1]
    check(earned in (1,2) and paid['trips']==2 and paid['sent']==web['sent']+web['load'] and not paid['load'] and
          paid['ranks']==[0,0,1,0,0,0,0,0,earned-1,0,0,0] and paid['credits']==paid['sent']-sum(prices[:earned]) and
          math.dist(paid['bookmark'][0],web['up'])<1e-8,'Wrong workshop order or shuttle return')
    shipment = remote['sent']-start['sent']
    check(start['cleaned']*100<total*97<=remote['cleaned']*100 and not remote['load'] and
          remote['credits']-start['credits']==shipment*4//5 and
          remote['trips']==start['trips']+1,'Wrong remote shipment')
    check(last['cleaned']<cuts[-1] and win['grade']==72 and win['completedAt']>=72*420 and
          win['cleaned']==total and win['load']==last['load']+cuts[-1]-last['cleaned'] and
          win['sent']==last['sent']+total-cuts[-1] and win['ranks']==[192]*12 and
          sum(win['found'])==70 and win['claimed']==63,'Wrong orbital finish')
    check(sum(done['found'])==72 and done['trips']==win['trips']+1 and
          done['credits']==win['credits']+win['load']*4//5+2*12500 and not done['load'] and
          len(returned['lines'])==55 and len(returned['relays'])==18,'Missing last two cores')
    check(states['MaxWeb']['terrain']==states['Return']['terrain'] and
          cold.keys()==returned.keys() and cold['elapsed']>returned['elapsed'] and
          math.dist(cold['front'],returned['front'])<1e-8 and
          all(cold[k]==v for k,v in returned.items() if k not in ('elapsed','front')),
          'Completed campaign changed after reset, import and Android restart')
    return rows


def android_signed(release='2.1.1'):
    """Require both APK digests and reconcile the two browser round trips."""
    if release in ('2.1.2','2.1.3'):
        v = release.replace('.','')
        guest, filename = LOGS/('Phone'+v), 'Signed'+v+'Guest.txt'
        stem, prefix, art, result = 'Play'+v, 'V'+v+'Signed', '', 'Android'+v
        previous, code = {'2.1.2':('2.1.1',20102),'2.1.3':('2.1.2',20103)}[release]
        images = ('Quote','Pending','Travelling','Settled','RadarReady','Pad14','Pad19','Pad27','Pad32',
                  'Pad41','Tall','Cold','RestoredWeb','ImportCold','Dispatched','RankQuote','Rank','Tank',
                  'Refused97','Cross97','Keys97','Touch97','Ship97','RemoteCold','Workshop99','Victory',
                  'ColdVictory','Core72','NewShiftSeen','NewShiftCold','ReturnSeen','ReturnCold')
    else:
        check(release=='2.1.1','Unknown Android update')
        guest, filename, stem, prefix = LOGS/'AndroidV2', 'Signed211Guest.txt', 'Signed211Signed', 'V211Signed'
        previous, code, art, result = '2.1.0', 20101, 'SignedPad', 'Android211Signed'
        images = ('Quote','Unpaid','Resumed','Paid','Free14','Free19','Free27','Free32','Free41','Tall',
                  'Cold','Restored','ImportCold','Rank','Tank','Locked','Keys97','Touch97','Ship97',
                  'RemoteCold','Workshop99','Victory','ColdVictory','LastCore','NewShiftSeen','NewShiftCold',
                  'ReturnSeen','ReturnCold')
    serial = read(guest/filename).replace('\r','')
    actual = re.findall(r'^([0-9a-f]{64})  S\.apk$',serial,re.M)
    expected = [sha256((ROOT/'Release'/version/'Downloads'/('Sunskim-'+version+'-Android.apk'))
                       .read_bytes()).hexdigest() for version in (previous,release)]
    check(expected==actual and serial.count('\nSuccess\n')==2 and
          f'versionCode={code} ' in serial and 'Crash records 0' in serial,'Wrong guest update')
    rows = signed_receipts(guest,stem,serial)
    # Preserve the observed purchases as well as checking their exact price.
    expected_ranks = {'2.1.1':2,'2.1.2':1,'2.1.3':2}
    check(rows[2]['ranks']==expected_ranks[release],'Unexpected workshop checkpoint')
    for trial,index in [('Back',0),('Postgame',7)]:
        report = read(LOGS/(prefix+trial+'.run.txt'))
        before = rows[index]
        check('PASS offline production | sunskim-vesper-'+OFFLINE_IDS[release] in report and
              f"transfer | {before['cleaned']} cleaned, {before['credits']} credits, " in report and
              'rejected corrupt and cancelled replacement' in report,'Wrong browser transfer')
        if trial=='Postgame':
            check('72 clean worksites, 72 cores, 2304 ranks, offline reload' in report,'Missing postgame')
    table(result+'.csv',rows)
    if release=='2.1.3':
        images+=('TallRadar','TallMirror','TallMirroredRun')
        picture(guest/'BeforeLayout/RadarReady.png',result+'RadarBefore')
    for name in images:
        frame = 'QuoteReady' if release=='2.1.3' and name=='Quote' else name
        picture(guest/'Guest'/(art+frame+'.png'),result+name)
    print('PASS',release,'signed update, exports, rank costs, remote fees, orbital finish and final browser reload')


def android_camera():
    """Verify Android display changes, two browser transfers and the final workshop."""
    from PIL import ImageChops, ImageStat
    guest = LOGS/'AndroidV2'
    rows, states = [], {}
    base = [0,0,0,1,1,0,0,1,0,0,0,0]
    haul = [0,0,1]+base[3:]
    steps = [
        ('Back','Browser preview',None,7308,136,2,2682,base),
        ('Resize','Android 2.1.1','Back',7308,776,2,2682,base),
        ('ResizeWeb','Browser 2.1.1','Resize',7308,892,2,2682,base),
        ('Haul','Android 2.1.1','ResizeWeb',8200,0,3,2032,haul),
        ('Max','Android 2.1.1',None,18368263,0,255,5195484,[192]*12),
        ('Postgame','Browser 2.1.1','Max',18368263,0,255,5195484,[192]*12)
    ]
    for name, source, before, sent, load, trips, credits, ranks in steps:
        raw = (guest/('Portable211'+name+'.sunskim')).read_bytes()
        doc = json.loads(raw)
        check(doc['game']=='sunskim' and doc['version']==2,'Unknown mobile campaign')
        states[name] = d = doc['data']
        check(d['total']==18368263 and d['cleaned']==sent+load and d['load']==load and
              d['sent']==sent and d['trips']==trips and not d['packets'] and not d['locker'] and
              not d['flight'],'Unexpected cargo or delivery')
        check(d['credits']==credits and d['ranks']==ranks,'Unexpected balance or purchase')
        if name in ('Max','Postgame'):
            check(d['completedAt']>=8*3600 and d['grade']==72 and sum(d['found'])==72 and
                  d['fees']==99867 and len(d['lines'])==55 and len(d['relays'])==18,'Incomplete campaign')
        else:
            check(d['grade']==0 and not d['fees'] and not any(d['found']) and not d['claimed'] and
                  not d['relays'] and len(d['lines'])==1 and credits==sent-1542*sum(ranks),'Early workshop')
        if before:
            old = states[before]
            check(d['up']!=old['up'] and all(d[k]==old[k] for k in
                  ('completedAt','found','lines','relays','vehicle','fees')),'Transfer or movement failed')
            if name=='Haul':
                # The shuttle records the strip for the return journey. It
                # adds no distance to the pilot's walking odometer.
                check(d['elapsed']>old['elapsed'] and d['travel']==old['travel'] and
                      d['bookmark'] and math.dist(d['bookmark'][0],old['up'])<1e-8,
                      'Lost the shuttle return point')
            elif name!='Postgame':
                check(d['elapsed']>old['elapsed'] and d['travel']>old['travel'],'No travel recorded')
        rows.append(dict(test=name,source=source,bytes=len(raw),sha256=sha256(raw).hexdigest(),
                         grade=d['grade'],cleaned=d['cleaned'],sent=sent,aboard=load,trips=trips,credits=credits,
                         fees=d['fees'],conveyors=len(d['lines']),relays=len(d['relays']),ranks=sum(ranks),
                         cores=sum(d['found'])))
    table('Android211Transfer.csv',rows)
    for name in ('ResizeWeb','Postgame'):
        report = read(LOGS/('V211Phone'+name+'.run.txt'))
        check('PASS offline production | sunskim-vesper-'+OFFLINE_IDS['2.1.1-camera'] in report and
              'rejected corrupt and cancelled replacement' in report,'Missing browser transfer')
        if name=='Postgame':
            check('72 clean worksites, 72 cores, 2304 ranks, offline reload' in report,'Missing postgame')
    scales = json.loads(read(guest/'Scale211.json'))
    expected = {(w,h,d) for w,h in ((620,1024),(1024,620))
                for d in (140,160,192,210,240,260,280,300,320)}
    checked = []
    for obs in scales:
        w,h,dpi = [obs[k] for k in ('width','height','dpi')]
        check((w,h,dpi) in expected and obs['ratio']==dpi/160,'Unexpected display configuration')
        expected.remove((w,h,dpi))
        row = dict(width=w,height=h,dpi=dpi,ratio=obs['ratio'])
        for axis,size in [('Width',w),('Height',h)]:
            page = obs['inner'+axis]
            screen = obs['screen'+axis]
            check(abs(page-screen)<=1 and abs(screen-size/obs['ratio'])<=1,'Stale CSS viewport')
            row['inner'+axis] = page
            row['screen'+axis] = screen
        checked.append(row)
    check(not expected,'Missing display size')
    table('Android211Display.csv',checked)

    def frame(name):
        return guest/'Guest'/('P211Release'+name+'.png')

    def compare(left,right,box):
        with Image.open(frame(left)) as a, Image.open(frame(right)) as b:
            check(a.size==b.size,'Different Android screen sizes')
            return ImageStat.Stat(ImageChops.difference(a.convert('RGB'),b.convert('RGB')).crop(box)).mean

    check(not any(compare('RPrefs','RUpdated',(0,0,1024,620))),'Settings changed during APK update')
    check(not any(compare('RUnpaid','RSaved',(85,165,936,234))),'Lost unpaid shipment')
    check(max(compare('RPaid','RCold',(883,18,1000,54)))<1,'Changed payment after restart')
    check(min(compare('OldField','RPanel',(385,241,461,348)))>35 and
          max(compare('NewField','RPanel',(360,238,503,494)))<8,'Missing solar array cutaway')
    check(max(compare('RReturnGame','RColdAfter',(15,223,308,354)))<1,'Cargo changed after resize')
    picture(frame('OldField'),'Android211OldField')
    for name in ('Updated','Quote','Built','Unpaid','Saved','Paid','Cold','Panel','TallPanel','TallLoad',
                 'TallAfter','EyeOne','EyeTwo','ColdAfter','PadMove','PadBook','PadLost','KeysHold',
                 'MousePlay','KeyboardPaid','WebReturn','PlanQuote','BigShop','BigAfter','At97','Unlock97',
                 'Paid97','97Restored','Before99','Workshop99','Victory','Complete','Core72'):
        picture(frame('R'+name),'Android211'+name)
    print('PASS Android 2.1.1 direct update, 18 viewports, six exported states and postgame')


CAMPAIGN_BUNDLES = {
    '2.1.0':'025062f0550845f1d3483d162212b9ef3062bec6e53e01a7b520b61dd9a99d2a',
    '2.1.1-preview':'33241cd18a80705a5eda5489b8cd238ad35bdfd3be523d1028879ecf87eb86fd',
    '2.1.1-camera':'85597c2545bc79663dddf5078e83339f4cd0cd459ca197b203d26dd889833d69',
    '2.1.1-hud':'3f19e0a3948614c79ccb8417b0cbe7e9a20cbd9f3f3f048e4328896131b61d17',
    '2.1.1':'9601195c79380715759bfa8f49b5fa976e74d6e7e0c01adab8c0757f34b76d48',
    '2.1.2':'130c1869796e2d6dcfbabbc0f3987c5a3b1f2eee7b2460554e405a4ca3ea6aff',
    '2.1.3':'80c298a6b298feafc6de32ca70e65b29851d006b243f19b5f5a55837621f1e70',
}
OFFLINE_IDS = {'2.0.2':'ca18cf4def6da387dd45', '2.1.0':'4ef69928abf8dd2e704c',
               '2.1.1-preview':'72c78660599b0b9da2fe', '2.1.1-camera':'b5912c46ce8c03f0f766',
               '2.1.1-hud':'14dd9d735f022dd74d40', '2.1.1':'ba31e7eab571e67c94e6',
               '2.1.2':'e732a9b7e58db72a00d6', '2.1.3-layout':'eb8680d24705a6836bf2',
               '2.1.3':'f2b4458d7172a29ee3e7'}


def touch_layout(prefix, site):
    """Check the stylesheet, engines and full mirrored layout matrix."""
    digest = sha256((site/'play/game.css').read_bytes()).hexdigest()
    chrome = log(prefix, '.run.txt')
    other = log(prefix+'Multi', '.run.txt')
    check('SUNTEST FAIL' not in chrome+other and 'SUNTEST conflict' not in chrome+other and
          'SUNTEST CHECKPOINT WebKitGTK 2.52.6' in other, 'Incomplete touch layout tests')
    webkit, firefox = re.split('(?=SUNTEST touch layout firefox )',other)
    rows = []
    for engine,text in [('chromium',chrome),('webkitgtk',webkit),('firefox',firefox)]:
        check(text.count('SUNTEST touch layout '+engine+' '+digest)==1 and
              text.count('SUNTEST PASS touch HUD | 264 layouts, 3696 button centers, 76824 checks')==1,
              'Wrong layout on '+engine)
        rows.append(dict(engine=engine,layouts=264,normal=132,mirrored=132,buttons=14,
                         centers=3696,checks=76824,cssSha256=digest))
    table('TouchLayout213.csv',rows)
    print('PASS 264 touch layouts on each of three browser engines')


def stick_preview(prefix, site):
    # Each test uses a synthetic pad. The Firefox test starts with no focus
    # and then explicitly dispatches the paired focus and blur events.
    code = sha256((site/'controller.js').read_bytes()).hexdigest()
    check(code=='5b5002dbef71b4d09208c6189b29ce524aa208df41e8b409cd13d881c08cd5e7',
          'Different controller preview')
    chrome = log(prefix,'.run.txt')
    others = log(prefix+'MultiController','.run.txt')
    check('SUNTEST FAIL' not in chrome+others,'Failed preview')
    webkit, firefox = others.split('SUNTEST CHECKPOINT simulated focus in the controller fixture')
    check(webkit.count('SUNTEST CHECKPOINT WebKitGTK 2.52.6')==2 and
          'Launching isolated Firefox test' in others,'Unrecognised browser logs')
    page = read(site/'index.html')
    updated = next((v.replace('.','') for v in ('2.1.3','2.1.2') if 'apple/'+v+'/' in page), '')
    reports = []
    for engine, text, runs, focus in [('Chrome Headless Shell',chrome,1,'native'),
                                       ('WebKitGTK',webkit,2,'native'),('Firefox',firefox,1,'simulated')]:
        check(text.count('SUNTEST CHECKPOINT controls | 3 tabs, 16 actions, 7 widths, keyboard navigation')==runs
              and text.count('SUNTEST CHECKPOINT preview | 14 sizes, 70 targets, keyboard, multi-touch, 16 buttons, 3 curves')==runs
              and text.count('SUNTEST CHECKPOINT phone | 14 sizes, setup links, QR layout, play link')==runs
              and text.count('SUNTEST PASS controller preview | 10% radial offset, 12% suggested, no reads outside dialog')==runs,
              'Incomplete controller check for '+engine)
        reports.append(dict(engine=engine,focus=focus,runs=runs,tabs=3,actions=16,tabWidths=7,
                            sizesPerRun=14,hitTestsPerRun=70,buttons=16,phoneLayouts=14,
                            curves=3,restOffsetPercent=10,suggestedPercent=12,closedPolls=0,sha256=code))
        if updated:
            marker = 'SUNTEST CHECKPOINT downloads | 154 targets, play, six packages, both Xcode links and checksums'
            check(text.count(marker)==runs,'Missing website download tests for '+engine)
            reports[-1]['downloadHitTestsPerRun'] = 154
    table('ControllerCheck'+updated+'.csv',reports)
    if updated:
        print('PASS website controls, phone setup and 154 link targets per run across three engines')
        return
    for w,h,name in [(1440,900,'Desktop'),(390,844,'Portrait'),(844,390,'Landscape')]:
        path = LOGS/'PageTests'/('Check211Lite'+str(w)+'.png')
        with Image.open(path) as img:
            check(img.size==(w,h),'Unexpected preview capture size')
        check('SUNTEST Controller connected' in read(path.with_suffix('.log')),'Controller preview offline')
        picture(path,'Controller'+name)
    print('PASS website controller check across three engines')


def shift_guide(prefix, site):
    bundle = sha256((site/'guide/guide.js').read_bytes()).hexdigest()
    check(bundle == 'd4b4366962a275293c9d20d7e8be4e15d6d30f9d177aa28f031ac927288a909a',
          'Different route calculator')
    reports = []
    for case,grade in [('Early',0),('Full',72)]:
        chrome = log(prefix+'Chrome'+case,'.run.txt')
        linux = log(prefix+'Linux'+case,'.run.txt')
        check('SUNTEST FAIL' not in chrome+linux and 'SUNTEST CHECKPOINT WebKitGTK 2.52.6' in linux,
              'Guide test failed or browser missing')
        data = re.split(r'(?=SUNTEST guide firefox )',linux)
        check(len(data)==2,'Second guide engine missing')
        for engine,text in zip(('chromium','webkitgtk','firefox'),[chrome,*data]):
            markers = [
                'guide '+engine+' '+bundle,
                'plan | 11 widths, 132 tap points, 4 durations, remote and finale',
                'views 11 widths, 73 stages',
                'Portable survey | 72 sites, 132 tap points, six grids and arrow navigation',
                'shift save | Unreal grade '+str(grade),
                'Unreal survey | 72 sites, 132 tap points, six grids and arrow navigation',
                'forecasts, crew locker, early and final quotes at 11 widths',
                'PASS field guide, both save formats, invalid files, layout, search, tuning, clear',
            ]
            actual = [line for line in text.splitlines() if line.startswith('SUNTEST ') and
                      not line.startswith('SUNTEST CHECKPOINT ')]
            check(actual==['SUNTEST '+m for m in markers], 'Incomplete field guide check '+engine+' '+case)
            reports.append(dict(engine=engine,unrealGrade=grade,portableGrade=60,widths=11,
                                shiftTapTargets=132,durations=4,gradeViews=73,sitesPerEdition=72,
                                surveyTargetsPerEdition=132,guideSha256=bundle))
    for key,w,h,name,dust,ranks in [('First',390,895,'Portrait','205,839 dust to Relay station',96),
                                    ('First',1280,750,'Desktop','205,839 dust to Relay station',96),
                                    ('Last',1440,900,'Final','2,571,097 dust to restore Vesper',192)]:
        path = LOGS/'PageTests'/('Plan211'+key+str(w)+'.png')
        with Image.open(path) as img:
            check(img.size==(w,h),'Unexpected shift guide capture size')
        message = read(path.with_suffix('.log'))
        check('SUNTEST '+dust in message and str(ranks)+' new ranks' in message,
              'Wrong milestones shown in guide')
        picture(path,'Shift'+name)
    table('ShiftGuide.csv',reports)
    print('PASS early and completed Unreal shifts, portable saves and four shift durations in three engines')


def input_counts(pad,touch):
    if touch:
        return ' lines otherInputs buttons presses walks looks swipes scrolls captures concurrent retries'
    return ' lines otherInputs polls presses targets' if pad else ''


def hud_exports(rows, initial, gear, pad, touch=False):
    """Check each real export and reconstruct purchases independently of the HUD."""
    total = 18368263
    cuts, prices = campaign_costs(total)
    check(initial['total']==total and not any(initial[k] for k in
          'grade completedAt cleaned trips credits ranks sent fees cores load locker claimed inTransit autoFit'.split()),
          'Expected an empty campaign')
    last = initial
    fields = ('grade wall wallInterval elapsed interval completedAt cleaned trips sent fees load locker inTransit '
              'credits travel ranks cores claimed local remote saves reloads scans readings located turns '
              'jumps starts flights travels pickups denied dry')
    fields += input_counts(pad,touch)
    output = []
    for i,r in enumerate(rows,1):
        values = {k:r[k] for k in fields.split()}
        for k,v in values.items():
            kinds = (int,float) if k in 'wall wallInterval elapsed interval completedAt travel dry'.split() else (int,)
            check(type(v) in kinds and math.isfinite(v) and v>=0,'Invalid field '+k)
        check(r['grade']==r['saves']==i and r['reloads']==(i-1)//12 and r['total']==total,
              'Unexpected grade, export or reload count')
        check(r['kit'] in gear and r['autoFit'] is True,'Missing tool or workshop setting')
        check(r['cleaned']==r['sent']+r['load']+r['locker']+r['inTransit'] and
              r['trips']==r['local']+r['remote']+r.get('lines',0),'Unaccounted dust or shipment')
        check(r['cleaned']==total if i==72 else cuts[i]<=r['cleaned']<cuts[i+1],'Wrong grade threshold')
        check(r['claimed']<64 and r['claimed']&last['claimed']==last['claimed'] and r['cores']<=72 and
              r['ranks']<=len(prices) and r['fees']<=r['sent'],'Invalid rewards')
        for k in 'elapsed cleaned trips sent fees ranks cores'.split():
            check(r[k]>=last[k],'Regression in '+k)
        expected = r['sent']-r['fees']+12500*r['cores']+35000*r['claimed'].bit_count()-sum(prices[:r['ranks']])
        check(r['credits']==expected,'Unexpected balance at grade '+str(i))
        check(bool(r['remote'])==bool(r['fees']) and (not r['remote'] or 100*r['cleaned']>=97*total),
              'Early or invalid remote payment')
        elapsed = r['completedAt'] or r['elapsed']
        check(bool(r['completedAt'])==(i==72) and r['elapsed']>=elapsed>=420*i-.1 and r['wall']+.5>=elapsed,
              'Throughput or clock discrepancy')
        check(abs(r['interval']-(elapsed-last['elapsed']))<.003 and r['interval']>0 and
              abs(r['wallInterval']-(r['wall']-last.get('wall',0)))<.003 and r['wallInterval']>0,
              'Incorrect grade interval')
        check(r['denied'] and 0<r['turns']<=r['located']<=r['readings'] and
              (not (pad or touch) or r['lines'] and not r['otherInputs']),'Missing scanner or control coverage')
        if touch:
            check(r['captures']==r['presses']+r['walks']+r['looks'] and r['walks']==r['starts'] and
                  r['swipes']>=r['walks'] and r['looks'] and r['buttons'] and r['concurrent']>=2,
                  'Missing simultaneous touch contacts')
        output.append(dict(kit=r['kit'],**values))
        last = r
    return output


def hud_sources(d, site, drivers_root, pad, touch):
    size = (390,844) if touch else (800,450) if pad else (960,540)
    timing = 'frame-shift.js' in d['hashes']
    if timing:
        check(not pad and not touch and 'Direct3D11' in d['renderer'],'Unexpected timing pilot')
        size = (1920,1080)
    check((d['width'],d['height'])==size and 'RTX 4080' in d['renderer'],
          'Unexpected HUD test configuration')
    files = [site/'play'/n for n in ('index.html','game.js','game.css','sw.js')]
    drivers = (['touch-campaign.js','touch-pointer.js'] if touch else
               ['pad-campaign.js','pad-route.js'] if pad else ['radar-route.js'])
    if timing:
        drivers.append('frame-shift.js')
    files.extend(drivers_root/n for n in ['offline-play.html', *drivers])
    hashes = {p.name:sha256(p.read_bytes()).hexdigest() for p in files}
    # The first keyboard pilot started before Git normalized its final CRLF.
    if 'radar-route.js' in hashes and hashes['radar-route.js']!=d['hashes']['radar-route.js']:
        src = (drivers_root/'radar-route.js').read_bytes()
        hashes['radar-route.js'] = sha256(src.removesuffix(b'\n')+b'\r\n').hexdigest()
    check(hashes==d['hashes'],'Changed production bundle or pilot')
    version = next((v for v,h in CAMPAIGN_BUNDLES.items() if h==hashes['game.js']),None)
    # The controller preview used the final JS but predates the touch CSS fix.
    if version=='2.1.3' and hashes['game.css']=='5c14638d4747839c22e9c34ff801528aad3b137f05a4d5548e400155ec841525':
        version='2.1.3-layout'
    check(version and d['worker']=='sunskim-vesper-'+OFFLINE_IDS[version],'Wrong service worker')
    return version


def checkpoint_routes(prefix, site, drivers_root):
    """Reconcile the nine imported saves against their files, receipts and final exports."""
    total = 18368263
    cuts,prices = campaign_costs(total)
    cases = {'late':('FleetTest',60),'remote':('Approach97',71),'finale':('Approach99',72)}
    routes = []
    release = None
    for key,pad,touch in [('Radar',False,False),('Controller',True,False),('TouchHUD',False,True)]:
        for scenario,(filename,grade) in cases.items():
            path = prefix.with_name(prefix.name+key+scenario.capitalize()+'.json')
            d = json.loads(read(path))
            version = hud_sources(d,site,drivers_root,pad,touch)
            release = release or version
            check(version==release and version in ('2.1.1','2.1.2','2.1.3') and not d['networkMisses'] and d['files']==86 and
                  d['case']==scenario and d['saves']==d['reloads']==1 and not d.get('otherInputs'),
                  'Wrong game, controller or reload')
            raw = (path.parent/(filename+'.sunskim')).read_bytes()
            check(sha256(raw).hexdigest()==d['saveSha256'],'Unexpected source file')
            imported = json.loads(raw)['data']
            before,after = d['initial'],d['final']
            for field in ('grade','total','cleaned','sent','load','locker','credits','trips','fees','claimed'):
                check(before[field]==imported[field],'Unexpected import '+field)
            check(before['ranks']==sum(imported['ranks']) and before['cores']==sum(imported['found']),
                  'Missing cargo or workshop ranks')
            for s in (before,after):
                check(s['total']==total and s['cleaned']==s['sent']+s['load']+s['locker']+s['inTransit'] and
                      0<=s['ranks']<=2304 and 0<=s['cores']<=72 and 0<=s['claimed']<64,'Broken receipt')
                expected=s['sent']-s['fees']+s['cores']*12500+s['claimed'].bit_count()*35000-sum(prices[:s['ranks']])
                check(expected==s['credits'],'Unexpected credit balance')
            check(after['grade']==grade and after['cleaned']>before['cleaned'] and d['located']>0 and
                  after['elapsed']>before['elapsed'] and 'Aurora' in d['swept'],'No movement after import')
            transfers=[event for event in d['events'] if event['kind']=='remote']
            check(len(transfers)==d['remote']==after['trips']-before['trips'],'Wrong remote shipment count')
            fees=0
            for e in transfers:
                gain=e['credits']-e['balance']
                check(gain==e['load']*4//5 and gain>0,'Wrong remote settlement')
                fees+=e['load']-gain
            check(after['fees']==before['fees']+fees,'Incorrect fee deductions')
            if scenario=='remote':
                check(d['denied'] and before['cleaned']*100<total*97<=after['cleaned']*100 and
                      len(transfers)==1 and not after['load'],'Invalid remote gate')
            elif scenario=='finale':
                check(before['cleaned']<cuts[-1] and after['cleaned']==total and after['ranks']==2304 and
                      after['completedAt']>=8*3600,'Missed final rank')
            else:
                check(not transfers and after['ranks']>before['ranks'],'Missing late upgrades')
            routes.append(dict(controls=key,scenario=scenario,offlineFiles=d['files'],misses=d['networkMisses'],
                               reloads=d['reloads'],imported=before['cleaned'],initialCargo=before['load'],
                               restored=after['cleaned'],cargo=after['load'],remote=d['remote'],feesPaid=fees,
                               credits=after['credits'],grade=after['grade'],ranks=after['ranks'],cores=after['cores']))
    suffix = '' if release=='2.1.1' else release.replace('.','')
    table('CheckpointRoutes'+suffix+'.csv',routes)
    print('PASS',len(routes),'offline import, movement, shipment and reload checks')


def interval_stats(counts):
    """Nearest-rank percentiles of callback gaps recorded to tenths of a millisecond."""
    check(counts and all(type(gap) is int and gap>0 and type(n) is int and n>0
                         for gap,n in counts.items()),'Invalid callback histogram')
    frames = sum(counts.values())
    ticks = sum(gap*n for gap,n in counts.items())
    def percentile(q):
        target = math.ceil(frames*q)
        for gap in sorted(counts):
            target -= counts[gap]
            if target <= 0:
                return gap/10
    return dict(callbacks=frames,seconds=ticks/10000,perSecond=round(frames*10000/ticks,3),
                p50ms=percentile(.5),p99ms=percentile(.99),p999ms=percentile(.999),maxMs=max(counts)/10,
                over25ms=sum(n for gap,n in counts.items() if gap>250),
                over50ms=sum(n for gap,n in counts.items() if gap>500))


def display_observations(events, grades):
    """Reconcile the whole frame timeline, including the intervals spent out of play."""
    phases = ('sweep','delivery','workshop','map','garage','journal','reload')
    results = []
    combined = {k:Counter() for k in (*phases,'play','all')}
    seen = set()
    previous = 0
    for e in events:
        if e['kind']!='frames':
            continue
        g,phase = e['grade'],e['phase']
        check(type(g) is int and previous<=g<=len(grades) and g>0 and phase in phases
              and (g,phase) not in seen,'Unexpected or repeated timing record')
        seen.add((g,phase))
        previous = g
        counts = Counter()
        check(isinstance(e['ticks'],dict),'Invalid callback histogram')
        for key,n in e['ticks'].items():
            check(isinstance(key,str) and re.fullmatch('[1-9][0-9]*',key) and type(n) is int and n>0,
                  'Invalid frame count')
            counts[int(key)] = n
        check(counts,'Empty frame record')
        slow = [gap for gap in sorted(counts,reverse=True) if gap>250 for _ in range(min(3,counts[gap]))][:3]
        peaks = e['slowest']
        check(isinstance(peaks,list) and all(isinstance(p,list) and len(p)==2 and
              all(type(v) is int for v in p) for p in peaks) and [p[0] for p in peaks]==slow,
              'Peak gaps do not match histogram')
        lo,hi = e['minWidth'],e['maxWidth']
        check(type(lo) is int and type(hi) is int,'Invalid buffer sizes')
        if phase in ('sweep','delivery'):
            check(0<lo<=hi<=1920,'Drawing buffer outside the viewport')
            combined['play'].update(counts)
        else:
            check(lo==hi==0,'Unexpected menu measurement')
        combined[phase].update(counts)
        combined['all'].update(counts)
        start = grades[g-2]['wall'] if g>1 else 0
        for gap,ms in peaks:
            check(start-2<=ms/1000 and ms/1000+gap/10000<=grades[g-1]['wall']+.1,'Invalid peak time')
        results.append(dict(grade=g,phase=phase,**interval_stats(counts),minWidth=lo,maxWidth=hi,
                            peakAtSeconds=peaks[0][1]/1000 if slow else ''))
    covered = 0
    for g,grade in enumerate(grades,1):
        check((g,'sweep') in seen,'Missing sweep intervals')
        covered += sum(r['seconds'] for r in results if r['grade']==g)
        check(abs(grade['wall']-covered)<1,'Frame timeline diverged from campaign clock')
    check(combined['play'],'Missing play measurements')
    return results, {name:interval_stats(hist) for name,hist in combined.items() if hist}


def hud_campaign(path, site, drivers_root, pad=False, touch=False):
    """Observe a production campaign using just visible controls and normal exports."""
    d = json.loads(read(path))
    check(d['case']=='campaign' and len(d['records'])==72 and not d['networkMisses'] and d['files']==86,
          'Incomplete offline campaign')
    version = hud_sources(d,site,drivers_root,pad,touch)
    size = d['width'],d['height']
    catalog = json.loads(read(site/'equipment.js').split('const sunskimKits=')[1].strip().removesuffix(';'))
    gear = {v['name'] for v in catalog['tools']+catalog['vehicles']}
    check(len(gear)==14 and set(d['kits'])==gear==set(d['swept']),'Missing pilot loadout')
    rows = hud_exports(d['records'],d['initial'],gear,pad,touch)
    last, final = rows[-1], d['final']
    check(all(d['records'][-1][k]==v for k,v in final.items()),'Final export changed')
    check(last['claimed']==63 and last['ranks']==2304 and last['remote'] and last['fees'] and
          last['local'] and last['wall']==d['wall']<=d['processSeconds']+2 and
          d['saves']==72 and d['reloads']==6 and d['denied'],'Incomplete campaign or controls')
    check(len(d['samples'])>=230 and all(119<a['wall']-b['wall']<180
          for b,a in zip(d['samples'],d['samples'][1:])),'Incomplete HUD observation')
    check(all(s['kit'] in gear and (not (pad or touch) or not s['otherInputs']) for s in d['samples']),
          'Unexpected HUD sample')
    counters = 'scans readings located turns jumps starts flights travels saves reloads local remote pickups denied'
    counters += input_counts(pad,touch)
    if pad or touch:
        check(d['frameCap']==30 and d['quality']=='low' and not d['otherInputs'],'Unexpected input mix')
    if touch:
        switches = [e for e in d['events'] if e['kind']=='reload']
        check(len(switches)==6 and d['concurrent']>=3 and d['jumps'] and d['scrolls'],'Missing touch cases')
        for i,entry in enumerate(switches,1):
            check(entry['grade']==12*i and entry['landscape']==bool(i%2) and
                  (entry['width'],entry['height'])==(size[::-1] if i%2 else size),'Wrong phone orientation')
        for sample in d['samples']:
            expected = size[::-1] if sample['reloads']%2 else size
            check((sample['width'],sample['height'])==expected,'Changed viewport between offline reloads')
    counts = {k:d[k] for k in counters.split()}
    check(all(type(n) is int and n>=last[k] for k,n in counts.items()),'Invalid pilot counters')
    first, = [e for e in d['events'] if e['kind']=='first']
    belts = [e for e in d['events'] if e['kind']=='belt']
    parcel = 0
    if pad or touch:
        belt, = belts
        parcel = belt['load']
        check(type(parcel) is int and parcel>0 and parcel==belt['credits'] and not belt['balance'],
              'Incorrect conveyor settlement')
    # A sweep can pass a sun core before reaching the first relay.
    bonus_cores = first.get('cores', 0)
    check(type(bonus_cores) is int and 0<=bonus_cores<=rows[0]['cores'],'Unexpected first core count')
    gross = parcel+6200+12500*bonus_cores
    if pad or touch or version in ('2.1.1-hud','2.1.1','2.1.2','2.1.3'):
        check(first['balance']==gross,'Unexpected first balance')
    check(first['earned']==6200 and first['credits']==gross-4626,'Incorrect workshop purchase')
    remote = [e for e in d['events'] if e['kind']=='remote']
    check(len(remote)==(d['remote'] if pad or touch else 1),'Incomplete shipping observations')
    for e in remote:
        check(all(type(e[k]) is int and e[k]>=0 for k in ('load','balance','credits')) and e['load'] and
              e['credits']-e['balance']==max(1,e['load']*4//5),'Incorrect remote payout')
    if pad or touch:
        check(sum(e['load']+e['balance']-e['credits'] for e in remote)==last['fees'],'Unaccounted remote fees')
    periods = [p['interval'] for p in rows]
    gaps = [p['wallInterval'] for p in rows]
    device = 'synthetic touch' if touch else 'virtual gamepad' if pad else 'keyboard and mouse events'
    result = dict(version=version,input=device,
                  resolution='%dx%d'%(d['width'],d['height']),frameCap=30,serviceWorker=d['worker'],hashes=d['hashes'],
                  offlineFiles=86,networkMisses=0,samples=len(d['samples']),equipment=len(gear),
                  wallSeconds=last['wall'],completedAt=last['completedAt'],wallMinSeconds=min(gaps),
                  wallMaxSeconds=max(gaps),wallMeanSeconds=round(statistics.mean(gaps),3),
                  wallWithinTarget=sum(300<=v<=600 for v in gaps),minGradeSeconds=min(periods),
                  maxGradeSeconds=max(periods),gradeWithinTarget=sum(300<=v<=600 for v in periods),
                  firstConveyor=parcel,firstDelivery=6200,firstCores=bonus_cores,firstWorkshop=4626,
                  firstBalance=first['credits'],
                  firstRemoteLoad=remote[0]['load'],firstRemoteCredits=remote[0]['credits']-remote[0]['balance'],
                  **counts,**{k:last[k] for k in 'grade ranks cleaned sent trips load locker inTransit credits fees cores travel'.split()})
    name = 'WallClockTouchHUD' if touch else 'WallClockController' if pad else 'WallClockRadar'
    if 'frame-shift.js' in d['hashes']:
        check(version=='2.1.3','Verify a new release before publishing timing results')
        observations, summary = display_observations(d['events'],rows)
        check(set(summary)=={'sweep','delivery','workshop','map','garage','journal','reload','play','all'},
              'Incomplete benchmark phases')
        result.update(frameCap='Display',quality='Auto',timing=summary)
        name = 'WallClockDisplay'
        table(name+'213Frames.csv',observations)
    if touch:
        result['orientations']=switches
        result['rocketHiddenChecks']=result.pop('denied')
    if version.endswith('-preview'):
        name+='Preview'
    elif version.endswith('-camera'):
        name+='Camera'
    elif version.endswith('-hud'):
        name+='HUDPreview'
    elif version=='2.1.3-layout':
        name+='213LayoutPreview'
    elif version in ('2.1.2','2.1.3'):
        name+=version.replace('.','')
    table(name+'Grades.csv',rows)
    emit(name+'.json',json.dumps(result,indent=2))
    print('PASS',name,last['wall'],min(gaps),max(gaps),last['trips'],last['credits'])


def camera_coverage(label):
    """Read the isolated WebGL camera test. Publish only labelled pixel counts."""
    raw=log(label,'.run.txt')
    check(raw.count('SUNTEST PASS camera ')==1 and 'SUNTEST FAIL' not in raw,'No final camera result')
    report=json.loads(raw.split('SUNTEST PASS camera ',1)[1].splitlines()[0])
    cases={'return':2,'array':94,'fleet':192,'relay':84,'gate':12,'vehicles':72}
    check(set(report)==set(cases),'Missing view class')
    rows=[]
    for case,poses in cases.items():
        data=report[case]
        counts={k:data[k] for k in ('poses','obstructed','pixels','opaqueLoss','cutawayLoss')}
        check(all(type(x) is int for x in counts.values()),'Invalid camera data')
        check(data['poses']==poses and 0<data['obstructed']<=poses and
              0<=data['cutawayLoss']<data['opaqueLoss']<=data['pixels'] and
              data['cutawayLoss']<=data['opaqueLoss']*.01,'Invalid pixel control')
        worst=data['worstPercent']
        check(0<=worst<=2 and bool(worst)==bool(data['cutawayLoss']),'Excess angle loss')
        if case in ('return','array','gate'):
            check(data['cutawayLoss']==0,'Pilot was obstructed')
        rows.append(dict(case=case,**counts,worstPercent=worst))
    table('CameraCoverage.csv',rows)
    print('PASS',sum(cases.values()),'WebGL views and',sum(r['pixels'] for r in rows),'subject pixels')


def graphics_tests(paths):
    """Compare adjacent cold runs, alternating release order to reduce drift."""
    from runpy import run_path
    tests = ROOT/'Web/test'
    measure = run_path(str(tests/'frame-pacing.py'))['graphics_metrics']
    fixture = sha256((tests/'frame-graphics.html').read_bytes()).hexdigest()
    save = sha256((LOGS/'FleetTest.sunskim').read_bytes()).hexdigest()
    check(len(paths)%2==0 and len(set(p.resolve() for p in paths))==len(paths),'Expected separate pairs')
    startup,focus = [],[]
    for index in range(0,len(paths),2):
        pair = [json.loads(read(path)) for path in paths[index:index+2]]
        versions = [next((v for v,h in CAMPAIGN_BUNDLES.items() if h==d['gameSha256']),None) for d in pair]
        check(set(versions)=={'2.1.2','2.1.3'},'Compare 2.1.2 with 2.1.3')
        mode = pair[0]['controls']
        check(mode in ('shaders','charts') and all(pair[0][k]==pair[1][k] for k in
              ('controls','width','height')),'Different viewports or tests')
        if mode=='charts':
            def pixels(d):
                return [h for r in d['results'] for h in [r['base'],*(e['hash'] for e in r['entries'][1:-1])]]
            # Compare the twelve site markers and underlying image in every
            # sector. Check anti-aliased route overlays on each run separately.
            check(pixels(pair[0])==pixels(pair[1]) and len(pixels(pair[0]))==156,'Map pixels changed')
        for order,(data,version) in enumerate(zip(pair,versions),1):
            check(data['fixtureSha256']==fixture and data['saveSha256']==save,'Unexpected driver or save')
            metrics = measure(data)
            check(metrics==data['summary'],'Altered graphics summary')
            row = dict(pair=index//2+1,order=order,version=version,width=data['width'],height=data['height'],**metrics)
            if mode=='charts':
                focus.append(dict(**row,matchingImages=156,
                                  maxChannelDelta=max(r['maxDelta'] for r in data['results'])))
            else:
                check('RTX 4080' in data['renderer'] and 'Direct3D11' in data['renderer'],'Unexpected renderer')
                check(version=='2.1.2' or metrics['links']==0,'Program linked during play')
                startup.append(row)
    check(startup and focus,'Supply both graphics probes')
    table('BrowserStartup.csv',startup)
    table('BrowserMap.csv',focus)
    print('PASS',len(startup),'cold starts,',sum(r['previews'] for r in focus),'map previews')


def sweep_response(paths):
    """Report HUD changes from frame-input.html without including raw profiles."""
    from runpy import run_path
    tests = ROOT/'Web/test'
    measure = run_path(str(tests/'frame-pacing.py'))['response_metrics']
    fixture = sha256((tests/'frame-input.html').read_bytes()).hexdigest()
    contacts = sha256((tests/'touch-pointer.js').read_bytes()).hexdigest()
    check(len(set(p.resolve() for p in paths))==len(paths),'Duplicate response log')
    rows = []
    for run,path in enumerate(paths,1):
        data = json.loads(read(path))
        version = next((v for v,h in CAMPAIGN_BUNDLES.items() if h==data['gameSha256']),None)
        check(version and data['fixtureSha256']==fixture,'Wrong game or input test')
        check('RTX 4080' in data['renderer'] and 'Direct3D11' in data['renderer'],'Update GPU description')
        mode = data['controls'].removeprefix('response-')
        if mode=='touch':
            check(data['handsSha256']==contacts,'Changed contact helper')
        check(all(type(data[k]) is int and 320<=data[k]<=4096 for k in ('width','height')),'Unexpected viewport')
        saved = [p['metrics'] for p in data['phases']]
        measure(data)
        for phase,original in zip(data['phases'],saved):
            check(original==phase['metrics'],'Response calculation changed')
            rows.append(dict(run=run,version=version,controls=mode,width=data['width'],height=data['height'],
                             cap=phase['cap'] or 'display',**original,
                             endCargo=phase['samples'][-1]['load'],focusCleared=data['focusCleared']))
    table('SweepResponse.csv',rows)
    print('PASS',len(paths),'sweep tests,',sum(r['transitions'] for r in rows),'transitions,',
          sum(r['resumes'] for r in rows),'immediately after resume')


def frame_limits(paths):
    """Compare animation callbacks, visible tank changes and the in-game meter."""
    from runpy import run_path
    summarize = run_path(str(ROOT/'Web/test/frame-pacing.py'))['summarize']
    test = sha256((ROOT/'Web/test/frame-cap.html').read_bytes()).hexdigest()
    rows = []
    for run,path in enumerate(paths,1):
        data = json.loads(read(path))
        version = next((v for v,h in CAMPAIGN_BUNDLES.items() if h==data['gameSha256']),None)
        check(version and 'RTX 4080' in data['renderer'] and data['controls']=='caps','Wrong frame test')
        check(data.get('fixtureSha256',test)==test,'Frame test changed')
        width, height = data['width'],data['height']
        check(all(type(n) is int and 320<=n<=4096 for n in (width,height)),'Unexpected window')
        summarize(data)
        for phase in data['phases']:
            m = phase['metrics']
            draws, callbacks = m['updates'], m['callbacks']
            check(all(type(t) is int and t>=0 for k in ('updates','callbacks') for t in phase[k]),
                  'Unusable frame intervals')
            check(4.6<callbacks['seconds']<10.6 and abs(draws['seconds']-callbacks['seconds'])<.3 and
                  draws['frames']<=callbacks['frames'],'Tank updates interrupted')
            check(all(type(phase[n]) is int for n in ('width','endWidth','cargo')),'Unexpected buffer')
            rows.append(dict(run=run,version=version,width=width,height=height,cap=phase['limit'] or 'display',
                             startWidth=m['startWidth'],endWidth=m['endWidth'],cargo=phase['cargo'],
                             callbacksPerSecond=callbacks['fps'],updatesPerSecond=draws['fps'],
                             meanMeter=m['meanMeter'],medianMeter=m['medianMeter'],
                             updateP50ms=draws['p50ms'],updateP99ms=draws['p99ms'],maxMs=draws['maxMs'],
                             updates=draws['frames'],seconds=draws['seconds']))
    table('BrowserFrameLimits.csv',rows)
    print('PASS',len(rows),'frame limit measurements')


def browser_offline(prefix, version):
    """Read only game checkpoints from console logs for this upgrade path."""
    rows=[]
    worker='sunskim-vesper-'+OFFLINE_IDS[version]
    previous={'2.1.0':'2.0.2','2.1.2':'2.1.1','2.1.3':'2.1.2'}.get(version,'2.1.0')
    old='sunskim-vesper-'+OFFLINE_IDS[previous]
    for key,engine in [('Chrome','Chromium'),('Gecko','Firefox'),('Gtk','WebKitGTK')]:
        def run(case):
            raw=log(prefix+key+case,'.run.txt')
            records='\n'.join(line for line in raw.splitlines() if line.startswith('SUNTEST '))
            check(records.count('SUNTEST PASS ')==1 and 'SUNTEST FAIL' not in raw,
                  engine+' missing result for '+case)
            check(worker in records and '86 files' in records,'Wrong offline release')
            return records

        update,controller,late=run('Update'),run('Pad'),run('Late')
        for result in (update,controller,late):
            check(('WebRTC and crew button' in result)!=('Solo browser without WebRTC' in result),
                  engine+' missing feature check')
            check(('WebRTC and crew button' in result)==('WebRTC and crew button' in update),
                  engine+' inconsistent crew option')
        targets=[]
        for result in (update,late):
            check('PASS offline production | '+worker in result and
                  'six survey routes, offline sweep and range read' in result and
                  'rejected corrupt and cancelled replacement' in result and
                  'simultaneous trigger, Menu, D-pad and Xbox prompts' in result and
                  'drag yaw 0.432, pitch 0.168, released, sprint and strafe, sustained sweep, right-click toggle' in result,
                  engine+' incomplete input route')
            hits,=extract(r'(\d+) targets, 0 lost, 0 over another action, 0\.00px maximum motion',result)
            targets.append(int(hits))
        check(targets[0]==targets[1] and targets[0]>800,engine+' changed menu hit areas')
        check(old+' to '+worker+' | corrupt install rolled back, then activated on exit' in update and
              'first load and sale 6200 | cache 86' in update and
              '503 recovery | one retry of the original model URL' in update and
              '44 previews, 798 tap points, 4,626 credits spent, 1,574 saved' in update and
              '1574 credits, 0 belts, rejected corrupt' in update,engine+' incomplete migration')
        parcel,=extract(r'pad \| (\d+) dust delivered by conveyor',controller)
        presses,focused,balance=extract(r'800x450, 86 files, (\d+) button presses, (\d+) focused targets, '
                                       r'72 worksites, offline survey and sweep, three ranks, (\d+) credits',controller)
        check('PASS controller | '+worker in controller and 'all blueprint chapters' in controller and
              int(focused)==134 and int(balance)==int(parcel)+6200-4626,engine+' controller route')
        check('14 loadouts, wheel debounce, reverse, zoom and number shortcut' in late and
              '13234392 cleaned, 3737568 credits, 39 belts' in late,engine+' missing fleet')
        carried,=extract(r'return export \| 3737568 credits, (\d+) aboard',late)
        check(int(carried)>100,engine+' stopped sweeping after import')
        held = {}
        if version in ('2.1.2','2.1.3'):
            for result in (late,update):
                check(result.count('resume | first drag, swipe and jump survived a queued frame')==1,
                      engine+' failed first input after resume')
            held['resumeChecks']=2
        if version in ('2.1.1','2.1.2','2.1.3'):
            for operation in ('restart','accept'):
                reads,=extract(operation+r' committed before reload after (\d+) held reads',late)
                check(int(reads)>0,engine+' did not block the '+operation+' transaction')
                held[operation+'HeldReads']=int(reads)
        rows.append(dict(engine=engine,cacheFiles=86,crewOption='WebRTC and crew button' in update,
                         stableMenuPoints=targets[0],planPreviews=44,tapPoints=798,price=4626,credits=1574,
                         padPresses=int(presses),padTargets=int(focused),worksites=72,
                         padParcel=int(parcel),padCredits=int(balance),gear=14,importedBelts=39,
                         retainedCredits=3737568,exportedLoad=int(carried),**held))
    target={'2.1.0':'BrowserOffline','2.1.1-preview':'BrowserOfflinePreview',
            '2.1.1-camera':'BrowserOfflineCamera','2.1.1-hud':'BrowserOfflineHUD',
            '2.1.1':'BrowserOffline211','2.1.2':'BrowserOffline212','2.1.3':'BrowserOffline213'}
    table(target[version]+'.csv',rows)
    print('PASS',len(rows),'offline upgrades, pad routes and late-game exports')


def browser_frames(paths):
    from runpy import run_path
    metrics = run_path(str(ROOT/'Web/test/frame-pacing.py'))['metrics']
    runs,stages = [],[]
    hashes = {'2.0.0':'501cea8aeb20fba578d195d63199b21e36821b9d48e08a73354a4e3f37adad85',
              '2.0.1':'06ee8fbd185d4cb287dbc9bcee0cf58ad2e458507bbba81a488078a9915b13ff',
              '2.0.2':'41366adf3c19c01cb8a703bf47978f3361c706315dd8fbc8fdb03a6746099713',
              **CAMPAIGN_BUNDLES}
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
        mode = data.get('controls','keys')
        check(mode in ('keys','pad','touch'),'Unknown input device')
        contacts, polls = data.get('contacts',{}),data.get('polls',0)
        check(type(polls) is int and polls>=0 and all(type(n) is int and n>=0 for n in contacts.values()),
              'Invalid input counts')
        check(bool(contacts)==(mode=='touch') and bool(polls)==(mode=='pad'),'Missing input records')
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
        if mode=='touch':
            check(contacts['concurrent']==3 and contacts['jumps']==contacts['walks']==14
                  and contacts['captures']==contacts['presses']+contacts['walks']+contacts['looks']
                  and contacts['swipes']>=summary['frames'],'Incomplete multi-touch route')
        if mode=='pad':
            check(polls>summary['seconds']*10,'Missing controller polls')
        gpu = data.get('gpu',[])
        smallest, largest = min(resolutions),max(resolutions)
        runs.append(dict(run=index,version=version,controls=mode,width=data['width'],height=data['height'],
                         minEndBuffer='%dx%d'%smallest,maxEndBuffer='%dx%d'%largest,
                         baselineGpuPct=gpu[0]['percent'] if gpu else '',
                         meanGpuPct=round(statistics.mean(r['percent'] for r in gpu),1) if gpu else '',
                         **summary,padPolls=polls or '',touchSwipes=contacts.get('swipes',''),
                         simultaneousTouches=contacts.get('concurrent','')))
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
    parser.add_argument('--linux-transfer',action='store_true',help='Check exports from the 2.1.1 Linux file dialogs')
    parser.add_argument('--linux-212',action='store_true',help='Check exports from the 2.1.2 Linux file dialogs')
    parser.add_argument('--linux-213',action='store_true',help='Check exports from the 2.1.3 Linux file dialogs')
    parser.add_argument('--android-update', action='store_true', help='Compare the grade 60 mobile exports')
    parser.add_argument('--android-workshop', action='store_true', help='Check 2.1 Android and browser transfers')
    parser.add_argument('--android-signed', action='store_true', help='Check the signed 2.1.1 app and exported saves')
    parser.add_argument('--android-212', action='store_true', help='Check the signed 2.1.2 app and exported saves')
    parser.add_argument('--android-213', action='store_true', help='Check the signed 2.1.3 app and exported saves')
    parser.add_argument('--android-camera', action='store_true', help='Check 2.1.1 Android transfers and panel views')
    parser.add_argument('--native',help='Completed SolarEndurance label')
    parser.add_argument('--replay-handoff',help='Check a Development -LongSmoke -RetryHandoff run')
    parser.add_argument('--partial-handoff',help='Check a short Unreal -PlanShift -LongSmoke run')
    parser.add_argument('--plans',help='Completed Unreal -PlanShift run')
    parser.add_argument('--plans-solo',help='Unreal -PlanShift run without other campaign tests')
    parser.add_argument('--workshop',help='Packaged 2.1 layout and journey prefix')
    parser.add_argument('--workshop-zip',help='Shipping launcher checks for an extracted 2.1 Windows ZIP')
    parser.add_argument('--workshop-batch',help='Packaged 2.1 timing, score and network prefix')
    parser.add_argument('--workshop-loopback',type=Path,help='2.1 browser loopback report for --workshop-batch')
    parser.add_argument('--rendered',type=Path,help='Full WebGL campaign report')
    parser.add_argument('--handset',type=Path,help='Full touch campaign with manual workshop bills')
    parser.add_argument('--checkpoint-routes',type=Path,help='Report prefix for nine offline imports and reloads')
    parser.add_argument('--radar',type=Path,help='Complete offline HUD route using keyboard and mouse')
    parser.add_argument('--controller',type=Path,help='Complete offline HUD route using a virtual gamepad')
    parser.add_argument('--shift-guide',help='Website shift plan checks for early and completed saves')
    parser.add_argument('--sticks',help='Website controller check log prefix for the three browser engines')
    parser.add_argument('--touch-layout',help='Touch HUD log prefix for the three browser engines')
    parser.add_argument('--touch-hud',type=Path,help='Complete offline HUD route using synthetic touch contacts')
    parser.add_argument('--play-site',type=Path,default=ROOT/'docs',help='Matching production site for offline HUD runs')
    parser.add_argument('--pilot-dir',type=Path,default=ROOT/'Web/test',help='Pilot sources used to drive the offline site')
    parser.add_argument('--peer-source',type=Path,default=ROOT,help='Source used for the WebRTC run')
    parser.add_argument('--peer-sessions',nargs='+',type=Path,help='WebRTC first, late, remote, finale and optional campaign')
    parser.add_argument('--graphics',nargs='+',type=Path,help='Paired shaders and charts reports')
    parser.add_argument('--teams',nargs='+',type=Path,help='Team runs at 2, 4, 8, 16 pilots and optional live 16')
    parser.add_argument('--touch-cases',nargs=16,type=Path,help='Four short touch reports for each pad and orientation')
    parser.add_argument('--frames',nargs='+',type=Path,help='Browser performance data in run order')
    parser.add_argument('--camera',help='WebGL cutaway test log prefix')
    parser.add_argument('--responses',nargs='+',type=Path,help='Sweep HUD response and focus recovery reports')
    parser.add_argument('--frame-limits',nargs='+',type=Path,help='Rendered comparison of five frame caps')
    parser.add_argument('--offline-version',choices=sorted(CAMPAIGN_BUNDLES),default='2.1.0')
    parser.add_argument('--offline-suite',help='Prefix for nine update, controller and late-game logs')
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
    if args.linux_transfer:
        linux_transfers()
    if args.linux_212:
        linux_transfers('2.1.2')
    if args.linux_213:
        linux_transfers('2.1.3')
    if args.android_update:
        android_update()
    if args.android_workshop:
        android_workshop()
    if args.android_camera:
        android_camera()
    if args.android_signed:
        android_signed()
    if args.android_212:
        android_signed('2.1.2')
    if args.android_213:
        android_signed('2.1.3')
    if args.native:
        unreal_endurance(args.native)
    if args.replay_handoff:
        replay_handoff(args.replay_handoff)
    if args.partial_handoff:
        partial_handoff(args.partial_handoff)
    if args.plans:
        unreal_endurance(args.plans, True)
    if args.plans_solo:
        unreal_endurance(args.plans_solo, manual=True, solo=True)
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
    if args.handset:
        handset_endurance(args.handset)
    if args.checkpoint_routes:
        checkpoint_routes(args.checkpoint_routes,args.play_site,args.pilot_dir)
    if args.radar:
        hud_campaign(args.radar,args.play_site,args.pilot_dir)
    if args.controller:
        hud_campaign(args.controller,args.play_site,args.pilot_dir,pad=True)
    if args.shift_guide:
        shift_guide(args.shift_guide,args.play_site)
    if args.sticks:
        stick_preview(args.sticks,args.play_site)
    if args.touch_layout:
        touch_layout(args.touch_layout,args.play_site)
    if args.touch_hud:
        hud_campaign(args.touch_hud,args.play_site,args.pilot_dir,touch=True)
    if args.peer_sessions:
        peer_sessions(args.peer_sessions,args.peer_source)
    if args.teams:
        crew_campaigns(args.teams)
    if args.touch_cases:
        touch_cases(args.touch_cases)
    if args.offline_suite:
        browser_offline(args.offline_suite,args.offline_version)
    if args.camera:
        camera_coverage(args.camera)
    if args.responses:
        sweep_response(args.responses)
    if args.graphics:
        graphics_tests(args.graphics)
    if args.frame_limits:
        frame_limits(args.frame_limits)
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
