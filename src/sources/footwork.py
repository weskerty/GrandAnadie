"""Offline builder for Manhattan's in-game footfall cues and shared DSP.

See docs/audio.md for local setup. Match the licensed recordings in place.
Only use these cues in a finished project. Keep the original recordings private.
"""
from __future__ import annotations
import argparse, json, subprocess, tempfile
from sonniss import locate
from pathlib import Path
import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parents[1]


def options():
    p = argparse.ArgumentParser(description=__doc__)
    mode = p.add_mutually_exclusive_group(required=True)
    mode.add_argument('--folder', type=Path, help='Private folder of unpacked licensed WAV files')
    mode.add_argument('--check', action='store_true', help='Verify packed levels and loop boundaries without rebuilding')
    return p.parse_args()


def command(args, data=None):
    return subprocess.run(['ffmpeg','-loglevel','error','-nostdin'] + args, input=data,
                          check=True, stdout=subprocess.PIPE).stdout


def n(seconds):
    return round(seconds * SR)


def rms(x):
    return float(np.sqrt(np.mean(x*x, dtype=np.float64)))


def level(x, desired):
    return x * (desired / max(rms(x), 1e-7))


def fade(x, incoming, outgoing):
    out = x.copy()
    for w, seconds in [(out, incoming), (out[::-1], outgoing)]:
        length = min(n(seconds), len(x))
        if length > 0:
            envelope = np.sin(np.linspace(0,np.pi/2,length))**2
            w[:length] *= envelope if x.ndim == 1 else envelope[:,None]
    return out


def filter_pcm(x, filters, pitch=1.0):
    channels = 1 if x.ndim==1 else x.shape[1]
    args = ['-ar',str(round(SR*pitch)), '-ac',str(channels), '-f','f32le','-i','-',
            '-af',filters, '-ar',str(SR), '-f','f32le','-']
    raw = command(args, x.astype('<f4', copy=False).tobytes())
    a = np.frombuffer(raw, '<f4')
    return a if channels==1 else a.reshape(-1,channels)


def inputs(opt, refs, mono):
    files = locate(opt.folder, refs)
    signals = {}
    for key, (_, start, end, rate, channels, fmt, _) in refs.items():
        with files[key].open('rb') as f:
            f.seek(start)
            raw = f.read(end - start)
        args = ['-f',fmt,'-ar',str(rate),'-ac',str(channels),'-i','pipe:0',
                '-ac',str(1 if mono else channels),'-ar',str(SR),'-f','f32le','-']
        sig = np.frombuffer(command(args, raw),'<f4')
        signals[key] = sig if mono else sig.reshape(-1,channels)
    return signals


def compress(x, limit, ratio=.4, ms=13):
    """Look a few ms ahead to reduce short bursts without altering their attack."""
    frame = n(ms*.001)
    # Measure both channels together, so direction survives the gain change.
    env = np.mean(x*x,axis=1) if x.ndim==2 else x*x
    power = np.add.reduceat(env,np.arange(0,len(env),frame))/frame
    sm = np.convolve(np.pad(power, (1,1), mode='edge'), [.25,.5,.25], 'valid')
    gain = np.minimum(1.0,limit/np.sqrt(sm+1e-10))**ratio
    envelope = np.interp(np.arange(len(x)),(np.arange(len(gain))+.5)*frame,gain)
    return x * (envelope if x.ndim==1 else envelope[:,None])


def verify(path, meta, *, write_levels=False):
    channels = meta['channels']
    raw = command(['-i',str(path),'-f','f32le','-'])
    decoded = np.frombuffer(raw,'<f4').reshape(-1,channels)
    assert np.isfinite(decoded).all()
    max_peak = float(np.max(abs(decoded)))
    assert max_peak<.98, max_peak
    worst_join = 0
    pad = n(.08)
    end = 0
    for key,q in meta['clips'].items():
        a,b = n(q['start']),n(q['duration'])
        assert a-end == pad and b>n(.04)
        assert np.max(abs(decoded[end+n(.019):a-n(.019)]))<.002, key
        end = a+b
        s = decoded[a:end]
        v = round(rms(s),7)
        assert v>.008, key
        if write_levels:
            q['rms']=v
        else:
            assert abs(q['rms']-v)<.00015, key
        if q.get('loop'):
            # Compare the wrap delta with natural adjacent samples at both ends.
            local = np.diff(np.concatenate([s[-n(.04):],s[:n(.04)]]),axis=0)
            rel = np.max(abs(s[0]-s[-1])) / max(1e-5,np.quantile(abs(local),.995))
            assert rel<2.0, (key,rel)
            worst_join = max(worst_join,rel)
        else:
            assert max(np.max(abs(s[0])),np.max(abs(s[-1])))<.03, key
    assert len(decoded)==end+pad, (len(decoded),end+pad)
    print(f'{path.name}: {len(meta["clips"])} cues, {path.stat().st_size} bytes, '
          f'{len(decoded)/SR:.2f} s, peak {max_peak:.3f}, max loop edge/nearby p99.5 {worst_join:.2f}')


def package(name, opt, clips=None, *, channels=1, loops=(), quality=4):
    manifest = ROOT/'sources'/(name+'.json')
    path = ROOT/'data'/(name+'.ogg')
    if opt.check:
        verify(path,json.loads(manifest.read_text(encoding='utf8')))
        return
    meta={'sampleRate':SR,'channels':channels,'clips':{}}
    pad = np.zeros((n(.08),channels),dtype='<f4')
    pieces = [pad]
    pos = len(pad)
    for key,signal in clips.items():
        signal = np.asarray(signal,dtype='<f4').reshape(-1,channels)
        q = {'start':round(pos/SR,9),'duration':round(len(signal)/SR,9)}
        if key in loops:
            q['loop'] = True
        meta['clips'][key] = q
        pieces.extend([signal,pad])
        pos+=len(signal)+len(pad)
    args = ['-f','f32le','-ar',str(SR),'-ac',str(channels),'-i','-','-c:a','libvorbis',
            '-q:a',str(quality),'-fflags','+bitexact','-map_metadata','-1','-f','ogg','-']
    encoded = command(args,np.concatenate(pieces).tobytes())
    with tempfile.TemporaryDirectory() as work:
        staged = Path(work)/path.name
        staged.write_bytes(encoded)
        verify(staged,meta,write_levels=True)
        path.write_bytes(encoded)
        manifest.write_text(json.dumps(meta,indent=2)+'\n',encoding='utf8')


REFS = {
    'asph': ("2017/individual/Tovusound%20-%20Edward%20%3F%20Foleyart%20Collection%20Add-On%20Extended%20Footsteps/015_Foley_Footsteps_Asphalt_Boot_Walk_Fast_Run_Jog_Close.wav",
        1024,2881024,96000,1,'s24le','204a547624719235c63bbafd5034629835150dfdafa27d22aa51b19f186c28a3'),
    'lawn': ("2017/individual/Tovusound%20-%20Edward%20%3F%20Foleyart%20Collection%20Add-On%20Extended%20Footsteps/169_Foley_Footsteps_Grass_Sneaker_Walk_Fast_Run_Jog_Close.wav",
        1024,3169024,96000,1,'s24le','4534cdc09c8a9fe413fa252f14fc0a78714b63d036677ad67930363a34a7addb'),
    'steel': ("2017/individual/Tovusound%20-%20Edward%20%3F%20Foleyart%20Collection%20Add-On%20Extended%20Footsteps/237_Foley_Footsteps_Metal_Boot_Walk_Normal_Close.wav",
        577024,4033024,96000,1,'s24le','6ff48e8545ed67ef76e8bd6f4063445f26cc6539ad3150ec609746832f3674f5'),
    'rock': ("2017/individual/Tovusound%20-%20Edward%20%3F%20Foleyart%20Collection%20Add-On%20Extended%20Footsteps/289_Foley_Footsteps_Rocks_Sneaker_Jump_Land_On_Two_Feet_Close.wav",
        1024,2794624,96000,1,'s24le','84525af2484a73a407aa29b0a2b360be61a95b4227bb92dd985d5d8685dc8aeb'),
    'wool': ("2020/individual/Systematic-Sound%20-%20Sound%20Themes%20-%20Modern%20Cloth%20Foley%2001/SFX%20CLOTH%20Foley%20Jacket%20Synthetic%20Soft%20Shell%20Whoosh%20Flutter.wav",
        656,23347856,192000,2,'f32le','abfed74889aba28a5c9ced55e82d51c9856664a1070eb3b1645b1d0f69e673e4'),
    'mat': ("2019/individual/Studio%2023%20-%20Ultimate%20Footstep%20Collection/S23_SFX_Footsteps_Extras_Doormat_Scrapes_01.wav",
        680,2120360,96000,2,'s24le','b9c89066c0c0ded3a1f2da9348775de92fba9a7763f5975c253574d3e187d651'),
    'dirt': ("2019/individual/Studio%2023%20-%20Ultimate%20Footstep%20Collection/S23_SFX_Footsteps_Gravel_Loafers_Loops_Walk_Normal.wav",
        680,5184680,96000,2,'s24le','7288279e59e6aa76565c8d52a9b474013d5f05a083a4a0d27693cd1377867c41'),
    'bootA': ("2016/individual/Levan%20Nadashvili%20-%20Soldier%20Footsteps/FS%20Concrete%20Soldier%20Crouch%20N02.wav",
        44,460844,96000,2,'s24le','6af86de8b101f5b19f2fdb3439e08422151ba930a09cec48a19120be1b127825'),
    'bootB': ("2016/individual/Levan%20Nadashvili%20-%20Soldier%20Footsteps/FS%20Concrete%20Soldier%20Crouch%20N05.wav",
        44,460268,96000,2,'s24le','998be05ad2d43f9b2cc20e5d0487a1a823d818427d5739f0a8980ac6f1864d54'),
    'oak': ("2018/individual/The%20Sound%20Pack%20Tree%20-%20Footstep%20Loops/1879%20-%20Footsteps%20-%20Wooden%20Stairs%20-%20Down%20-%2080%20fpm%20-%20Loop.wav",
        576654,3744654,96000,1,'s24le','4756ebbf569ea0745abfe01f1f9348ed7f9c64756bf59434f4141a8cd7b3d728'),
    'woodA': ("2016/individual/Levan%20Nadashvili%20-%20Civilian%20Footsteps/FS%20Wood%20Civilian%20Crouch%20N03.wav",
        44,459692,96000,2,'s24le','f6fc803f864a3599fe6fe273ad19890116b77aa46e98fc302d08b48a9140bfda'),
    'woodB': ("2016/individual/Levan%20Nadashvili%20-%20Civilian%20Footsteps/FS%20Wood%20Civilian%20Crouch%20N05.wav",
        44,459692,96000,2,'s24le','9b28e86a17a63c2b449c22c6e87cafeb6b33ab49fa85b05f72d9e5d9e9feee62'),
    'dampA': ("2016/individual/Levan%20Nadashvili%20-%20Civilian%20Footsteps/FS%20Ground%20Civilian%20Walk%20N03.wav",
        44,402092,96000,2,'s24le','cf8a5b5681a70c083d8e1599bb1cc37a2499971f03b90da1f16ddaf87bcf10fc'),
    'dampB': ("2016/individual/Levan%20Nadashvili%20-%20Civilian%20Footsteps/FS%20Ground%20Civilian%20Walk%20N05.wav",
        44,402092,96000,2,'s24le','e97d94bf31a1b9825fe5e30db808ced365b11a113ad21bf104f9d2fd4a5cc84e'),
    'concourse': ("2016/individual/Filmnoise%20-%20Unusual%20Footsteps%20and%20Movements%20Vol.1/SNEAKER%20PLASTIC%20FLOOR%20MAT%20FOOTSTEP%20WALKING.wav",
        1024,1225024,48000,1,'s24le','294a9f6f29bc6d1c51d34db1a615a08cc690f4697d5af5cafc250ad17f25699c'),
    'rub': ("2020/individual/Wav%20Junction%20Sound%20Effects%20-%20Rocks/0093_Rock_Quick_Drag_On_Rock_003.wav",
        1024,289024,48000,2,'s24le','49b3287d4bb25061ea200a616b42877819ec4cb850f6be3f24e2b99621eddd04'),
    'rush': ("2020/individual/Wav%20Junction%20Sound%20Effects%20-%20Rocks/0119_Rock_Quick_Drag_On_Rock_029.wav",
        1024,289024,48000,2,'s24le','c7c8a1d03c82ac002de22fc936b8b456e444eafcef6e07239211e4db22d26a0e'),
}

def build(opt):
    tracks=inputs(opt, REFS, True)
    # Millisecond marks relative to each selected source span. Preserve heel,
    # sole and toe in a single play. The next heel is outside every edit.
    picks={
        'sole':('asph',[322,631,954,1259,1580,1885,2835,3470,3754,4080,5004,5647],.227,56),
        'soleSoft':('concourse',[1925,2484,3660,4216,5418,6052,7150,8347],.314,75),
        'iron':('steel',[1002,1751,2501,3273],.414,57),
        'stone':('rock',[990,2038,3056,4038],.357,52),
        'oak':('oak',[1181,1928,2678,3427],.406,64),
        'lawn':('lawn',[1608,1944,2290,2644,2970,3282,3628,4298],.26,78),
        'grit':('dirt',[591,1125,1693,2219,2834,3381,3934,4442],.339,80),
        'scrub':('mat',[227,772,1390,1891,2102,2577],.235,185),
        'fabric':('wool',[3673,5984,12180,14580],.37,193),
        'swipe':('wool',[8076,10211],.576,123)
    }
    # Per-material filters keep grit and leaves above a softer body layer.
    eq={'iron':'equalizer=f=2620:t=q:w=1.4:g=2.4','lawn':'highshelf=f=4900:g=-6',
        'oak':'equalizer=f=330:t=q:w=1:g=-2.4','soleSoft':'highshelf=f=2900:g=3.6',
        'stone':'equalizer=f=2540:t=q:w=1.1:g=3.3','grit':'highshelf=f=2300:g=3',
        'fabric':'lowpass=f=9700','swipe':'lowpass=f=10200'}
    def piece(key,i,pitch=1.0):
        if key in picks:
            track,at,seconds,hp=picks[key]
            start=n(at[i%len(at)]*.001)
        else:
            track=key+('B' if i%2 else 'A')
            start,seconds,hp=0,.335,68
        x=tracks[track][start:start+n(seconds)]
        x=filter_pcm(x,'highpass=f='+str(hp)+','+eq.get(key,'anull'),pitch)
        return fade(x,.0035,min(.072,.21*len(x)/SR))

    cues={}
    def mix(key,parts,target=.082):
        # Blend at the original onset. Gains compare each layer's energy,
        # independent of how long its decay was in the supplied recording.
        length=max(n(delay*.001)+len(x) for x,gain,delay in parts)
        v=np.zeros(length)
        for x,gain,delay in parts:
            first=n(delay*.001)
            v[first:first+len(x)] += x*gain/np.linalg.norm(x)
        v=compress(level(v,target),target*2.00,.55,11)
        v=level(v,target)
        peak=np.max(abs(v))
        if peak>.71:
            v=.83*np.tanh(v/.83)
        cues[key]=fade(v,.0025,.026)

    for i,pitch in enumerate([1.014,.981,.954,1.036]):
        tag=str(i+1)
        take=lambda role,j=i,p=1: piece(role,j,p*pitch)
        # Matte pavement, tar, and resonant paving use different strike
        # shapes and different grit-to-weight ratios with the same shoes.
        mix('concrete'+tag,[(take('boot',i,.97),.73,0),(take('soleSoft',i+4),.69,1),
                            (take('sole',i+6,.93),.36,17+i*3)])
        mix('asphalt'+tag,[(take('sole',i),1,0),(take('boot',i,1.1),.38,6),
                           (take('grit',i+2,1.06),.13,1)])
        mix('stone'+tag,[(take('stone',i,.96),.84,0),(take('soleSoft',i,.969),.49,19-i*2),
                         (take('boot',i,1.08),.36,3)])
        mix('wood'+tag,[(take('oak'),.97,0),(take('wood',i,.946),.41,3),
                        (take('sole',i+8,.85),.21,23+i*3)])
        mix('grass'+tag,[(take('lawn',i,.946),.78,0),(take('damp',i,.906),.81,4),
                         (take('lawn',i+4,1.084),.16,47-i*3)],.069)
        mix('gravel'+tag,[(take('grit',i),.99,0),(take('sole',i+6,1.02),.41,5),
                          (take('damp',i,1.17),.3,0)])
        mix('metal'+tag,[(take('iron',i,1.025),.98,0),(take('sole',i+4,.94),.27,8),
                         (take('boot',i),.21,6)])
        mix('cloth'+tag,[(take('fabric',i,.95),1,0)],.057)
        if i<3:
            mix('scuff'+tag,[(take('scrub',i,.95),1,0),(take('soleSoft',i+3,1.11),.15,4)],.059)
            rub=tracks['rush' if i==1 else 'rub']
            rub=filter_pcm(rub[n(.801 if i==1 else .631):],'highpass=f=236,lowpass=f=5900',.96-.12*i)
            mix('gritTurn'+tag,[(take('grit',i+4,.942),.87,0),(take('scrub',i+3,.81),.32,18),
                                (fade(rub,.008,.045),.21,0)],.069)
        if i<2:
            mix('hardLand'+tag,[(take('stone',i+1,.807),.98,0),(take('boot',i,.86),.54,4),
                                (take('stone',i+2,.89),.61,46+i*15),(take('soleSoft',i,.8),.37,81)],.097)
            mix('softLand'+tag,[(take('lawn',i+4,.83),.67,0),(take('damp',i,.835),.91,0),
                                (take('lawn',i+3,.88),.71,39+i*13),(take('grit',i,.96),.22,51)],.088)
            mix('swish'+tag,[(take('swipe',i,1.076),1,0)],.057)
    return cues


if __name__=='__main__':
    options_=options()
    package('footwork',options_,None if options_.check else build(options_),quality=5)
