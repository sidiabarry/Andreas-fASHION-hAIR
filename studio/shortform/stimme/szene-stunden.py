"""„Frueher ein paar Stunden": Wanduhr rast, bremst, goldener Ring fuellt drei Viertel und die Stunde; Feder landet auf der Tresse"""
from gemein import *
D=18.1; N=543
def uhr(t):
    z=9+5.*c(t,.15,2.2)**1.5 if t<2.22 else mix(14,12,feder_(t,2.24,1.1,5.5)) if t<3.05 else 12.
    r=0.
    if t>=3.02: a=feder_(t,3.05,1.3,9)*.75; b=feder_(t,3.80,1.3,9)*.25; r=min(1,max(0,a+b)); z=12+a+b
    if t>5.6: z,r=13.,1.
    if t>16.5: u=W(c(t,16.55,17.95)); z,r=mix(13,9,u),1-u
    return dict(x=.345,y=.375,mass=1.06,dreh=-5,kipp=3,winkel=0,zeit=z,ring=r if r<.998 else 1.,z=.012)
S1=spur('stunden',11.8,12.72,(.458,.733)); S0=spur('stunden',11.3,11.84,(.458,.733),True); S=lambda t:S1(t) if t>=11.82 else S0(max(t,11.31))   # Oberkante der Tresse, von 11.8 vor und zurueck verfolgt
def feder(t):
    f=c(t,7.55,11.55); x=.80+.17*math.sin(2*math.pi*(t-7.55)/2.05); y=-.25+1.60*f+.05*math.sin(4*math.pi*(t-7.55)/2.05); ro=-62-34*math.cos(2*math.pi*(t-7.55)/2.05); ki=-30+22*math.sin(2*math.pi*(t-7.55)/2.05); dr=26*math.cos(2*math.pi*(t-7.55)/2.05+.8); z=.85
    l=W(c(t,10.9,11.58)); p=S(t); wipp=math.exp(-4*max(0,t-11.55))*math.sin(11*max(0,t-11.55)); q=welt(p[0]-.02,p[1]-.022-.010*wipp,.9)
    return dict(x=mix(x,q[0],l),y=mix(y,q[1],l),roll=mix(ro,-93+4*wipp,l),kipp=mix(ki,-34,l),dreh=mix(dr,6,l),z=mix(z,.9,l),mass=.95)
if __name__=='__main__':
    auftrag('stunden',dict(wanduhr=(uhr,[(0,D)],[20,40,700,740]),feder=(feder,[(7.55,12.72)],[360,0,1152,1700])),N)
