# Notes for Claude

## Handover: start here

This repo is the owner's math / music video studio for a TikTok-style channel. Earlier
sessions built 3D math videos with three.js, rendered headlessly, scored with real
orchestral samples. Work happens on branch `claude/marketing-tiktok-page-bj4ba4`; push
only there. The owner writes short messages; read them generously (a "5 sex video" once
meant "5-second video").

### How the owner likes to work

- **Free tools only.** They pay for Claude and nothing else: no paid APIs, credits or
  subscriptions. (`open-higgsfield` was ruled out for that reason: the studio is free but
  every generation spends Higgsfield API credits.) Exception they chose themselves: the
  **ElevenLabs** connector for voice, soundtrack and effects. They have the Starter plan
  (about 30,000 credits a month): check `account_get_usage` and use `estimate_only` first,
  never upgrade or go over. The `credit_costs` a generation returns are too low: the account balance
  fell about twice as much (74 s film: quoted 1,092, balance fell 2,164; five shorts: quoted
  2,684, balance fell 4,810, so about 960 each). Budget from `account_get_usage` before and
  after. Short effects are synthesized for free in `music/trend/mix.py`.
- **Plan before building.** Share the idea and script first; for music, write the
  arrangement and play it through the Play Sheet Music connector (ABC notation) or send
  a short MP3 sample before rendering; send preview stills before a long render.
- **Deliver files directly** with SendUserFile, each under ~30 MB. Long films: 1080p at
  30 fps (two-pass H.264 ~1.35 Mbps); short ones: 1080p60 at ~2.3-3.5 Mbps. Audio
  mastered to -14 LUFS, -1.5 dBTP (two-pass `loudnorm`). Captions on request (TikTok /
  Instagram / YouTube with chapters).
- **Music taste:** keep it low (top note around E5 unless the piece itself goes higher,
  and then ask); harmony soft under the piano (orchestra about -10 dB, swelling to about
  -8 dB at climaxes); when asked to change one part's level, keep the solo exactly where
  it was. They liked a soft drum "rush" that swells up and down, and clarinet fading in
  and out.
- **Visual taste:** glow and lit smoke on every note entrance; real 3D camera moves
  (2D ↔ 3D turns, dolly zoom, crane); **one subject per shot, never everything mixed
  together**: the camera turns to a clean angle for each subject, and separate parts of a
  piece live in separate scenes (Für Elise III: five stations, camera flies between).
- **Accuracy:** every number, equation and claim on screen is computed or checked
  (each film has a check script or import-time asserts). Slowed frequencies are labelled.

### What has been made (all delivered to the owner already)

| Film | Scene | Music |
| --- | --- | --- |
| Smart Lookup (Part I) | `scene_smart_lookup.js` | `music/smart_lookup_*` |
| Smart Lookup II: The Weighted Wave (95 s + 30 s loop + 15 s vertical teaser) | `scene_weighted_wave.js`, `weighted_wave_math.mjs` (+ check) | `music/part2/` (Piper voiceover + VSCO) |
| The Butterfly Effect | `scene_butterfly.js` | `music/v3/` |
| The Collatz Conjecture | `scene_collatz.js` | `music/v3/` |
| The Shape of Für Elise (theme, 62 s) | `scene_elise.js` | `music/elise/arrange.py`, `elise_audio.py` |
| The Shape of Für Elise II (F major part + chord part, 55.7 s) | `scene_elise2.js` | `music/elise/arrange3.py`, `elise3_audio.py` (orchestra gain "musical") |
| The Shape of Für Elise III (complete piece, 2:27, 30 fps) | `scene_elise3.js` | `music/elise/arrange4.py`, `elise4_audio.py` |
| Two Blocks Count Pi (vertical, 74 s) | `scene_pi_blocks.js`, `pi_blocks_{math,timeline,check,dump}.mjs`, `run_pi_blocks.sh` | `music/pi_blocks/mix.py` + `eleven/*.mp3` |
| Five trend shorts (vertical, 36-42 s): sunflower angle, 52! shuffle, paper to the Moon, chaos fractal, prime galaxy | `scene_trend_{sunflower,cards,moon,chaos,primes}.js`, `trend_{kit,math,timeline}.mjs`, `trend_check.mjs`, `trend_check_timeline.mjs`, `run_trend.sh` | `music/trend/mix.py` + `eleven/*.mp3` |

Für Elise notes come from the Breitkopf & Härtel 1888 edition (public domain; Mutopia
Project LilyPond source). The score JSONs (`elise*_score.json`) drive both audio and
picture, so every visual lands on its note. `promo/*.md` are earlier script briefs.

Open ideas the owner has not taken up yet: vertical 9:16 cuts of the Für Elise films,
a 4K version of Smart Lookup II, a "Smart Lookup III: The Teachers" (attention) film.

### Rebuilding the toolchain in a fresh container

Nothing outside the repo survives a new container (renders, samples, voices). To render
again:

```bash
cd promo/three && npm install          # three@0.160.0, playwright-core (the hook does this)
# Chromium is preinstalled; render.mjs finds it under /opt/pw-browsers (swiftshader WebGL)
# pip install numpy scipy soundfile pillow matplotlib   (for the audio and formula scripts)
node render.mjs scene_elise3.js out.mp4 1920 1080 0 300      # frames 0-299
STILLS="5,40" node render.mjs scene_elise3.js stills 1920 1080  # PNG stills
# instrument samples (CC0), sparse clone of the folders the audio scripts use:
git clone --filter=blob:none --no-checkout --depth 1 https://github.com/sgossner/VSCO-2-CE.git <vsco>
(cd <vsco> && git sparse-checkout set "Strings/Cello Section/susvib" "Strings/Cello Section/spic" \
  "Strings/Viola Section/susvib" "Strings/Violin Section/susVib" "Brass/F Horn/sus" \
  "Keys/Upright Piano" "Percussion" "Woodwinds/Clarinet/susLong" && git checkout)
python3 music/elise/elise4_audio.py <vsco> elise4_score.json mix.wav musical
python3 music/part2/master.py mix.wav mix_m.wav             # glue + two-pass loudnorm
```

Equations are TeX → SVG (`tex*/make_tex.py`, needs `latex` + `dvisvgm`). The Smart
Lookup II voiceover used Piper TTS (offline, `en_US-ryan-high`, release 2023.11.14-2).
Gotchas learned the hard way: VSCO names strings, horn and clarinet an octave low (file
"A2" sounds A3; harp is right); the upright piano's file index is MIDI 21 + 2·NNN;
`pkill -f` patterns can kill your own shell (kill by PID); parallel 3-chunk renders,
then `ffmpeg -f concat -c copy`; splice fixes with separate inputs, not two trims of one.

ElevenLabs files: commit the mp3s (their links expire and regenerating costs credits); the
v4 narration result includes word timings, so one take can be cut line by line onto the film.

### Commits

End commit messages with the attribution lines the session's system reminder gives.

## Save context tokens with Headroom

Cloud sessions install [Headroom](https://github.com/headroomlabs-ai/headroom) at startup
(`.claude/hooks/session-start.sh`) and put `tools/` on the PATH. Before reading a large
JSON file or a long command output, pass it through `hrc`:

```bash
hrc promo/three/elise4_score.json        # a file
some_command | hrc -                     # a command's output
```

The stats line on stderr shows the saving (the complete Für Elise score: 44,016 → 20,968
tokens). JSON compresses best; dense text passes through unchanged, so read source code
and short outputs directly. Trimmed lists keep a `<<ccr:...>>` marker; open the original
file when exact values matter.

## Rendering

`promo/three/README.md` explains the headless three.js renderer and every film's checks.
