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

## Comic-history paper reel (reels/jakarta_ngaku, 2026-11-25)
- 3-sample motion blur on fast camera whips printed whole frames (and text) twice: judges read it as double exposure. Render puppet reels with `blurSamples: 1` and sell speed with the whip and the scene instead.
- Text must never sit behind a limb: draw story-critical slips (the word the line is about, a verdict stamp) AFTER the puppets, and check every slip against the frame/panel edge at its final camera key.
- Map geography is a truth claim: a brand slip pinned 250 px east of Jakarta landed on the BANDUNG label and read as a Bandung brand. Pin each slip on its own city (or in the character's hand) and look at the label underneath.
- Pronunciation without SSML (Edge TTS rejects <phoneme>): measure it. Praat (praat-parselmouth) on real reference words gives e pepet ~F2 1300-1500 Hz vs e taling ~2000-2400 Hz; the spelling 'Aigœr' gave 'Eiger' with e pepet. Calibrate on real words: bare syllables like 'pu.' get spelled out as letters.
- Even pacing across lines: synthesise per line, measure syllables per second on SPEAKING time only (pauses excluded), stretch each line to the median rate, join with fixed gaps (tools/voice.py --per-line).

- **Whisper on a whole 40 s file drifts 0.2-0.5 s at line starts.** Fix in `tools/voice.py`: transcribe pause-separated chunks, then snap any word that "starts" in silence to the first loud 10 ms frame (TTS pauses are digital silence, so this is exact); pair misheard words one-to-one when both sides have the same count ("benar"/"bener", "Malah"/"Malang"). `tools/sync_check.py --aligner whisper` now measures the film's audio offset against voice.wav by cross-correlation and aligns on the clean voice, because the soft whooshes that lead into each line fool onset detection in the mix.
- **A hook pile needs the page clamp in mind.** Jakarta sits near the top edge of the page, so a pile above it got clamped off-screen twice. Put the pile where the clamp lets the camera go (below/beside the subject), zoom in (z 1.25), then check the still before anything else.
- **Real logos on paper slips:** strip white with a color-to-alpha unmix (no white boxes, no halo), cut coloured backgrounds by saturation + largest component, then build each logo once as a die-cut sticker (dilated cream border) so it sits in the paper world. Wide wordmarks need a width cap or they swamp the slip; logo-only cards work for a pile, logo + name for anything spoken. Wikimedia's upload host can 429 a shared proxy IP: `commons.wikimedia.org/w/thumb.php?f=<File>&w=960` still serves.
- **An open loop needs a payoff as big as the setup.** Hiding the answer in the hook raised the hook score, but the judge docked the reveal until it got a camera push, the hook's ring coming back, a squash and a shake on the flip.
- **Halftone Dossier (one long page, sections the camera slides between):** two judges docked the same thing: pages that land empty. Start each section's headline about 0.3 s *before* the slide and pop its hero object during the slide, so the camera always lands on a built page. Add a slow push + small sideways drift inside every section, otherwise "camera" and "every 2 s" stay at 6.
- **Frame 1 is a poster, not an entrance:** a stamp-style 2.6x slam on frame 0 hid the hook claim. Print the claim before t=0 and drop the hero in at about 1.2x, then put the hit on the spoken keyword.
- **White product on a white background:** don't key out white. Flood-fill the near-white background from the image border, keep the largest component, then build a die-cut sticker (ink ring + paper ring) so the real photo sits in a drawn world.
- **TTS pauses at "?" run ~1 s.** Find the quiet run in voice.wav by energy (not by the aligner's word end, which can be early), cut it to ~0.3 s, and shift every later word plus env.json.
- **Platform safe zones (Reels/TikTok/Shorts):** keep text and the hero out of the top ~220 px, the bottom ~380 px and the right ~140 px. The cheapest fix for a finished scene is a global print transform (here scale 0.83 into x 150-930 / y 240-1360), captions at y 1440, and a paper footer band so the next page never peeks into the UI zone.
- **3-word caption chunks can flip a fact:** "susu ini gak | bisa matiin virusnya." shows the hoax on its own frame. Never end a chunk on a negation (gak/bukan/tidak), and carry name halves like "PPKM | Darurat" into the next chunk.
- **Edit voice.wav = edit mix.wav too.** tools/sfx.py layers SFX onto mix.wav (written by voice.py), not voice.wav. Pause edits made only to voice.wav moved the subtitles but not the sound: the film drifted up to 2.4 s and the render cut off the last line. post_voice.py now writes both, and sync_check compares the film's audio against voice.wav window by window, so a stale mix fails the check. Before re-running sfx.py, copy voice.wav to mix.wav (sfx.py adds onto whatever mix.wav holds).

- **Punch-ins need a budget (Indomaret vs Alfamart v2 → v3).** v2 cut close on almost every beat with `inOutExpo` whips; the owner called it chaotic. The version that worked keeps ~1.5 s holds, slow `ease.inOut` travel, and only three hard punches (the turn, the twist word, the payoff). Keep the scale swing between neighbouring shots under ~2.5× (k 30 → 90 in one cut reads as a jump).
- **Floor words follow the camera, so re-check them after every camera change.** Phrases are placed for the camera at `t0 + .5`; if the camera is still moving or punches in later, the word slides under the caption or off the edge. End a phrase before the next punch starts. Draw labels that must stay legible (plot labels) after `iso.flush()` so motorbikes and walkers don't cover them.
- **Instagram crops the cover.** The grid shows the cover at 3:4/4:5, so keep thumbnail text inside about y 300–1600 of 1920. A full-screen map panel for counts (Natural Earth outline, public domain, dots labelled ● ILUSTRASI) read better than numbers on a wide isometric ground; stack the two counters in rows, never side by side at 140 px.
- **Trimming VO pauses: update `words.json.duration` too (Kota Ngaku 2, v6).** render.py takes the film length from `words.json["duration"]`, not from voice.wav. After cutting 1.5 s of silence from voice.wav and shifting the word times, the render was still 31.5 s with a dead tail. Cut the pauses (≥1 s gaps down to ~0.5 s; check the cut region peaks under -60 dBFS), shift `s`/`e` after each cut, set `duration` to the new voice length, then rebuild mix.wav.
- **Frame the zoomed beats against the caption band, not the screen centre (Kota Ngaku 2, r4-r7).** Captions sit at y≈1590-1710 on screen, so at zoom z they cover world y `cy + 630/z … cy + 750/z`. Four judge rounds docked readability for labels and cards half hidden under the box. Compute that band per camera key and move `cy` (or the slip) until no label or pin lands in it. A label fully under the box or fully clear is fine; a half-covered one reads as a bug.
- **Mystery objects stay mysteries in the hook.** Showing the answer card (Wong Solo) face-up among the hook logos gave the twist away (r4). Put the "?" card down on frame 1, so frame 1 has a question in it, then land one real logo per spoken word.
- **Never put a real place in a separate "inset" panel unless it is labelled as one (Kota Ngaku 2, v8).** The two-panel comic page put north Sumatra in a box above Java; the owner read it as "Medan sits above Java, outside the map", and the panel edge chopped south Sumatra next to Jakarta. One map at true geography (Natural Earth 1:10m/1:50m, same projection for every city) fixed it: the camera flies Solo → Medan with a zoom-out midway. Colour every island of the country the same (here Jakarta's blue patch over all of Indonesia, neighbours plain paper), label straits/islands that could read as holes (MADURA), and clamp the camera to the map border plus the shake amplitude.
- **Neighbouring cities need offset tear holes.** Tangerang's hole (46 px from Jakarta) swallowed Jakarta's dot and both pins looked like eyes; the owner read it as "Jakarta already cropped". Offset/shrink the hole so it never covers another city's pin, and don't name a city on screen before its own beat.
- **Edge TTS says "e" in "banget" as e taling, not schwa (Kota Ngaku 3).** No spelling gives a clean schwa: every "eu" variant glides into a separate rising u (F2 ~850 Hz). Fix: spell it "bangeut", find the last voiced run with F2 < 1200 Hz (the u glide) and cut it, then a 45 ms closure before the t. Check by ear and by F2, not by spelling.
- **Prosody transfer from a guide recording (PSOLA via parselmouth) sounds raspy and low.** The pitch contour copied fine but the resynthesis added grit and the pacing went uneven; the user rejected it. Use per-line TTS at one pinned syllable rate plus fixed pauses, and take only pause placement and question/statement tone (spell "?" vs ".") from the guide.
- **When a script line changes, pin the median syllable rate.** Re-deriving the median from the new lines shifts every line's tempo. Keep MED fixed (7.14 syl/s here) and compensate single lines with a per-line factor.
- **A spoken pause inside an acronym ("J.CO" -> "Je.. Ko") must sit before the consonant closure.** Inserting silence at the energy dip landed after the velar closure began and read "jek.. ko". Synthesize the two halves as "Jé, Ko." with the comma pause set to 0.2 s instead.
- **Map further east than the series map:** the part 2 indo.json held only Indonesian rings west of ~119°E. Add the rest from Natural Earth 1:50m (keep the 10m Java/Sumatra rings, dedupe by bbox), and replace the foreign set with every neighbour in the window. Whips across ~3800 px need z ≥ 0.56, or the vertical frame shows the table above and below the page.
- **Wikimedia's API rate-limits the cloud container (HTTP 429) and brand sites are blocked by the network policy.** Ask the user for logo files early; key white backgrounds by flood-fill from the border (keeps white inside badges), remove enclosed whites too for wordmarks with letter holes, and give yellow-on-black marks a thin black outline instead of the box.

- **Wipe `judge/` before every `--judge` run.** render.py never deletes old frames, so after shortening the tail (0.8 -> 0.3 s) a stale `t040.png` from a longer render stayed in the folder; a fresh judge scored the ending 5 from a frame that no longer existed. `rm -f reels/<slug>/judge/*.png` first.
- **Parked cards drift into the caption band when the camera pushes.** Every pinned card is still in the world, so each push-in (1985, EKSPOR, the J.CO close-ups) can drag an earlier card into y 1590-1710. Check each push with stills and fix by moving the camera centre (or the pin a little), not by hiding the card.
- **A recap line needs proof on screen and a source behind each word.** "SEMUA LAHIR DI INDONESIA" was flagged as an overclaim (HokBen's founder bought a Japanese licence) and as unproven (the map couldn't show all six). Fix: "SEMUA MULAI DI INDONESIA", a recap panel of all six logos each with its city (or "MEREK LOKAL" where no city is sourced), and wash the map back so the panel, blank card and arrow carry the last seconds.
