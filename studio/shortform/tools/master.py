"""Endfassung: Teile verbinden, Ton auf -14 LUFS / -1 dBTP, feines Filmkorn gegen Farbstufen im Papier, H.264 fuer Instagram, TikTok, Shorts.
Aufruf: master.py <reel> <ausgabe.mp4>   (braucht out/teile/<reel>-*.mp4 und out/<reel>.wav)"""
import sys, glob, json, re, subprocess, os
id_, ziel = sys.argv[1], sys.argv[2]; os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
teile = sorted(glob.glob(f'out/teile/{id_}-*.mp4')); open(f'out/teile/{id_}.txt', 'w').write(''.join(f"file '{os.path.basename(t)}'\n" for t in teile))
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'out/{id_}.wav', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(re.findall(r'\{[^{}]+\}', r)[-1])
ln = f"loudnorm=I=-14:TP=-1.2:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', f'out/teile/{id_}.txt', '-i', f'out/{id_}.wav', '-map', '0:v', '-map', '1:a', '-vf', 'noise=c0s=3:c0f=t+u,format=yuv420p', '-af', ln,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-maxrate', '16M', '-bufsize', '24M', '-profile:v', 'high', '-g', '60', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
    '-c:a', 'aac', '-b:a', '256k', '-ac', '2', '-shortest', '-movflags', '+faststart', '-metadata', 'title=', '-map_metadata', '-1', ziel], check=True)
print(ziel, round(os.path.getsize(ziel) / 1e6, 1), 'MB', '| Teile', len(teile), '| vorher', m['input_i'], 'LUFS')
