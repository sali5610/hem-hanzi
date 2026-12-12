#!/usr/bin/env python3
"""Decode every committed pronunciation MP3; report measurable source issues.
A peak at full scale is a flag, not proof of audible clipping. No source writes.
"""
import array
import concurrent.futures
import json
import math
import os
from pathlib import Path
import re
import subprocess
import struct
import sys

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "public/assets/mandarin"
MANIFEST = ROOT / "public/mandarin-recordings.js"
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("mandarin-audio-audit.json")

def db(value):
    return round(20 * math.log10(value), 2) if value > 0 else None

def inspect(path):
    try:
        result = subprocess.run(
            ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-xerror",
             "-threads", "1", "-i", str(path), "-map", "0:a:0",
             "-c:a", "pcm_f32le", "-f", "wav", "pipe:1"],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=20, check=True)
        raw = result.stdout
        if raw[:4] != b"RIFF" or raw[8:12] != b"WAVE":
            raise ValueError("invalid decoded WAV")
        offset, channels, rate, pcm = 12, None, None, None
        while offset + 8 <= len(raw):
            name, size = raw[offset:offset+4], struct.unpack_from("<I",raw,offset+4)[0]
            offset += 8
            if name == b"fmt ":
                _, channels, rate = struct.unpack_from("<HHI",raw,offset)
            if name == b"data":
                pcm = raw[offset:] if size == 0xffffffff else raw[offset:offset+size]
                break
            offset += size + (size & 1)
        if not channels or not rate or pcm is None:
            raise ValueError("missing sample format or data")
        samples = array.array("f")
        samples.frombytes(pcm)
        if sys.byteorder != "little":
            samples.byteswap()
        if not samples or not all(math.isfinite(x) for x in samples):
            raise ValueError("empty or non-finite PCM")
        peak = max(abs(x) for x in samples)
        near_rail = sum(abs(x) >= 0.99 for x in samples)
        over_rail = sum(abs(x) > 1.0 for x in samples)
        longest = run = 0
        previous_sign = 0
        for x in samples:
            sign = 1 if x >= 0.99 else -1 if x <= -0.99 else 0
            run = run + 1 if sign and sign == previous_sign else int(bool(sign))
            longest = max(longest, run)
            previous_sign = sign
        active = [x for x in samples if abs(x) >= 0.001]
        active_rms = math.sqrt(sum(x*x for x in active)/len(active)) if active else 0
        # Evaluate the same per-channel threshold and filter used by the app.
        dc = 0
        residual_dc = 0
        corrected_channels = 0
        corrected_peak = 0
        alpha = math.exp(-2*math.pi*20/rate)
        for ch in range(channels):
            track = samples[ch::channels]
            bias = abs(sum(track)/len(track))
            dc = max(dc,bias)
            if bias >= 0.01:
                corrected_channels += 1
                prev_x, prev_y = track[0], 0.0
                for i, x in enumerate(track):
                    y = alpha*(prev_y+x-prev_x)
                    track[i] = y
                    prev_x, prev_y = x, y
            residual_dc = max(residual_dc,abs(sum(track)/len(track)))
            corrected_peak = max(corrected_peak,max(abs(x) for x in track))
        flags = []
        if peak < 0.001: flags.append("silent")
        if peak >= 0.99: flags.append("near_full_scale")
        if over_rail: flags.append("decoded_over_full_scale")
        if longest >= 3: flags.append("near_rail_run")
        if dc >= 0.01: flags.append("dc_offset")
        if residual_dc >= 0.01: flags.append("dc_residual")
        if active_rms and active_rms < 0.02: flags.append("low_active_rms")
        return {"file":path.name,"samples":len(samples),"peak_dbfs":db(peak),
                "active_rms_dbfs":db(active_rms),"over_rail_samples":over_rail,
                "near_rail_samples":near_rail,"longest_near_rail_run":longest,
                "dc":round(dc,6),"dc_after":round(residual_dc,6),
                "corrected_channels":corrected_channels,
                "peak_after_filter_dbfs":db(corrected_peak),"flags":flags}
    except (subprocess.SubprocessError, ValueError, OSError) as e:
        return {"file":path.name,"flags":["decode_error"],"error":str(e)[:300]}

def main():
    entries = sorted(AUDIO.glob("*.mp3"))
    match = re.search(r"`([\s\S]+?)`", MANIFEST.read_text(encoding="utf8"))
    expected = set(match.group(1).split()) if match else set()
    if not expected:
        raise SystemExit("Cannot read Mandarin recording manifest")
    missing = sorted(expected - {x.stem for x in entries})
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(4,os.cpu_count() or 1)) as pool:
        results = list(pool.map(inspect, entries))
    counts = {}
    for row in results:
        for flag in row["flags"]:
            counts[flag] = counts.get(flag,0)+1
    report = {"files":len(entries),"manifest_keys":len(expected),"missing":missing,
              "flags":counts,
              "dc_corrected_files":sum(r.get("corrected_channels",0)>0 for r in results),
              "max_residual_dc":max((r.get("dc_after",0) for r in results),default=0),
              "recordings":results}
    OUT.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    print(json.dumps({k:v for k,v in report.items() if k!="recordings"},ensure_ascii=False))
    for row in sorted((r for r in results if r["flags"]),
                      key=lambda r: (-r.get("over_rail_samples",0),-r.get("longest_near_rail_run",0)))[:30]:
        print(json.dumps(row,ensure_ascii=False))
    # Decode errors, missing recordings and silence are hard failures.
    # A near-rail flag alone does not establish audible distortion.
    return int(bool(missing or counts.get("decode_error") or counts.get("silent") or counts.get("dc_residual")))

if __name__ == "__main__":
    sys.exit(main())
