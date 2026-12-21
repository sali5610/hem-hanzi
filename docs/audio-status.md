# Audio status (handoff, 2026-12-20)

Read this before working on Mandarin audio. Nothing below lives outside the repo except the review/scratch folders noted as /tmp (not committed, may be gone).

## Shipped or ready in the repo
- 178 single-syllable recordings denoised (RNNoise `sh.rnnn` model as a processing tool, light afftdn, gate), approved by ear. Deployed in Worker ddffef69.
- 38 noisy syllables replaced with licensed recordings (Wikimedia Commons "Zh-…" series and Lingua Libre), candidate 1 approved by the user.
- 19 cut/stitched recordings replaced with whole licensed recordings (candidate 1 approved): nü3 hao3 tian1 wang2 bei3 yuan2 ma3 xing1 zao3 shou3 and 售货员 打电话 星期天 下雨 什么 你好 北京 手机 早上.
- All 57 licensed files were re-converted with an envelope-based trim (keeps 80 ms before and 150 ms after speech) because the first conversion (fixed −45 dB silenceremove) cut onsets/tails. Format: 48 kHz mono MP3 96 kbps, integrated loudness matched to the previous file within ~1 dB, peak ≤ −1 dBFS.
- Credits: Settings › Nguồn âm thanh in public/index.html (author, license link, note that files were trimmed/converted/level-matched and keep the source license). CC BY and CC BY-SA require this attribution; keep it when replacing files.
- Cache: public/app.js voice URL version `voice-aishell-5`. Bump it whenever any file in public/assets/mandarin changes.

## Replaced in one batch (pending ear review)
- Synthesized standalone syllables: min2 shuai3 min3 zi1 shuang3 sen1 shi1, and 么 (file 4e48.mp3, neutral tone).
- Whole-phrase synthesis replacing stitched tracks: 大兴机场 西安饭店 中学生 大学生 女朋友 男朋友 火车站 王老师 胡医生 (中学生/大学生: 生 = shēng; 朋友 = péngyou, neutral 友).
- File names: syllables use pinyin+tone (e.g. shi1.mp3, nü3.mp3); words use lowercase 4-digit hex codepoints joined by '-' (e.g. 火车站 → 706b-8f66-7ad9.mp3).

## Tried and rejected (do not repeat)
- Kokoro-82M (Apache-2.0) via kokoro-onnx + misaki: the user heard wrong tones in both voices.
- MeloTTS (MIT): tones unreliable on isolated syllables; first conversion also clipped audio. Not approved.
- Automatic f0 tone classification: below 90% accuracy across speakers; tones must be checked by ear.
- macOS `say` voices: redistribution rights unclear, not used.

## 2026-12-21 — Offline MP3 replacements
Two Commons recordings (ji2 and yu3) plus 17 generated clips now play from the manifest. Removed the temporary local voice routing. The latter use https://huggingface.co/csukuangfj/vits-zh-aishell3 (speaker 10, native 8 kHz, MP3 output 48 kHz mono 96 kbps). Each clip generated in a single inference, sil + lexicon phones + sil/eos, noise scales 0.45/0.1, length scales 1.55/1.28. Forced e5 for 么, iou5 for 友 and eng1 for 生. Trimmed with envelope and margins, normalized to previous loudness where measurable, me to -20.5 LUFS. Verify fricatives, neutral tones, third tones and playback on iOS/PWA by ear before release.
