# Audio credits

Recorded sounds used by the game. Both are CC0 (public domain dedication): free to use, modify and ship, with no
attribution required. Credited here anyway, with thanks.

| File | Source | Author | License | Changes |
| --- | --- | --- | --- | --- |
| `dog-bark.wav` | ["Dog barking mono"](https://opengameart.org/content/dog-barking-mono) (`dog_barking_mono.wav`) | Brandon Morris | CC0 (also offered as OGA-BY 3.0) | One bark cut out (0.50–0.80 s), 5 ms fade-in, 40 ms fade-out, normalized to about −1 dBFS |
| `applause.ogg` | ["Well Done"](https://opengameart.org/content/well-done) (`Well Done CCBY3.ogg`) | qubodup | CC0 (changed from CC-BY 3.0 on 2024-10-05; the old filename can be ignored) | None |

Everything else (music, presses, mini-game sounds, the phone buzzer, the good-job fanfare) is synthesized at runtime
with the Web Audio API in `client/src/audio/`.
