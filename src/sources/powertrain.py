"""Build the two GT soundtracks from GDC source recordings.

See docs/audio.md for the source terms and build commands.
Requires Python 3.10+, NumPy and FFmpeg with libvorbis. This is an offline
production tool. Do not place the original recordings in the served project.
"""
import argparse
import json
import math
import subprocess
import tempfile
from pathlib import Path
from sonniss import locate

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / 'sources'
RECORDINGS = json.loads((SOURCES / 'powertrain-sources.json').read_text(encoding='utf-8'))
RATE = 44100
GAP = round(.080 * RATE)
GUARD = round(.054 * RATE)
INDEX = {}
MIXES = {}
USED = set()


def decode(name, at, length, hz=35, eq='', channels=0, rate=RATE):
    name = str(name)
    USED.add(name)
    # Keep all resampling and filtering in float. Some location recordings
    # have recoverable peaks above 0 dBFS when summed.
    args = ['ffmpeg', '-nostdin', '-v', 'error', '-ss', str(at), '-i', str(INDEX[name]), '-t', str(length)]
    filters = ['aformat=sample_fmts=fltp']
    if channels:
        filters.append('pan=mono|c0=c' + str(channels - 1))
    filters.append('highpass=f=' + str(hz))
    if eq:
        filters.append(eq)
    args += ['-af', ','.join(filters), '-ac', '1', '-ar', str(rate), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.check_output(args), dtype='<f').astype('d')


def rms(x):
    return float(np.sqrt(np.mean(x*x)))


def normalized(x, target):
    return x * (target / max(1e-9, rms(x)))


def envelope(x, strength=.85, width=.125):
    # Level changes more slowly than a combustion cycle, with limited boost
    # through transitions in the source. Preserve small changes in load.
    n = int(width * RATE)
    e = np.pad(x*x, n, mode='reflect')
    s = np.concatenate([[0], np.cumsum(e)])
    e = np.sqrt(np.maximum((s[2*n+1:] - s[:-2*n-1]) / (2*n+1), 1e-14))
    return x * np.clip(np.median(e)/e, .37, 2.65)**strength


def smooth(t):
    return t*t*(3-2*t)


def join(x, n, count):
    """Make a circular shingle. Offset the seam from the crossfade."""
    a, b = x[:count], x[n:n+count]
    corr = np.clip(np.mean(a*b)/(rms(a)*rms(b)), -.12, 1.)
    t = smooth(np.linspace(0., 1., count))
    y = x[:n].copy()
    y[:count] = (a*t + b*(1-t))/np.sqrt(1-2*t*(1-t)*(1-corr))
    return np.roll(y, -(n+count)//2)


def aligned(x, order, rpm, track):
    """Flatten a short load ramp to a constant crank rate.

    track contains (time, frequency) pairs for one strong engine order. Fit
    its local phase after heterodyning against that guide. This preserves the
    original relationships of higher orders, induction hiss and combustion.
    """
    sample_rate = 2 * RATE
    t = np.arange(len(x)) / sample_rate
    guide = np.interp(t, *zip(*track))
    theta = 2.*np.pi*np.cumsum(guide) / sample_rate
    signal = x*np.exp(-1j*theta)
    n = round(.068 * sample_rate)
    kernel = np.hanning(2*n)
    taps = np.arange(n, len(x)-n, round(.010*sample_rate))
    phase = np.unwrap(np.angle([np.sum(kernel*signal[i-n:i+n]) for i in taps]))
    phase = np.convolve(np.pad(phase, (7, 7), mode='edge'), np.hanning(15)/7., mode='valid')
    corrected = theta + np.interp(t, taps/sample_rate, phase)
    if np.min(np.diff(corrected)) <= 0:
        raise ValueError('Nonmonotone engine phase')
    f = rpm * order / 60.
    start = corrected[n] / (2*np.pi)
    end = corrected[-n] / (2*np.pi)
    at = np.arange(start, end, f/RATE)
    # Use source at 88.2 kHz to suppress resampling artifacts. Filter
    # before interpolation to maintain a clean playback octave above.
    y = np.interp(at*2*np.pi, corrected, x)
    return envelope(y)


def band(name, source, at, length, rpm, order, track, eq='', hz=30, gain=.148):
    x = decode(source, at, length, hz, 'lowpass=f=10600' + (','+eq if eq else ''), rate=2*RATE)
    y = aligned(x, order, rpm, track)
    # Whole four-stroke cycles at the reference speed, including the seam.
    period = 120*RATE/rpm
    count = min(len(y)//4, round(.238*RATE))
    cycles = int((len(y)-count) / period)
    if cycles < 3:
        raise ValueError('Too few cycles ' + name)
    n = round(period*cycles)
    start = (len(y)-count-n)//2
    y = join(y[start:], n, count)
    # Phase-lock the fourth order across the intake and exhaust curves.
    k = 8*cycles
    fft = np.fft.rfft(y)
    if abs(fft[k]) < abs(fft[k//2])*.35:
        k //= 2
    y = np.roll(y, round(np.angle(fft[k])*len(y)/(k*2*np.pi)))
    add(name, y, gain, True, round(cycles*120*RATE/n, 3))


def bed(name, source, at, length, hz, eq='', gain=.126, width=.16, level=.86):
    x = envelope(decode(source, at, length, hz, eq), level, width)
    count = min(len(x)//4, round(width*RATE))
    y = join(x, len(x)-count, count)
    add(name, y, gain, True)


def take(source, start, duration, hz=40, eq='', fade=.075, attack=.002, level=0, speed=1.0):
    x = decode(source, start, duration, hz, eq)
    if level:
        x = envelope(x, level, .045)
    if speed != 1.:
        x = np.interp(np.arange(0,len(x)-1,speed), np.arange(len(x)), x)
    n = min(len(x)//2, round(attack * RATE))
    x[:n] *= smooth(np.linspace(0, 1, n))
    n = min(len(x)//2, round(fade * RATE))
    x[-n:] *= smooth(np.linspace(1, 0, n))
    return x


def layer(*parts):
    y = np.zeros(max(round(offset*RATE)+len(x) for x, _, offset in parts))
    for x, weight, offset in parts:
        i = round(offset * RATE)
        y[i:i+len(x)] += normalized(x, weight)
    return y


def add(name, x, target=.112, loop=False, rpm=0):
    # Only saturate the tops of the highest crests. The mixer's limiter
    # should still have room for a second contact and the live engine.
    y = normalized(x - np.mean(x) if loop else x, target)
    peak = np.max(np.abs(y))
    if peak > .93:
        y *= max(.63, .92 / peak)
        y = np.sign(y)*(np.minimum(abs(y), .55)+.29*np.tanh(np.maximum(abs(y)-.55, 0)/.29))
    if name in MIXES:
        raise KeyError(name)
    MIXES[name] = y, loop, rpm

def powertrain():
    # The 458 intake runs from cold idle to a full pull. The fundamental
    # of the useful harmonic group changes from fourth to second order as
    # the throttle opens. The recording stays on the same onboard mic.
    edge = 'highshelf=f=1150:g=2'
    band('idle','intake',354.03,1.20,950,4,
         [(0,64),(.25,67.5),(.66,68.4),(1.03,67.6),(1.2,65)], edge, gain=.14)
    band('motor1','intake',77.31,2.22,1390,4,
         [(0,87),(.45,89),(.92,90.1),(1.42,89.8),(2.17,89)], edge)
    band('motor2','intake',149.13,2.63,2100,4,
         [(0,97),(.35,104),(.9,118.6),(1.55,138),(2.2,160),(2.63,173)], edge)
    band('motor3','intake',151.53,2.19,3100,4,
         [(0,166),(.65,189),(1.33,211),(2.12,239)], edge)
    band('motor4','intake',154.48,2.39,4300,6,
         [(0,408),(.36,427),(.97,461),(1.67,502),(2.35,547)], 'equalizer=f=525:t=q:w=1.1:g=-3')
    band('motor5','intake',93.19,2.58,5900,6,
         [(0,582),(.96,633),(1.55,664.5),(2.46,711.2)], 'equalizer=f=650:t=q:w=1:g=-2.3')
    band('motor6','intake',158.83,2.41,7300,2,
         [(0,222.5),(.32,229),(.92,241),(1.55,254),(2.25,269)], 'equalizer=f=490:t=q:w=1:g=-2')

    # Unloaded V8 idle recorded behind the tailpipe. Switch to the 488
    # loaded exhaust as the accelerator opens. Keep its rasp separate.
    band('exhaust1','carry',.54,3.54,950,4,
         [(0,63),(1,63),(2.5,63.4),(3.54,61.8)], 'highshelf=f=490:g=2', gain=.144)
    band('exhaust2','exhaust',.61,1.48,1940,2,
         [(0,65.3),(.215,72.5),(.365,74.7),(.515,78.7),(.815,86.4),(1.265,96.7),(1.48,101.2)], 'lowpass=f=5000')
    band('exhaust3','exhaust',3.44,2.17,2800,2,
         [(0,90.8),(.51,96),(.81,99.1),(1.62,105.7),(2.17,111.5)], 'equalizer=f=407:t=q:w=2.1:g=-2.3')
    band('exhaust4','exhaust',8.14,3.19,4150,2,
         [(0,136),(1,141.7),(2,146),(3.18,148)])
    band('exhaust5','exhaust',17.21,3.42,5350,4,
         [(0,349),(.95,354.5),(1.72,358),(2.72,360),(3.42,362.2)], 'equalizer=f=355:t=q:w=2.2:g=-3')
    band('exhaust6','exhaust',29.42,2.86,6780,4,
         [(0,436),(.8,453),(1.79,467),(2.85,481.2)], 'equalizer=f=444:t=q:w=2.2:g=-4')

    add('start', take('superfast',2.253,2.20,45,'highshelf=f=1400:g=3',.415,.008,.55,1.063),.15)
    add('shift1', layer((take('m4',17.27,.335,110,'lowpass=f=2750',.137,.044),.55,0),
                        (take('clutch',.261,.32,52,fade=.119,speed=1.18),.85,.038)),.119)
    add('shift2', layer((take('m4',20.327,.343,120,'lowpass=f=2730',.159,.044),.56,0),
                        (take(107,6.14,.25,53,fade=.083,speed=.90),.78,.007),
                        (take(45,.006,.20,78,fade=.082),.38,.042)),.119)

    # Low texture and near-contact tread come from separate frequency
    # regions. The caller can mix a scrub before the wheels start shrieking.
    bed('roll','ride',.52,6.39,137,'highshelf=f=690:g=16,lowpass=f=7300',.132,.27,.81)
    bed('skid','skid',114.39,3.05,475,'equalizer=f=1040:t=q:w=1.1:g=-3,lowpass=f=8500',.116,.32,.91)
    bed('scrub','scrub',18.49,1.21,190,'lowpass=f=4400',.113,.13,.81)
    add('horn', take('horn',15.845,.55,170,'highshelf=f=3100:g=-2',.145,.011),.176)

def coachwork():
    # Distinct surfaces and transient shapes let the collision mixer place
    # kinetic weight, crumple and small debris at different positions/times.
    add('metal1', layer((take(23,0,.74,116,fade=.21,attack=.001),1.,0),
                        (take(54,.588,.32,69,fade=.112,speed=.84),.72,.008)),.16)
    add('metal2', layer((take(24,.005,.696,140,fade=.256,attack=.001),1.,0),
                        (take('jolt',.143,.46,110,fade=.12,speed=.81),.59,.013)),.16)
    add('metal3', layer((take(22,.008,.41,90,fade=.114,attack=.001),1.,0),
                        (take('slam',.113,.648,61,fade=.205,speed=1.18),.71,.009)),.16)
    add('crumple1', layer((take(22,.349,1.32,80,fade=.246,attack=.024,level=.51,speed=.89),.82,0),
                         (take(157,.282,1.46,137,fade=.36,level=.44,speed=1.13),.53,.063)),.128)
    add('crumple2', layer((take(23,.133,.966,84,fade=.184,attack=.008,level=.65,speed=.89),.77,0),
                         (take(24,.48,.86,194,fade=.22,attack=.014,level=.46,speed=1.06),.44,.107),
                         (take(20,.954,.952,275,fade=.211,level=.27,speed=.84),.31,.19)),.126)
    bed('rub1','metal',1.29,1.14,168,'highshelf=f=2250:g=-3,lowpass=f=6800',.117,.085,.91)
    bed('rub2','squeak',20.91,1.12,185,'equalizer=f=2830:t=q:w=.9:g=-5,lowpass=f=5650',.114,.084,.94)
    add('glass1', layer((take(16,0,.862,385,fade=.178,attack=.0005),.86,0),
                        (take(154,.663,.692,830,fade=.19,speed=1.18),.32,.031)),.111)
    add('glass2', layer((take(17,0,.53,640,fade=.135,attack=.0004),.72,0),
                        (take(15,.009,.759,360,fade=.19,attack=.001,speed=.85),.51,.023)),.111)
    add('debris1',layer((take(20,.823,1.134,328,fade=.258,attack=.023),.65,0),
                        (take(16,.121,.84,950,fade=.27,attack=.023,speed=.74),.26,.08)),.102)
    add('debris2',layer((take(157,.715,1.405,304,fade=.413,attack=.011,speed=1.14),.41,0),
                        (take(154,.722,.866,700,fade=.262,attack=.041,speed=1.09),.35,.058),
                        (take(23,.895,.271,615,fade=.108,speed=.82),.29,.487)),.104)
    add('thud1', take(24,.032,.462,30,'lowpass=f=282',.251,.008,speed=.76),.18)
    add('thud2', take(22,.421,.522,29,'lowpass=f=348',.203,.01,speed=.79),.18)
    add('cabinHit', layer((take(12,2.437,.504,47,'lowpass=f=1240',.165,.005,speed=.84),.84,0),
                         (take(45,0,.27,112,fade=.124,speed=.76),.36,.032)),.146)

    # Let the door animator call each of these at its actual contact point.
    add('unlock',layer((take(404,.337,.37,112,fade=.121,speed=1.28),.7,0),
                       (take(404,.949,.252,135,fade=.122,speed=1.23),.59,.091)),.119)
    add('handle',take(57,2.62,.263,121,fade=.082,speed=1.12),.116)
    add('open1',layer((take(57,.055,.409,78,fade=.144),.94,0),
                      (take(149,.331,1.13,134,fade=.295,level=.47,speed=1.4),.24,.077)),.123)
    add('open2',take(57,4.872,.543,72,fade=.191,level=.38,speed=.87),.123)
    add('close1',take(65,.062,.425,41,fade=.166,speed=.89),.136)
    add('close2',take(149,3.987,.646,57,fade=.179,level=.21),.136)
    add('insideClose',take(12,4.655,.551,36,'lowpass=f=5950',.148,speed=.96),.142)
    add('seat', layer((take('leather',15.196,.806,105,fade=.227,attack=.025,level=.51,speed=.79),.74,0),
                     (take('leather',17.35,.474,136,fade=.161,attack=.023,level=.46,speed=.83),.43,.238)),.099)
    add('belt', layer((take(406,2.17,.454,280,fade=.131,attack=.031,speed=1.34),.15,0),
                     (take(68,.79,.42,138,fade=.158,speed=1.07),.63,.069),
                     (take(138,4.032,.183,238,fade=.073),.45,.193)),.092)
    add('shift',take(107,.863,.527,91,fade=.124,speed=1.15),.109)
    add('blinker1',take(69,.084,.132,163,fade=.056,speed=1.02),.101)
    add('blinker2',take(404,.966,.116,259,fade=.041,speed=1.39),.101)

def verify(bank, desc, pcm):
    peak = float(np.max(np.abs(pcm)))
    if not (np.isfinite(pcm).all() and peak <= .985):
        raise ValueError(f'{bank} decoded peak {peak:.3f}')
    worst, ripple = 0., 0.
    previous = 0
    for name, q in desc['clips'].items():
        start, size = (round(q[key] * RATE) for key in ('start','duration'))
        x = pcm[start:start+size]
        if start-previous < GAP or len(x) != size:
            raise ValueError(f'{name} invalid cue position')
        previous = start + size
        level = round(rms(x), 6)
        if level < .04 or level > .22 or abs(q.get('rms', level) - level) > .002:
            raise ValueError(f'{name} decoded level {level}')
        q['rms'] = level
        if q.get('loop'):
            # A cycle should sound the same as the encoded guard region.
            # This catches truncated decoders and sample index drift.
            slope = float(np.percentile(np.abs(np.diff(x)), 99.9))
            seam = float(abs(x[0]-x[-1]))/slope
            mismatch = max(rms(x[:768]-pcm[previous:previous+768]),
                           rms(x[-768:]-pcm[start-768:start]))
            if seam > 1.25 or mismatch > .07*level:
                raise ValueError(f'{name} discontinuity {seam:.2f}, loop mismatch {mismatch/level:.2%}')
            worst = max(worst,seam)
        if q.get('rpm'):
            n = size // 4410
            envelopes = x[:n*4410].reshape(n,-1)
            variation = np.ptp(10*np.log10(np.mean(envelopes**2, axis=1)))
            spectrum = abs(np.fft.rfft(x*np.hanning(size)))
            frequency = int(np.argmax(spectrum))*RATE/size
            order = frequency*60./q['rpm']
            if variation > 4.2 or abs(order-round(order)) > .065 or order < 1.8:
                raise ValueError(f'{name} order {order:.2f}, variation {variation:.2f}')
            ripple = max(ripple,variation)
    print(f'{bank} {len(desc["clips"])} cues, {len(pcm)/RATE:.2f}s, '
          f'peak {peak:.3f}, worst seam/p99.9 {worst:.3f}, order ripple {ripple:.2f} dB')


def unpack(path):
    data = subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(path),'-f','f32le','-'])
    return np.frombuffer(data, dtype='<f')


def encode(bank, quality=10):
    clips = {}
    desc = {'sampleRate':RATE, 'clips':clips}
    buf = [np.zeros(GAP)]
    pos = GAP
    for name, (x, loop, rpm) in MIXES.items():
        if loop:
            # Encode neighbours of each loop too. MDCT windows and WebAudio
            # resampling then see valid waveforms, not the silence between cues.
            buf.append(x[-GUARD:])
            pos += GUARD
        q = clips[name] = {'start':round(pos/RATE, 9), 'duration':round(len(x)/RATE, 9)}
        if loop:
            q['loop'] = True
        if rpm:
            q['rpm'] = rpm
        buf.append(x)
        pos += len(x)
        if loop:
            buf.append(x[:GUARD])
            pos += GUARD
        buf.append(np.zeros(GAP))
        pos += GAP
    pcm = np.concatenate(buf).astype('<f')
    args = ['ffmpeg','-v','error','-f','f32le','-ar',str(RATE),'-ac','1','-i','-',
            '-map_metadata','-1','-c:a','libvorbis','-q:a',str(quality),'-f','ogg','-']
    packet = subprocess.check_output(args, input=pcm.tobytes())
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder)/(bank+'.ogg')
        path.write_bytes(packet)
        decoded = unpack(path)
    if abs(len(decoded)-len(pcm)) > 512:
        raise ValueError(f'{bank} unexpected codec delay')
    verify(bank, desc, decoded)
    MIXES.clear()
    return desc,packet


def write(bank, desc, packet):
    output = ROOT/'data'/(bank+'.ogg')
    cfg = SOURCES/(bank+'.json')
    tmp = output.with_suffix('.ogg.new')
    tmp.write_bytes(packet)
    tmp.replace(output)
    cfg.write_text(json.dumps(desc,indent=2)+'\n',encoding='utf-8')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    mode = cli.add_mutually_exclusive_group(required=True)
    mode.add_argument('--check', action='store_true', help='Verify the shipped game cues without downloading')
    mode.add_argument('--folder', type=Path, help='Private folder of unpacked licensed WAV files')
    opts = cli.parse_args()
    if opts.check:
        for bank in ['powertrain','coachwork']:
            desc = json.loads((SOURCES/(bank+'.json')).read_text(encoding='utf-8'))
            verify(bank, desc, unpack(ROOT/'data'/(bank+'.ogg')))
        return
    INDEX.update(locate(opts.folder, RECORDINGS))
    powertrain()
    p = encode('powertrain')
    coachwork()
    c = encode('coachwork')
    if len(p[1])+len(c[1]) > 2300000:
        raise ValueError('Sound budget exceeded')
    if USED != set(RECORDINGS):
        raise ValueError('Unexpected source list ' + repr(USED ^ set(RECORDINGS)))
    write('powertrain', *p)
    write('coachwork', *c)


if __name__ == '__main__':
    main()
