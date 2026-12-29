"""Build the stereo field and passing-traffic cues for Manhattan.

See docs/audio.md for the recordings and build instructions.
"""
import numpy as np
from footwork import options, inputs, n, rms, level, fade, filter_pcm, compress, package


REFS = {
    'traffic': ("2018/individual/Articulated%20Sounds%20-%20Busy%20Streets%20Ambience/BUSY%20STREET%20bridge%20pathway%2C%20car%20traffic%2C%20bike%20path%2C%20few%20tourists%2C%20Brooklyn%20Bridge%20New%20York%20USA%2C%20LOOP.LR.wav",
        19584376,35712376,96000,2,'s24le','d1b9eb35fde8f30b9d9e531c89ba2215f9d7584751c2d4e67fc95c5797a8e56c'),
    'quiet': ("2020/individual/Coll%20Anderson%20-%20AMBISONICS%20A%20-%20Quite%20NYC/AMBISONICS_A%20EXT%20NYC%2023rd%20between%208th%20and%209th%20Ave%20Moring%2002.wav",
        63360680,91008680,96000,4,'s24le','3b57eac911813e6db2a507ed858859e1076225e10b4b6a5c21d030cea3308d88'),
    'crowd': ("2020/individual/Sonik%20Sound%20Library%20-%20Spatial%20Crowds/Ambience%2C%20Town%2C%20Turistic%20Main%20Square%2C%20Crowd%20Chattering%2C%20No%20Traffic-Stereo.wav",
        10081042,16705042,48000,2,'s24le','91a7c3b8009576db944846983adad8c524a103946a2b14bec5b5f7181f437f29'),
    'birds': ("2020/individual/Articulated%20Sounds%20-%20Nature%20in%20the%20City/AMB%20SUBURB%20Crow%20in%20City%2C%20Sparrow%20Chirps%2C%20Montreal%2C%20Canada%2C%20LOOP.wav",
        6336316,20736316,96000,2,'s24le','bb6c76f094352d5e6335e7937ac49c2a2b68f6bb1adbcc87751c5408098ad28f'),
    'water': ("2020/individual/Wav%20Junction%20Sound%20Effects%20-%20Rivers%20%26%20Streams/0005_Water_River_Medium_Flow_Medium_Distance.wav",
        3745024,9793024,48000,2,'s24le','8dacb0d0e624a1b792a6377534755251d6e666772f04c3ca11870853042c1806'),
    'honk': ("2018/individual/Pole%20Position%20-%20Chevrolet%20Silverado%202012%20Tow%20Truck/chevrolet_silverado_tow_truck_t24_onbrd_var_sfx_horn_various_engine_right_PZM.wav",
        680,5760680,96000,1,'s24le','5e8d93306885ab4290eec50641492dec20bb0892bc23308eeccf28a8b025529d'),
    'toot': ("2020/individual/Pole%20Position%20-%20Toyota%20Corolla%201998%20Rally%20car/Toyota%20Rally%20Car%2C%20t11%2C%20Var%20SFX%2C%20Horn%2C%20Various%2C%20Interior%2C%20AMBEO2.wav",
        680,4032680,96000,1,'s24le','4d32d1f17ee3e3d5847ce15ed57003ac51a0d6eb1bd5687b0614d3669b63bccc'),
    'truck': ("2020/individual/FLYSOUND%20-%20URAL%204320%20Diesel/URL1711A%20Truck%20Ural%20Spot%20A%20Details%20Air%20Exterior.wav",
        680,14400680,96000,2,'s24le','0d997905196c82cb3f59249f69e70d53c0be14bf4447da93d7ee6cbf7f6751a6'),
    'passby': ("2020/individual/aXLsound%20-%20Urban%20Passes%20By/UPB%20-%20010%20-%20Source%20-%20%20car%20medium%20pass%20by%20blurry%20C.wav",
        672,3456672,96000,1,'s24le','8544f3c6a2a4c5a4ca4df13c7fad9ab653b17327b77d6828ca5fd716fed041d0'),
    'civic': ("2019/individual/Airborne%20Sound%20-%20Vehicles%20Car%20Sound%20Effects%201%20Elements/Honda%2CCivic%2C2001%2CBy%2CWet%2C50%20kph%2CIntrepid.wav",
        1728716,14976716,96000,2,'s24le','a9c400bed31d1496d527eaa3bc3e54944b074645385c95ebeb70576b7927cc19'),
    'cruise': ("2020/individual/Sound%20Sower%20-%20Vehicles%20Pass-by/4%20MKH8020%2C%20Vehicles%2C%20traffic%2C%20cars%2C%20road%2C%20rural%2C%20single%2C%20moderate%20speed%2C%20MKH8020%204.wav",
        1036,8295436,192000,2,'s24le','18e33c5e7f373f418a568717ca66fa0b5977c1c228b556991b718297eea7ca08'),
    'mercedes': ("2020/individual/Pole%20Position%20-%20Mercedes%20AMG%20C63%202009/Mercedes_C63_t12_Var_SFX_Horn_Various_Holophone.wav",
        680,20736680,96000,4,'s24le','979f08cbf6c5c6c60e90c68d510cf9db00917557ac857e8220cca09381b0c3e3'),
    'sparrows': ("2020/individual/Articulated%20Sounds%20-%20Nature%20in%20the%20City/AMB%20SUBURB%20Solo%20Bird%20Call%2C%20Early%20Morning%2C%20Distant%20Traffic%20Passbys%2C%20Montreal%2C%20Canada%2C%20LOOP.wav",
        12672346,25344346,96000,2,'s24le','5318b763123bd76c4096f61373c514a7875bff93254cfce853efaaed66c4a0a8'),
    'birdPark': ("2019/individual/2496SoundEffects%20-%20Surround%20In%20the%20Park%205.1%20-%20Stereo/Park%20Residential%2C%20Birds%2C%20Wind%2C%20Crows%20_STEREO.wav",
        3457024,9793024,48000,2,'s24le','163b0333c64d029767d765eb7003ebbfb79de1a434e5c089f3a8088efb99da0f'),
    'theatre': ("2020/individual/Coll%20Anderson%20-%20AMBISONICS%20A%20-%20Quite%20NYC/AMBISONICS_A%20EXT%20NYC%20Times%20Square%20Evening%2001.wav",
        25344680,56448680,96000,4,'s24le','d567a303b8e1d91047721362d829542caa108909bfee154e5408e219056c5676'),
    'downtown': ("2016/individual/ShapingWaves%20-%20%20NEW%20YORK/SW010_New_York_City_Room_Tone_Lower_Eastside_Window.WAV",
        48384656,62208656,96000,2,'s24le','6e2f5f307d503917f53475ddf62b7a4b32262ec69d2d29676f44c47e3537a8e9'),
    'breeze': ("2020/individual/Articulated%20Sounds%20-%20Nature%20in%20the%20City/WEATHER%20WIND%20City%20Street%2C%20Wind%20in%20Trees%2C%20Strong%2C%20Foliage%20Rustle%2C%20Gust%20Wash%2C%20Subtle%20Creaks%20%26%20Noises%2C%20Montreal%2C%20Canada%2C%20LOOP.wav",
        59904376,74304376,96000,2,'s24le','9367fae504af86c1d922831e70afb1876b55bda52265c60c8166af9332456313'),
}

def stereo(x,width):
    if x.shape[1]==1:
        return np.repeat(x,2,axis=1)
    if x.shape[1]==4:
        # Use a front/back pair on each side of the four-capsule field.
        # This deliberate stereo fold is for playback under a moving listener.
        x=x[:,[0,1]]+.48*x[:,[2,3]]
    centre=x.mean(1)[:,None]
    side=x[:,:2]-centre
    return centre+side*width


def wrap(x,duration):
    # Equal-power overlap plus a boundary chosen where both channels are quiet.
    # Never fade the bed to zero when looping or skew the two channel lengths.
    size=n(duration)
    seam=len(x)-size
    assert n(.45)<seam<size
    a=np.linspace(0,np.pi/2,seam)[:,None]
    join=x[size:]*np.cos(a)+x[:seam]*np.sin(a)
    out=np.concatenate([join,x[seam:size]])
    edge=np.max(abs(out),axis=1)
    clicks=np.max(abs(np.diff(out,axis=0)),axis=1)
    # An isolated zero crossing on a loud note still leaks into a silent
    # neighbour through the Vorbis overlap. Include 20 ms on either side.
    d=np.cumsum(np.r_[0,np.mean(out*out,axis=1)])
    count=n(.02)
    i=np.arange(count+2,len(edge)-count-2)
    energy=np.sqrt((d[i+count]-d[i-count])/(2*count))
    score=edge[i]+edge[i-1]+.6*clicks[i-1]+1.32*energy
    return np.roll(out,-i[np.argmin(score)],axis=0)


def build(opt):
    sounds=inputs(opt,REFS,False)
    def mix(layers):
        return sum(level(stereo(sounds[key][n(t0):n(t1)],width),gain)
                   for key,t0,t1,gain,width in layers)
    def shape(key,filters,width=.63):
        return filter_pcm(stereo(sounds[key],width),filters)

    cues={}
    def bed(key,raw,filters,length,rms_target,ratio=.43):
        v=filter_pcm(raw,filters)
        v=compress(level(v,rms_target),rms_target*1.58,ratio,82)
        v=wrap(v,length)
        cues[key]=level(v,rms_target)

    # The two Manhattan ambisonic recordings are complemented with a
    # raised-road field and a window down on the Lower East Side.
    bed('streetBusy',mix([('theatre',.65,26.65,1,.99),('traffic',1.,27.,.73,.71)]),
        'highpass=f=51,equalizer=f=172:t=q:w=1.32:g=-2,highshelf=f=1650:g=3.8',
        23.357,.092)
    bed('streetQuiet',mix([('quiet',.31,23.81,1,.95),('downtown',.02,23.52,.409,.72)]),
        'highpass=f=47,equalizer=f=194:t=q:w=1.25:g=-1.5,highshelf=f=2040:g=3.2',
        20.713,.081)
    bed('crowd',stereo(sounds['crowd'][n(.2):n(18.12)],.91),
        'highpass=f=145,lowpass=f=6500,equalizer=f=500:t=q:w=.78:g=-2.7',
        15.413,.079,.54)
    # Keep the chorus subordinate to footsteps. Separate wind and water
    # beds respond to their own map regions in the game.
    distant=shape('birdPark','highpass=f=715,highpass=f=1070,highshelf=f=3200:g=4',.83)
    chirps=shape('birds','highpass=f=3700,highpass=f=4700',.7)
    calls=shape('sparrows','highpass=f=640,lowpass=f=7200',.79)
    chorus=level(distant,.74)+level(chirps[n(1):n(23)],.61)+level(calls,.51)
    bed('parkBirds',chorus,'highpass=f=450,lowpass=f=9450',19.673,.062,.68)
    bed('trees',stereo(sounds['breeze'][n(1):n(24)],.96),
        'highpass=f=185,highshelf=f=6300:g=-3',20.089,.073,.29)
    bed('water',stereo(sounds['water'][n(1):n(19.4)],1.12),
        'highpass=f=135,equalizer=f=812:t=q:w=.74:g=-4.3,highshelf=f=3390:g=2',
        16.119,.076,.27)
    loops=tuple(cues)

    def hit(key,source,begin,end,filters,pitch,width,gain,fi,fo):
        x=stereo(sounds[source][n(begin):n(end)],width)
        y=filter_pcm(x,filters,pitch)
        v=compress(level(y,gain),1.55*gain,.46)
        v=level(fade(v,fi,fo),gain)
        # Leave transient room for the engine, tire, cabin and contact layers.
        cues[key]=v*min(1,.71/np.max(np.abs(v)))
    # Point-source sounds have a narrow stereo image. The game supplies
    # direction, distance and a Doppler factor using the live actor.
    hit('horn1','mercedes',.421,1.135,'highpass=f=184,lowpass=f=4980',1,.18,.114,.026,.203)
    hit('horn2','honk',.013,.713,'highpass=f=172,highshelf=f=1740:g=-3.7',1,0,.102,.02,.162)
    hit('horn3','toot',.117,.886,'highpass=f=206,highshelf=f=985:g=4',1.07,0,.12,.032,.173)
    # Each pass is centred on the nearest approach.
    hit('pass1','cruise',1.05,3.97,'highpass=f=52,highshelf=f=2430:g=3.1',.95,.57,.087,.538,.754)
    hit('pass2','civic',5.68,10.13,'highpass=f=69,highshelf=f=4200:g=-1.4',1.03,.62,.088,.61,.77)
    hit('pass3','passby',4.42,8.99,'highpass=f=68,highshelf=f=2350:g=2.7',1.,0,.086,.848,.96)
    hit('busHiss1','truck',1.125,2.122,'highpass=f=251,lowpass=f=8250',.82,.28,.087,.039,.218)
    hit('busHiss2','truck',3.52,4.552,'highpass=f=204,lowpass=f=7120',.91,.26,.083,.035,.196)
    return cues,loops


if __name__=='__main__':
    opt=options()
    cues,loops=(None,()) if opt.check else build(opt)
    package('streetscape',opt,cues,channels=2,loops=loops,quality=4.7)
