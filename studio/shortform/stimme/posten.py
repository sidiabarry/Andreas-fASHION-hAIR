"""python posten.py <ziel.html>: baut aus docs/REELS-ANDREAS-STIMME-TEXTE.md die Handy-Seite zum Posten (Termine, Texte mit Kopier-Knopf). Vorlage: posten.html, Gegenstaende: wand/<reel>.webp"""
import base64,json,re,sys; from pathlib import Path
H=Path(__file__).resolve().parent; W=H.parents[2]; t=(W/'docs/REELS-ANDREAS-STIMME-TEXTE.md').read_text(); kopf,*teile=re.split(r'\n## Reel ',t)
block=lambda s,nach: re.search(re.escape(nach)+r'.*?```\n(.*?)\n```',s,re.S)[1]
zeile=lambda s,name: (re.search(r'\*\*'+name+r':\*\* (.+)',s) or [0,''])[1]
link={int(a):b for a,b in re.findall(r'^\| (\d) „.*\| `(/de/[^`]+)`.*\|$',kopf,re.M)}
plan={int(r):(int(d),int(m),u,a) for d,m,u,r,a in re.findall(r'^\| \w\w (\d\d)\.(\d\d)\., (\d\d:\d\d) \| (\d) „[^|]+\| ([^|]+) \|$',kopf,re.M)}
R=[]
for s in teile:
    n=int(s[0]); titel,art=re.match(r'\d · „(.+?)“ \((.+?)\)',s).groups(); bild=zeile(s,'Titelbild'); d,m,uhr,auf=plan[n]
    film=next(x for x in ('1-zwei-minuten','2-frueher-stunden','3-revolution','4-wie-duenn','5-fast-jeder-wunsch','6-wunderbar-oder','7-tag-oder-nacht','8-alles-selbst-gemacht','9-sieht-man-das') if int(x[0])==n); assert not bild or f'reel-{film}.jpg' in bild
    R.append(dict(n=n,titel=titel,art=art,tag=d,monat=m,uhr=uhr,auf=auf[0].upper()+auf[1:],film=f'stimme-{film}.mp4',bild=f'reel-{film}.jpg',sek=(re.search(r'Sekunde ([\d,]+\d)',bild) or [0,''])[1],ding='data:image/webp;base64,'+base64.b64encode((H/f'wand/{n}.webp').read_bytes()).decode(),
      texte=[x for x in (['Instagram und Facebook',block(s,'**Instagram und Facebook**')],['Alt-Text',zeile(s,'Alt-Text')],['Erster Kommentar',zeile(s,'Erster Kommentar von uns')],['TikTok',block(s,'**TikTok**')],['YouTube Shorts, Titel',zeile(s,'YouTube Shorts, Titel')],['Auflösung, am nächsten Tag als Antwort',zeile(s,'Auflösung, am nächsten Tag als Antwort')],['Link, wenn jemand nach dem Stück fragt','https://andreasfashionhair.com'+link[n]]) if x[1]]))
R.sort(key=lambda r:(r['monat'],r['tag'])); assert len(R)==9 and all(len(r['texte'])>5 for r in R)
D=dict(reels=R,andrea=block(kopf,'**Nachricht an Andrea**'),verkauft=block(kopf,'diesen Kommentar anheften:'))
logo=re.sub(r' role="img" aria-label="[^"]*"',' aria-hidden="true"',(W/'public/assets/brand/phoenix.svg').read_text())
Path(sys.argv[1]).write_text((H/'posten.html').read_text().replace('<!--LOGO-->',logo).replace('/*DATEN*/',json.dumps(D,ensure_ascii=False).replace('</','<\\/')))
print([(r['n'],r['tag'],r['monat'],r['uhr'],r['sek'],[len(x[1]) for x in r['texte']]) for r in R])
