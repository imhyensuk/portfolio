> This note summarises `docs/research.md` in the PMS repository (as of 2026-09-02). Every figure comes from the primary sources in that document.

## In one line

**The software is nearly finished, but nobody knows yet whether it works on stage.**
The project's only success criterion — **end-to-end latency ≤ 15 ms** — has not been measured on real hardware. The latency budget below is computed from implementation constants.

## 1. What has been measured

| Finding | Value | Method |
|---|---|---|
| Periodic dropouts on the laptop's Wi-Fi radio | Mac p99 **136.8 ms** / 15% over 30 ms vs phone on the same AP p99 **11.9 ms** / 1% | Same-moment control |
| Shape of the dropouts | About 3.0 s every ~10.1 s (28–30% of the time) | Repeated observation |
| Opus latency | Fixed 6.50 ms, independent of frame size | Cross-correlation + `OPUS_GET_LOOKAHEAD` |
| Home Wi-Fi before tuning | Jitter p99 **99.33 ms**, 0.49% concealment | Real device (S22+) |
| Android low-latency acquisition | 96-frame / 2.00 ms bursts | Real device (AAudio Low-Latency + Exclusive) |
| DSP callback cost | Realistic configuration p50 **0.106 ms** of a 1.333 ms budget (8%) | `pms-dspload` |

## 2. Computed latency budget (Tier 1)

| Stage | Good | Typical | Bad |
|---|---|---|---|
| Input (converter + safety offset + callback buffer) | 1.83 | 1.83 | 3.71 |
| Limiter look-ahead (24 frames) | 0.50 | 0.50 | 0.50 |
| 5 GHz wireless, one way | 0.80 | 1.05 | 2.50 |
| Jitter buffer | 2.08 | 2.08 | 3.42 |
| Device output | 2.80 | 3.40 | 4.00 |
| **Total (ms)** | **8.02** | **8.87** | **14.12** |

> These are computed values. A paper cannot claim "15 ms achieved" before it is measured.

## 3. Where this sits among prior work

| Area | Typical assumption | Difference from PMS |
|---|---|---|
| AoIP standards (AES67 / Dante family) | Wired Ethernet, PTP sync | More deterministic, but no mobility |
| Networked music performance (NMP) | WAN, tens of ms tolerated | On a shared stage even 20 ms fails |
| Dedicated RF in-ear systems | Purpose-built hardware | Cost, frequency management, scalability |
| WebRTC-style streaming | Conversational | A different order of magnitude |

On 2026-09-02 a **commercial product using the same signal path (StageWave)** was confirmed. "Can it be built?" is no longer an open question; the remaining research contribution is **not "we built it" but "we measured it"** — publishing the method, the path definition and a per-stage breakdown.

## 4. Possible paper topics

| # | Direction | Possible now? |
|---|---|---|
| A | Consumer laptop Wi-Fi cannot host real-time audio: a same-moment control study | Yes, with 2–3 machines |
| B | Anatomy of the latency budget for low-latency wireless personal monitoring | Largely, with loopback |
| C | Real-time stage control interfaces: diagnosis and adjustment need different screens | No hardware needed |
| D | Software IEM on commodity hardware: design and measurement | Not before E2E measurement |

## 5. Methodology — lessons that cost the most

- **Do not read causation from anything but a same-moment control.** Comparing measurements taken minutes apart produced three wrong hypotheses; measuring phone→router and Mac→router at the same time resolved it.
- **When a number is suspiciously stable, suspect the instrument first.** A constant 32.8 ms turned out to be the UI polling period.
- **Do not measure what is not under test.** Latency and jitter are not measured on simulators, emulators or the synthetic tone (`--synth`).
- **Some things only show up on real devices.** One real-device session found two bugs no emulator could have found.

## Next step

Measuring **true end-to-end latency** with a physical iPhone, an audio interface and a USB-C Ethernet adapter comes first.
