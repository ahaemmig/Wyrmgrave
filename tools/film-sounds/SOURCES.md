# Recordings used in the opening film

`tools/film-sound.py` slows, filters and mixes these into `public/music/film.mp3`. They were taken unchanged from the npm
package `game-sound-effects` 0.2.6, which marks all its sounds CC0 1.0 (free to use, no credit needed) and lists where each
one came from. Last column: what was found when the original source was checked on 2026-12-28.

| File | Original | Author | Checked |
|---|---|---|---|
| roar-1, roar-2, roar-3 | OpenGameArt, `monster-or-beast-sounds` (Beast Growl 2, 3, 5) | pauliuw | page says CC0 |
| roar-5, chain-3, chain-4 | OpenGameArt, `80-cc0-rpg-sfx` | rubberduck | page says CC0 |
| rain-1 | OpenGameArt, `amb-rain-loop-1` | Kresiek The Furry | page says CC0 |
| drawKnife1, drawKnife2, creak1, creak2, cloth1, clothBelt | Kenney, RPG Audio | Kenney | page says CC0 |
| card-fan-1 | Kenney, Casino Audio | Kenney | package says CC0, page not opened |
| campfire-1 | OpenGameArt, `fireplace-sound-loop` (fire.wav) | not shown | a comment there reports that the maker confirmed CC0 |
| thunder-1 | OpenGameArt, `100-cc0-sfx-2` (sfx100v2_thunder_01) | rubberduck | CC0 is in the title, page could not be opened |

`voice.flac` is the narrator, made by the game's author in Google AI Studio (Gemini speech) from the film's captions.

Everything else in the film (wind, wings, drums, heart, breath, whispers, magic) is made by the script itself.

`oath-kneel.mp3`, `oath-tell.mp3` and `oath-order.mp3` are the Archangel in the film before Act III (`tools/film-oath.py`),
three parts of one recording made with ElevenLabs v4 on Higgsfield, voice "Alistair". They also led the lips in the clips.
