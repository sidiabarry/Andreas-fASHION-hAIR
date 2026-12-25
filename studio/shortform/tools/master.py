"""Endfassung: Teile verbinden, Ton auf -14 LUFS / -1 dBTP, weiches Filmkorn ueber Bild und Grafik, H.264 fuer Instagram, TikTok, Shorts.
Aufruf: master.py <reel> <ausgabe.mp4>   (braucht out/teile/<reel>-*.mp4 und out/<reel>.wav)
Bild nach den technischen Angaben von Instagram: High Profile, 4:2:0, geschlossene Bildgruppen von einer halben Sekunde, zwei B-Bilder,
BT.709, Datei beginnt mit dem Index (faststart). Die Plattform rechnet jede Datei neu; je sauberer die Vorlage, desto besser das Ergebnis."""
import sys, glob, json, re, subprocess, os
id_, ziel = sys.argv[1], sys.argv[2]; os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
teile = sorted(glob.glob(f'out/teile/{id_}-*.mp4')); os.makedirs(os.path.dirname(ziel) or '.', exist_ok=True)
if not teile: sys.exit(f'keine Teile fuer {id_} in out/teile, erst rendern')
neu = ziel + '.neu.mp4'  # die fertige Datei wird erst am Schluss ersetzt
open(f'out/teile/{id_}.txt', 'w').write(''.join(f"file '{os.path.basename(t)}'\n" for t in teile))
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'out/{id_}.wav', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(re.findall(r'\{[^{}]+\}', r)[-1])
ln = f"loudnorm=I=-14:TP=-1.2:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000"
# Filmkorn: weiches Rauschen, das nur die Helligkeit moduliert und in Lichtern und Tiefen ausklingt (wie Film). Es liegt ueber Bild UND Grafik,
# verbindet beides zu einem Bild und gibt der stark komprimierten Quelle wieder eine Oberflaeche. KORN=0 schaltet es ab.
korn = float(os.environ.get('KORN', 10))      # gemessen: bis 14 kostet das Korn nach der Kompression der Plattform unter 1 % Feinzeichnung, bei 28 sind es 5 %; die Datei wird mit 10 etwa anderthalbmal so gross
# Gerechnet wird nur die Helligkeitsebene, in 12 Bit: In 8 Bit schneidet die Mischung Nachkommastellen ab und dunkelt das ganze Bild um knapp 3 Stufen
# ab, in 16 Bit laeuft sie in hellen Flaechen ueber. Die Farbebenen gehen unveraendert durch. Nachgemessen: Helligkeit im Mittel um weniger als 0,2
# Stufen veraendert, Korn von Bild zu Bild unabhaengig, Staerke in Mitteltoenen etwa KORN / 7,4 Stufen (Streuung).
fc = (f"color=c=0x848484:s=1080x1920:r=30,format=gray,noise=alls={korn:g}:allf=t,format=gray12le,gblur=sigma=0.8[g];[0:v]format=yuv420p,extractplanes=y+u+v[y][u][v];"
      "[y]format=gray12le[yy];[yy][g]blend=all_mode=softlight:shortest=1,format=gray[yk];[yk][u][v]mergeplanes=0x001020:yuv420p[o]") if korn > 0 else '[0:v]format=yuv420p[o]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', f'out/teile/{id_}.txt', '-i', f'out/{id_}.wav', '-filter_complex', fc, '-map', '[o]', '-map', '1:a', '-af', ln,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', os.environ.get('CRF', '15'), '-maxrate', '24M', '-bufsize', '36M', '-profile:v', 'high', '-g', '15', '-bf', '2', '-flags', '+cgop', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
    '-c:a', 'aac', '-b:a', '256k', '-ac', '2', '-shortest', '-movflags', '+faststart', '-metadata', 'title=', '-map_metadata', '-1', neu], check=True)
os.replace(neu, ziel)
print(ziel, round(os.path.getsize(ziel) / 1e6, 1), 'MB', '| Teile', len(teile), '| vorher', m['input_i'], 'LUFS')
