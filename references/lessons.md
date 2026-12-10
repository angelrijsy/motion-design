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

## Judge loop (pocari_sweat, Mid-century style port)
- Fresh blind judges disagree by about ±0.5 per key from one round to the next. Plateau rule: when 3 rounds sit inside that band, stop and report; don't grind.
- Every layout move needs a check at EVERY camera framing that sees it. Moving a wall clock to clear one headline (36 s) put it behind the closing headline in the final zoom (38-39 s) and cost two points. Render the 2 s judge frames, not just the frame you were fixing.
- Subframe motion blur on flat cel art reads as "transparent ghost copies". Use blurSamples 1 for flat 2D styles and let pop-ins be opaque (no alpha ramps, no fading exits).
- Free TTS path that works here: tools/voice_edge.py (edge-tts via $HTTPS_PROXY) then voice.py --own-vo --aligner whisper. Whisper needs: our own audio decode (new PyAV breaks faster-whisper), no script initial_prompt (it skipped the first 10 s), and onset snapping (it starts words at the start of the preceding pause).
- Whisper word timestamps glue each word to the end of the previous one, so a word after a pause "starts" at the pause's beginning (Pocari 0.45 s early). Align per passage on short clips (voice_edge.py writes takes/edge_segments.json), pair misheard words by position, and move a start past any leading silence >= 0.12 s inside the word's span. Always eyeball one passage's loudness print against words.json.
- Pauses are a director's tool: control them in voice_edge.py (voice.gaps_before, voice.pauses) instead of rewriting punctuation. "DBD" spelled plainly is read letter by letter by id-ID voices; "de be de" is read as a word ("debi di").
- A real product photo in a drawn world: cut it out with a border flood-fill + hole fill (clear plastic is as white as the background), TRACE the outline to a vector polygon, clip the photo to it and stroke the house ink line. A blurred alpha edge scaled up reads as a cheap halo. Never show a photo above ~1.5x its source pixels; ask for a bigger pack shot instead.
- TTS vowel quality you can't hear can still be measured: compare the vowel's F1/F2 (LPC) against a reference word with the target vowel in the same consonant frame ('tengah' for the schwa in 'dateng'). 'datěng' gave the pepet; 'dateng'/'datêng' gave é.

## Tolak Angin (urban sketch pen & wash, vendor/sketch.js)
- Two-bone arms: each arm needs its own elbow side or the forearms cross the torso; with long bones and hands near the hips every figure stands akimbo. Bone 104 px, resting hands at (±64, -212) read as relaxed.
- Multiply washes darken everything under them: a ground band at alpha .45 turns every trouser leg standing in it to mud. Keep ground/floor washes at ≤ .2 or keep figures out of them.
- Shots inside a panel are anchored with T(word, n): count n across the WHOLE script (the 2nd "mereka" was in a different passage and fired the zoom 3 s early). Check every judge timestamp after adding a push; pushes above ~1.15x crop headlines and drop legs under the caption.
- Handwriting fonts overhang their measured width (Caveat "!" lost its right half): the write-on clip rect needs ~0.45 em of slack.
- Real product photos in past-era scenes need a date label ("● KEMASAN 2026"); the judge flags a modern pack on a 1940 shelf as a truth issue.
- Ghost-then-ink captions on a cream wash read as "faint" on a phone (readability 6). Fix: put the line on an opaque paper strip (#FFFCF3 + soft shadow), ghost the whole phrase at alpha .5, then ink each word on its time. Judges moved readability 6 -> 7 with no other change.
- `node --check` does not catch every scene.js syntax slip (a stray `}; };` passed it). Load the page in Playwright and listen to `pageerror` to get the real line; render.py only shows a blank frame.
- Curiosity hook with a real product photo: draw the photo but cover it with a paper patch + pen "?" until the brand word is spoken. The reveal lands on the voice, not on frame 0.
- Clients feel tweened zoom in-out-in within ~2 s as dizzy. Grammar that keeps retention without it: one zoom direction per panel (slow push or hold), and any reframe is a hard cut snapped to the frame grid on a spoken word (`Math.ceil(t*30)/30`, keys 2 ms apart).
- edge-tts reads a closing "...?" with a rising tail (90 -> 213 Hz) that sounds like more is coming. Speak it with a full stop and keep the "?" on screen via `{kerokan?|kerokan.}`; check the last-word F0 with a quick autocorrelation before re-aligning.
- A `//` comment pasted into the middle of a one-line arrow function (`overlay: (g, t) => { a(); // note; b(); }`) silently comments out the rest and the page never loads (render.py times out after 120 s). Comments go at the end of the line, after the closing brace.
- When edge-tts passages are cached and only some are re-voiced, the forced aligner can still collapse words in unchanged passages (pinter/atau, tim/orang). Check the RMS envelope at stop-consonant closures (p, t, k gaps) and fix words.json with a note; the old verified alignment shifted by the new offset is a good cross-check.
- Whisper glues brand words ("Khong Guan" -> "kongguan", "khusus sih" -> "khususi") and the old matcher then parked the leftover word on the next phrase (0.6-0.8 s fake drift, and once a real late caption). `voice._match` now splits a glued heard token across the target words by letter count when the letters agree (>= .75). Still read every word time against the RMS envelope: the sync check caught a real "sih" captioned 0.6 s late.
- `figure()` paints its washes even at k = 0, so a figure "appears" before its pen stroke. Guard the call with `if (t > start)` and pass the wash colour through `kd(...)`. Also `rm stills/*.png` before a new `--stills` run: old frames stay in the folder and end up on the contact sheet.
- `sfx.py` mixes onto whatever `mix.wav` already holds. Re-running it after `cp mix_sfx.wav mix.wav` doubles every SFX. Always `cp voice.wav mix.wav` first.
- Instagram Reels safe zone (1080x1920): keep small text inside x 35-1045, y 220-1470, and out of the icon column (x > 945, y > 1160). Cheapest retrofit on a finished reel: scale the whole world in `camAt` (`c.z *= .92; c.y += 30`), move captions to `y: 1398, cx: 490` (captionHand now takes `cx`), and check stills with a red overlay of the unsafe areas.
- edge-tts reads a comma as "more to come" and lifts the pitch (Indonesian "sih," rose 136->177 Hz). For a closed, falling word end the clause with a period and cap the new pause (`voice.pauses.<i>.cap`). Re-voicing one passage shifts every later word by a whole number of samples: find it by matching old vs new voice.wav and shift the verified words.json times instead of re-aligning everything.
- A camera glide between two panels stacked vertically can catch the next panel's top element (a big quote mark) sitting on the current caption, or a 3/4-empty frame. Check the 0.4 s before each panel start in stills; if it looks broken, add the panel to CUTIN and start its first pop at t0 - .04, not earlier.
- **Hard cuts cost "camera_one_take" even in a style that wants them (harbolnas).** A game-show/round-card style cuts between sets by design, but the judge reads that as no shared world. Fix that kept the style: stand every set side by side on one studio floor with one audience row, and whip-pan sideways between them (`drawSet` with a clip per set, an ink seam, `ease.inOutExpo` over ±0.15 s, white speed streaks). Round cards also stand on the set floor so they don't read as cut-to title cards.
- **Caption gaps vanish around a highlighted word when the stroke is under the fill.** Outlined telop text with a 14% stroke plus a 1.08× scale on the active word ate a 0.28 em gap ("Soalnyaangka"). Use a 0.44 em gap and do not scale the active word horizontally (colour + lift only).
- **Whisper sync false alarms on number words.** A target block like "dua ribu dua belas toko online" heard as "2012, Tokon lain" became one unequal 'replace', so 'toko' got interpolated 0.56 s late and SYNC failed. `voice._match` now pairs near-spellings (ratio ≥ .6) in order inside such blocks. Also: a burst of 27 soft pops under a word pushed whisper onto the next word; thin rapid SFX runs to every third event.

- **A music bed fools the onset snap in sync_check (harbolnas, client round).** After adding a bed at about -17 dB under the VO, whisper on the AAC-decoded final put 'Sekitar' 0.24 s early in a pause, and `snap_onsets` couldn't move it because the bed in the gap sat above the silence threshold. The voice envelope proved the caption right. Fix: `align_whisper(..., onset_wav=voice.wav)` keeps Whisper on the final audio but snaps onsets on the dry stem (sync_check passes it automatically). Also hold the duck through pauses under 0.4 s so the bed doesn't pump between words.
- **`priceTag({ s: 0 })` drew at full size** because `if (o.s)` treats 0 as "no scale", so a shrink-out tag popped back to full size on its last frame. Fixed in gameshow.js (`o.s != null`, and s <= 0 draws nothing). Check other helpers for the same falsy-zero pattern before relying on s: 0.
- **Count-ups that start on the lead-in word read as wrong data mid-frame** (2025 bar showing Rp20 T, below 2024's Rp31,2 T). Hold a value bar at zero and grow it fast (~0.3 s) to land on its number word, so no in-between frame tells a false story.
