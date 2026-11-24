"""DEV ONLY: estimate word times from syllables so the scene can be framed before a voice exists.
Never ship these: tools/voice.py (forced alignment on the final voice.wav) overwrites words.json."""
import json, re
d = json.load(open('script.json'))
SYL = 0.150   # s per syllable (Will @ tempo 1.1, measured on examples/bbca_salim)
words, t = [], 0.15
for pi, p in enumerate(d['passages']):
    toks = re.findall(r'\{[^}]*\}|\S+', p)
    for k, tok in enumerate(toks):
        if tok.startswith('{'):
            disp, spoken = tok[1:-1].split('|')
        else:
            disp = spoken = tok
        syl = max(1, len(re.findall(r'[aiueoAIUEO]+', spoken)))
        dur = syl * SYL + 0.04
        words.append({'w': disp, 's': round(t, 3), 'e': round(t + dur, 3), 'p': pi})
        t += dur + 0.03
        if re.search(r'[.?!]$', disp): t += 0.20
        elif re.search(r'[,:]$', disp): t += 0.10
    t += 0.06
json.dump({'duration': round(t + 0.45, 2), 'provisional': True, 'words': words}, open('words.json', 'w'), ensure_ascii=False, indent=0)
print('provisional duration', round(t + .45, 2), 's,', len(words), 'words')
