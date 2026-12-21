# Audio status (handoff, 2026-12-20)

Read this before working on Mandarin audio. Nothing below lives outside the repo except the review/scratch folders noted as /tmp (not committed, may be gone).

## Shipped or ready in the repo
- 178 single-syllable recordings denoised (RNNoise `sh.rnnn` model as a processing tool, light afftdn, gate), approved by ear. Deployed in Worker ddffef69.
- 38 noisy syllables replaced with licensed recordings (Wikimedia Commons "Zh-…" series and Lingua Libre), candidate 1 approved by the user.
- 19 cut/stitched recordings replaced with whole licensed recordings (candidate 1 approved): nü3 hao3 tian1 wang2 bei3 yuan2 ma3 xing1 zao3 shou3 and 售货员 打电话 星期天 下雨 什么 你好 北京 手机 早上.
- All 57 licensed files were re-converted with an envelope-based trim (keeps 80 ms before and 150 ms after speech) because the first conversion (fixed −45 dB silenceremove) cut onsets/tails. Format: 48 kHz mono MP3 96 kbps, integrated loudness matched to the previous file within ~1 dB, peak ≤ −1 dBFS.
- Credits: Settings › Nguồn âm thanh in public/index.html (author, license link, note that files were trimmed/converted/level-matched and keep the source license). CC BY and CC BY-SA require this attribution; keep it when replacing files.
- Cache: public/app.js voice URL version `voice-licensed-4`. Bump it whenever any file in public/assets/mandarin changes.

## Still wrong — needs new recordings (17 items)
- Syllables without a licensed isolated recording: min2 shuai3 min3 zi1 shuang3 sen1 shi1, and 么 (file 4e48.mp3, neutral tone).
- Words still stitched from two sources: 大兴机场 西安饭店 中学生 大学生 女朋友 男朋友 火车站 王老师 胡医生 (中学生/大学生: 生 = shēng; 朋友 = péngyou, neutral 友).
- File names: syllables use pinyin+tone (e.g. shi1.mp3, nü3.mp3); words use lowercase 4-digit hex codepoints joined by '-' (e.g. 火车站 → 706b-8f66-7ad9.mp3).

## Tried and rejected (do not repeat)
- Kokoro-82M (Apache-2.0) via kokoro-onnx + misaki: the user heard wrong tones in both voices.
- MeloTTS (MIT): tones unreliable on isolated syllables; first conversion also clipped audio. Not approved.
- Automatic f0 tone classification: below 90% accuracy across speakers; tones must be checked by ear.
- macOS `say` voices: redistribution rights unclear, not used.

## Recommended next step
Generate the 17 items with a TTS whose output the user may redistribute (e.g. ChatGPT/OpenAI TTS under the user's account), or record them on a phone in a quiet room. Then convert to the format above (envelope trim, not a fixed-threshold silenceremove), match loudness to the current file, run `python3 scripts/audit-mandarin-audio.py` and `node tests/card-recordings.cjs`, bump the voice cache version, and add the source to the credits if it requires attribution.

## 2026-12-21 playback mitigation
16 keys prefer local mainland Mandarin synthesis when available. Single syllables use unambiguous sound prompts and phrases stay whole. Keep 4e48 recorded until an isolated neutral me is reviewed. All 17 files still need approved replacements. Remove the corresponding pendingVoiceText entry when replacing each source.

## 2026-12-21 — Pending listening review
ji2 and yu3 now use Wikimedia Commons Zh-jí.ogg and Zh-yǔ.ogg by Wei Gao and Vion Nicolas (CC BY 2.0 France). Trimmed quiet edges, faded edges and level matched. See public/index.html for links. Check tones and consonant onset on device.
