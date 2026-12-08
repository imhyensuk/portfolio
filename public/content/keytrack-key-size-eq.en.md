> Based on the "Large-key EQ" section of the KeyTrack README and `eq_params` in `src/audio.rs`.

## The problem

Playing every key from a single sound file makes the space bar sound exactly like a letter key. On a real mechanical keyboard, longer keys sound thicker in the low end and duller at the top because of the stabilisers and wider keycaps.

## Approach

Keys are grouped by size and the same sound file gets a **fixed shelving filter** per group. There is no random variation, so a given key always sounds the same.

| Key | Low shelf | High shelf |
|---|---|---|
| Regular keys | unchanged | unchanged |
| Enter, Backspace, Delete, Tab, Caps Lock, Shift | +4 dB below 220 Hz | −3 dB above 3.5 kHz |
| Space bar | +8 dB below 170 Hz | −6 dB above 2.8 kHz |
| Key release | −5 dB below 350 Hz | −1.5 dB above 5 kHz |

## Implementation notes

- Keys are classified by key code in a listen-only `CGEventTap`. Typed content is never stored or sent.
- Playback runs through a low-latency polyphonic mixer built on cpal.
- Leading silence in a file (mp3 encoder delay) is trimmed on load, and at most three seconds per file are used.
- Audio output pauses after five minutes without input. The README records about 0.3% CPU while active and about 40 ms of latency when it resumes.

## Open question

- The shelving values were tuned by ear. The next step is to calibrate them against spectra of real keyboard recordings.
