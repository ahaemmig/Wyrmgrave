# Wyrmgrave

### Download for [Windows](https://github.com/ahaemmig/Wyrmgrave/releases/latest/download/Wyrmgrave-Setup.exe) or [Mac](https://github.com/ahaemmig/Wyrmgrave/releases/latest/download/Wyrmgrave-Mac.dmg), or [play the campaign in your browser](https://ahaemmig.github.io/Wyrmgrave/)

A dark medieval fantasy card game for the browser. Fight your way through a campaign in three acts, from the goblins on the old road to the seven sins in hell, or duel another player over your network.

![A duel in Wyrmgrave](docs/duel.webp)

- 5 heroes and 161 cards to collect: goblins, slimes, dragons, undead, dwarves, elves, ice creatures, angels and demons
- Campaign in three acts with 28 fights, bosses, relics and a story
- Battles on a 3D board with seven settings, from the old hall to hell (computers only; phones and older graphics chips keep the flat board)
- Two short films with spoken words, a chronicle that fills with the story, and hints for the first battles
- Every foe unlocks new cards for your campaign deck, and the fights get harder the further you go
- Hero powers that grow after Act I and Act II, with two ways to choose from for every hero
- Fuse two or three copies of a card into a stronger one
- Duels for two players with open games, rematches and reconnecting
- Deck builder for duels, with test battles and card suggestions from the computer
- Original soundtrack with 11 pieces, different for each act

## Install it on Windows

1. Download [Wyrmgrave-Setup.exe](https://github.com/ahaemmig/Wyrmgrave/releases/latest/download/Wyrmgrave-Setup.exe) and open it.
2. Windows may show "Windows protected your PC", because the installer has no paid signature. Choose **More info**, then **Run anyway**.
3. Start **Wyrmgrave** from the desktop.

## Install it on a Mac

1. Download [Wyrmgrave-Mac.dmg](https://github.com/ahaemmig/Wyrmgrave/releases/latest/download/Wyrmgrave-Mac.dmg), open it and drag Wyrmgrave into **Applications**. It needs macOS 13 or newer and runs on Macs with Apple chips and with Intel processors.
2. Start Wyrmgrave. The first time, macOS says that it could not verify the app, because it has no paid Apple signature. Choose **Done**.
3. Open **System Settings > Privacy & Security**, scroll down to Security and choose **Open Anyway**. This is needed once for each new version.
4. When you play against others, allow Wyrmgrave to find devices in your network.

## Play

**Begin campaign** is for playing alone and works offline. **Play against others** starts the server inside the app; there is nothing else to install or type.

## Play against others

1. Both players start the app and choose **Play against others**. They have to be in the same network.
2. Allow Wyrmgrave to use the network when Windows or macOS asks.
3. One player opens a game. It shows up in the other player's list, who joins it.

If a game does not show up, type the address that the other player sees into **Game not in the list?**. Players without the app, for example on a phone, open that address in a browser. The player who opened the game has to keep the app open.

## Run the server without the app

You need [Node.js](https://nodejs.org) 18 or newer. There is nothing else to install.

Open PowerShell and go to the folder with `server.js` (usually `C:\Users\<your name>\Downloads\Wyrmgrave-main\Wyrmgrave-main`), then run:

```
node server.js
```

Then open http://localhost:3000. To use another port: `npm start -- 3001`. Everyone else opens the address that the window lists for other players, such as `http://192.168.1.20:3000`.

To try a duel alone, open http://localhost:3000 in two browser tabs.

**Decks:** play a ready-made deck, or choose **Build a deck** and pick from 148 cards (boss cards exist only in the campaign). A deck holds 18 to 30 cards, up to three copies of each, every legendary card once and four of them at most. **Test this deck** lets the computer fight 1000 battles with it, **Suggest swaps** looks for better cards. Whoever opens a game decides whether own decks and campaign decks are allowed.

**Others cannot connect?** The firewall usually blocks it. On Windows, allow Wyrmgrave (or Node.js) on private networks when Windows asks. Guest networks often keep devices apart, so use the normal one.

**Over the internet:** run it on a server or a hosting service that runs Node.js, with the start command `npm start`. The server reads its port from the `PORT` variable. Run only one instance, because open games are kept in memory. GitHub Pages can only show the campaign: it cannot run the server, so the duel button stays hidden there.

## Build the installers

GitHub builds them for Windows and Mac after every change to the game and puts them on the [releases page](https://github.com/ahaemmig/Wyrmgrave/releases). To build it yourself on Windows: `npm install`, then `npm run installer`. The result is `dist/Wyrmgrave-Setup.exe`. On a Mac, use `npm run installer:mac`, which makes `dist/Wyrmgrave-Mac.dmg`.

## Release a new version

Every change to the game needs its own version number, otherwise GitHub does not build it. In the project folder, run `npm version patch --no-git-tag-version` for a small change (2.1.0 becomes 2.1.1) or `npm version minor --no-git-tag-version` for new cards or rules (2.1.0 becomes 2.2.0), and commit the result.

The title screen shows the version. When the desktop app starts, it asks GitHub for the newest release and offers the download if there is one. Without internet the game simply starts. Versions before 2.1.0 do not have this message.

## Good to know

- When a deck is empty, the cards that were used are shuffled back in. Nobody runs out of cards.
- A campaign that was started before version 2 goes on in Act II, and the cards of the foes you have beaten are added to your collection.
- Hero powers grow only in the campaign. In duels every hero keeps the first power, so that duels stay fair.
- A turn lasts 100 seconds. A player who loses the connection has 60 seconds to come back. Change this with the variables `TURN_SECONDS` and `AWAY_SECONDS`.
- Both players of a duel should have the same version. The game says so when they do not, and lets them play anyway.
- The rules of a duel run on the server. A browser never receives the other player's hand.
- The campaign is saved where you play it. The app and each browser address keep their own progress.
- There are no accounts and no passwords. Anyone who can open the address can play.

## Where things are

| File | What it does |
| --- | --- |
| `public/js/rules.js` | Cards, heroes, campaign, rules and the computer opponent |
| `public/js/fx.js` | Particle effects and sound |
| `public/js/elements.js` | Fire, ice, lightning, holy light and bites |
| `public/js/wild.js` | Water, nature, shadow and souls |
| `public/js/marks.js` | Cracks, burns and frost on the cards that are hit, and splashes from card to card |
| `public/js/legends.js`, `public/js/legends2.js` | The own attack of every legendary card |
| `public/js/spells.js` | Spells whose painting comes alive over the table |
| `public/js/skills.js` | Choosing a stronger hero power, and its animations |
| `public/js/build.js` | Deck builder |
| `public/js/coach.js` | Test battles and card suggestions |
| `public/js/music.js` | Which music plays when, and the volume menu |
| `public/js/ui.js` | Screens, controls and animations |
| `public/js/duel.js` | Duel lobby and connection |
| `public/music/` | The eleven pieces of music |
| `public/art/` | Card pictures, named after the card's id |
| `server.js` | Web server and list of open games |
| `server/duels.js` | One running duel |
| `server/lan.js` | Finds games in the same network |
| `desktop/` | The desktop app |
| `public/js/version.js` | The version number, written by `npm version` |

To change a card, edit its line at the top of `public/js/rules.js`: `c` is the cost, `a` the attack, `d` the defense. For a new card, add a line there and a 3:4 picture named `<id>.webp` in `public/art/`.

## Credits

Card art was made with AI image generators (Seedream, Z Image and Google Gemini). Fonts: Alegreya Sans and Grenze Gotisch, both under the SIL Open Font License, see `public/fonts/`. The music was composed for this game and is played by the FluidR3 GM sound font by Frank Wen (MIT License).
