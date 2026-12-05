# AI Avatar ("clone me") — HeyGen teardown and rebuild plan

Goal: upload a short training video of yourself, type a script (English or Telugu), get back a video of "you" saying it — then edit it with the existing Video Editor pipeline (captions, B-roll, logo, export).

Method: the REA "reverse-engineer-anything" workflow (evidence first, label what is observed vs inferred), applied to HeyGen's public docs, technical report and product behaviour. Nothing was installed and HeyGen's web client was not captured. Their avatar models run on HeyGen's servers, so the models themselves cannot be extracted — what can be recovered is the **pipeline**, and each stage of it has an off-the-shelf equivalent.

---

## 1. How HeyGen does it

### The pipeline (sourced + inferred)

```
training video (≈15 s – 2 min)  ──►  consent clip (on camera)  ──►  avatar "identity"
                │
                └─ audio track ──►  voice clone
script ──► TTS in cloned voice ──► audio ──► audio-driven video model (conditioned on identity) ──► video
                                                                                              └─► editor: background, captions, B-roll, export
```

| Stage | What HeyGen does | Evidence |
|---|---|---|
| Consent gate | The person in the video must record a consent statement on camera; API route uses a hosted consent page | Sourced — HeyGen developer docs |
| Training footage | Avatar V: ≈15 s of footage. Older Instant Avatar: a longer recording, uploaded or webcam | Sourced — HeyGen pages / help centre |
| Identity model, **Instant Avatar (old)** | Your footage is used as the base clip; mouth region is re-rendered to match new audio; body motion is your real footage looped | Inferred from product behaviour (repeating gestures, loop points) |
| Identity model, **Avatar IV** | Single photo + audio → diffusion model generates head and upper-body motion | Sourced — product page |
| Identity model, **Avatar V (2026)** | No per-person training. The whole reference video is fed as **in-context** conditioning; the model attends to the most informative moments; arbitrary length output; trained with identity, motion, lip-sync and perceptual losses | Sourced — HeyGen technical report |
| Voice | Voice clone from your audio, then TTS for each script | Sourced (product); provider not confirmed |
| Compute | 5,000+ GPUs across 5+ clouds | Sourced — technical report |

### The one key insight
There are two families of "talking you" models, and HeyGen has moved from the first to the second:

1. **Video-to-video lip-sync** (Instant Avatar style): keep your real footage, change only the mouth. Cheap, very faithful to how you look, but gestures repeat and don't follow the words.
2. **Audio-driven generation conditioned on a reference video** (Avatar V style): re-generates head, face and body motion from the audio. More alive, more expensive, more chance of artefacts.

Both now exist as open models you can call by API.

---

## 2. Rebuild with open / hosted parts

| HeyGen stage | Our equivalent | Notes |
|---|---|---|
| Voice clone | **ElevenLabs Instant Voice Clone** | ≈30 s of clean audio is enough. Telugu is a supported cloning language. We already use ElevenLabs (Scribe) for Telugu captions, so the account exists |
| TTS | ElevenLabs Multilingual v2 / Flash v2.5 with the cloned voice | Check v3 support for Telugu before relying on it |
| Lip-sync, Instant Avatar style | **LatentSync** (ByteDance, Apache 2.0) or **sync.so lipsync** via fal.ai; MuseTalk for speed | Best match for "looks exactly like my footage" |
| Avatar V style (body moves with speech) | **InfiniteTalk** video-to-video (fal.ai / WaveSpeed) | Long-form, re-animates head + upper body from the audio |
| Consent | Not needed for yourself; add a checkbox + stored consent clip if other people (alumni, founders) will ever be cloned | |
| Disclosure | Small "AI-generated" label on avatar videos | Required under EU AI Act Art. 50 from 2 Aug 2026 (per a vendor blog — verify); good practice regardless |

### Why hosted, not local
This PC has a **GTX 1650 with 4 GB VRAM**. LatentSync and InfiniteTalk need far more; only Wav2Lip (visibly low quality) would run. So the video stage goes to a hosted GPU API.

### Rough cost per 1-minute avatar video (check live prices)
| Model | Price seen | 60 s |
|---|---|---|
| InfiniteTalk Fast (WaveSpeed) | $0.015 / s | ≈ $0.90 |
| Kling lip sync (Replicate) | $0.014 / s | ≈ $0.85 |
| InfiniteTalk video-to-video (fal.ai) | $0.2 – 0.3 / s (720p ×2) | ≈ $12 – 18 |
| ElevenLabs TTS | minor | cents |

Sources disagree on fal's InfiniteTalk price; confirm on the model page.

---

## 3. How it fits our editing set-up

```
Video Editor page ─► "AI features → Avatar" ─► editor bridge ─► tools/avatar.py (in D:\Editing)
   1. script (+ language) ─► ElevenLabs TTS (cloned voice id) ─► work/avatar/<n>.mp3
   2. base clip (projects/_avatar/me_base.mp4) + mp3 ─► fal.ai (latentsync | infinitalk) ─► raw/avatar_<n>.mp4
   3. the clip lands under Media files → Footage; the normal skills take over
      (telugu-captions with the script as caption text, B-roll, logo, Export)
```

- The script is already the exact caption text, so `telugu-captions` gets perfect captions with no transcription errors.
- Keys: `ELEVENLABS_API_KEY`, `FAL_KEY` in `D:\Editing\.env` (never in the Studio front end).
- One "avatar profile" folder holds the base clip(s) and the ElevenLabs voice id, so the clone is made once and reused.

### Recording the training / base clip (this decides quality)
- 1–2 minutes, 1080p or 4K, camera on a tripod, framing you'll actually use (9:16 for reels).
- Even, soft light on the face; plain background (or a green screen to swap backgrounds).
- Talk naturally with small hand movements below the chin; nothing crossing the face.
- Include a few seconds of relaxed, mouth-closed listening — models use it for pauses.
- Separate 1–2 minutes of clean audio (no music, no echo) for the voice clone, in the language you'll mostly use.

---

## 4. Using the tool (`D:\Editing\tools\avatar.py`)

One-time set-up:
1. Add both keys to `D:\Editing\.env` (create the file if it isn't there):
   ```
   ELEVENLABS_API_KEY=...
   FAL_KEY=...
   ```
   The fal key comes from fal.ai → Dashboard → Keys. Voice cloning needs an ElevenLabs Starter plan or higher.
2. Record a base clip (see the recording tips above), then cut it into an avatar profile:
   `python tools\avatar.py base "D:\path\me_talking.mp4" --name me --start 5 --end 65`
   → `assets\avatar\me\base.mp4` (1080p, 25 fps) + `voice_sample.mp3` + `profile.json`
3. Clone the voice: `python tools\avatar.py voice --name me --yes`

Each video:
```
python tools\avatar.py make --name me --project "Ads\My video" --script script.txt --lang te --model latentsync --yes
```
→ `projects\Ads\My video\raw\avatar_<time>.mp4`, plus `work\avatar\avatar_<time>.txt` (the exact script, which becomes the caption text) and the `.mp3`.

- `--model latentsync` (default, ≈ $0.20 up to 40 s, then $0.005/s): mouth only, base clip ping-pongs under longer speech.
- `--model sync`: sync.so lipsync (≈ $0.70/min).
- `--model infinitalk --resolution 480p|720p`: head + body move with the speech (≈ $0.30/s, ×2 at 720p).
- Every paid step prints its cost and stops unless `--yes` is given.
- Smaller steps: `speak` (script → mp3 only), `sync --video V --audio A` (lip-sync any clip to any audio, e.g. to compare models on the same speech).
- Telugu uses ElevenLabs `eleven_v3` (Multilingual v2 and Flash v2.5 don't support Telugu); English uses `eleven_multilingual_v2`. Override with `--tts-model`.

## 5. Build order
1. Voice clone in ElevenLabs + `tools/avatar.py` step 1 (script → audio). Test Telugu and English.
2. Step 2 with **LatentSync** on your base clip (cheapest to try, most faithful). Compare one 30 s sample against **InfiniteTalk Fast**.
3. Pick the winner; add the **Avatar** button to the Video Editor's AI features row and the avatar profile settings.
4. Optional later: script-from-topic with Ask AI, several base clips (different outfits / angles), automatic "AI-generated" label.

## Sources
- HeyGen avatar consent docs — https://developers.heygen.com/docs/avatar-consent
- HeyGen Instant Avatar instructions — https://help.heygen.com/en/articles/8389138-instant-avatar-instruction
- HeyGen Avatar V technical report — https://www.heygen.com/research/avatar-v-model
- HeyGen Avatar V product page — https://www.heygen.com/avatars/avatar-v
- HeyGen consent & brand controls — https://www.heygen.com/blog/ai-avatar-consent-brand-controls
- LatentSync overview — https://sync.so/blog/what-is-latentsync
- MuseTalk paper — https://arxiv.org/html/2410.10122v3
- Lip-sync production comparison (Fora Soft) — https://www.forasoft.com/learn/ai-for-video-engineering/articles-ai/tavus-heygen-synthesia-lip-sync-avatars-production
- Lip-sync tools 2026 (DEV) — https://dev.to/jondavis/lip-sync-tools-in-2026-a-developers-buyers-guide-with-benchmarks-trade-offs-4e4h
- fal.ai InfiniteTalk video-to-video — https://fal.ai/models/fal-ai/infinitalk/video-to-video
- fal.ai LatentSync — https://fal.ai/models/fal-ai/latentsync
- WaveSpeed InfiniteTalk Fast — https://wavespeed.ai/id/models/wavespeed-ai/infinitetalk-fast
- Replicate Kling lip sync — https://replicate.com/kwaivgi/kling-lip-sync/api/api-reference
- ElevenLabs voice cloning in 12 Indian languages — https://elevenlabs.io/blog/voice-cloning-in-12-indian-languages-demonstrated-live-at-iit-delhi
- ElevenLabs instant voice cloning docs — https://elevenlabs.io/docs/product-guides/voices/voice-cloning/instant-voice-cloning
