# Lessons (each one cost a re-render). Append new ones at the bottom: what broke → the fix.

## Code / render
- `T(word)` returns the FIRST match after stripping punctuation ("Viktor." == "Viktor"): use `T(word, n)` for repeats;
  grep the script for duplicates before timing. A key at t=0 is falsy: check `=== undefined`, not `!v`.
- Canvas `arc()` throws on a negative radius (outBack overshoot at small scale) and kills the render mid-way:
  guard with `if (r < 18) return;` and test stills during every scaled prop's intro.
- `prog(..., ease.outBack)` at 0 can be a tiny positive float: gate visibility with `> .002`, not `> 0`.
- `render2/renderFrame(t)` must be pure (seeded random, no frame-to-frame state): stills and seeking depend on it.
- Headlines fade ~0.35 s after their end: end one ~0.4 s before the next starts, or they overlap.
- No emoji in canvas text (tofu boxes). Caption chunks break at ≥17 characters or they clip in 9:16.
- Frame is narrow: stack things vertically. Camera must linger ~1.5 s where a callout points.
- Three.js InstancedMesh with moving instances: `frustumCulled = false`; hidden instances get a zero-scale matrix.
- Mirrored 3D halves: negate the geometry, never `scale(-1)` (it flips the ink outline → black faces).
- Reused props carry text baggage (a sign from the last story). Check signage when you copy an example.
- Long render: run in the background and poll the log; ≈0.2 s/frame toon, ≈0.7 s/frame paper 3D on 4 vCPU.
- `--from/--to` writes a silent clip.mp4 and overwrites the last one. To patch a section, render it and splice by frame.

## Audio
- Never use TTS-returned timestamps for captions: forced-align the FINAL voice.wav (tools/voice.py does).
- Never truncate the voice at the last caption end: keep ~0.45 s tail. Never mux with `-shortest` (clips the ending):
  render.py pads audio to the picture length.
- Harsh SFX and a rain bed masked the voice in the Ando reel: sfx.py lowpasses at 5.5 kHz and ducks under the VO.
- Build mix.wav from the voice before running sfx.py; then `cp mix_sfx.wav mix.wav`.

## Story / truth
- Fact-check viral claims on primary sources: "X bought it" was a donation; the correction made a better hook.
- Allegations: "diduga" + an on-screen "MENURUT LAPORAN MEDIA" label, silhouettes, no logos.
- Founder claims: say revenue/omzet, not profit, unless you have the P&L; blur private data with mosaic, not gaussian.

## Paper one-take
- Keep in-world seals ≤1.6 units wide and let `seal()` auto-size (explicit size overflowed long words).
- Never put a station behind a backdrop band; far "sky" objects with fog off are visible from everywhere, gate them by time.

## bot_blamed (dark cinematic one-take, 2026-12)
- ElevenLabs blocked: edge-tts needs the proxy CA (certifi bundle) and retries; whisper alignment must decode via ffmpeg and run without initial_prompt (it hallucinated words). sync_check runs with `--aligner whisper`.
- Run every TTS take through whisper before trusting it: "for misleading" came out as "from a sleeting" (fixed with "mis-leading"), and a short "it" got swallowed (fixed by inserting silence with numpy, ellipses alone do nothing).
- ctx.filter blur per element per motion-blur subsample stalled the render: pre-blur sprites once in build().
- Stacked text strobes during fast glides: dim the frame by camera speed, but keep the floor near 40% brightness or the line under it plays over black.
- `idx()` lookups strip punctuation: search 'fares', not 'fares…'. Clear `stills/` before re-rendering or old frames sit in the sheet.
- Judge caught paraphrase shown as quote: if the words are the tribunal's summary, the tag must say so ("as summarised", "as described in ..."). "Paid" vs "fare": check which number the record calls what.
- The Write tool keeps \u escapes literal in JS strings: type the real character (’ · “).
- Inserted pauses fool the whisper aligner: it stretches the next word back over the silence (bot_blamed "should" at 35.80 while the waveform is silent until 36.36). Set that word's start from the energy onset and expect sync_check to flag it; check the waveform before "fixing" the caption.
- Music bed in code (bot_blamed/mk_music.py): pedal + chords tied to word times, lowpassed, about 20 dB under speech RMS and ducked. tools/sfx.py has no __main__ guard, so copy duck_env instead of importing it.
- To re-pace one line, stretch only that span of the final voice.wav (ffmpeg atempo) and map the word times through the edit; the earlier audio stays bit-identical.
- Instagram Reels covers roughly the bottom 340 px (profile picture, username, caption) and a strip on the right: keep captions at baseline about 1525 or higher, and compose stations so nothing important sits between 1480 and 1560 where the caption lives.
