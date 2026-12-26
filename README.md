# Wyrmgrave

### [Play it in your browser](https://ahaemmig.github.io/Wyrmgrave/)

A dark medieval fantasy card game for the browser. Fight your way through a campaign of ten battles, or duel another player over your network.

![A duel in Wyrmgrave](docs/duel.webp)

- 5 heroes and 82 cards to collect, from goblins and slimes to krakens and dragons
- Campaign with bosses, relics and card rewards
- Fuse two or three copies of a card into a stronger one
- Duels for two players with open games, rematches and reconnecting

## Start

You need [Node.js](https://nodejs.org) 18 or newer. There is nothing else to install.

After Installation you need to open Powershell and go to the folder with server (usually under: C:\Users\"xxx"\Downloads\Wyrmgrave-main\Wyrmgrave-main
```
node server.js
```

Then open http://localhost:3000. To use another port: `npm start -- 3001`

## Play against others

1. Start the game on one computer. The window lists an address for other players, such as `http://192.168.1.20:3000`.
2. Everyone opens that address in a browser. Phones work too, as long as they are in the same network.
3. Choose **Play against others**. One player opens a game, the other one joins it.

To try it alone, open http://localhost:3000 in two browser tabs.

**Others cannot connect?** The firewall usually blocks it. On Windows, allow Node.js on private networks when Windows asks. Guest networks often keep devices apart, so use the normal one.

**Over the internet:** run it on a server or a hosting service that runs Node.js, with the start command `npm start`. The server reads its port from the `PORT` variable. Run only one instance, because open games are kept in memory. GitHub Pages can only show the campaign: it cannot run the server, so the duel button stays hidden there.

## Good to know

- A turn lasts 100 seconds. A player who loses the connection has 60 seconds to come back. Change this with the variables `TURN_SECONDS` and `AWAY_SECONDS`.
- The rules of a duel run on the server. A browser never receives the other player's hand.
- The campaign is saved in the browser, separately for each address. Progress on `localhost` does not show up on `192.168…`.
- There are no accounts and no passwords. Anyone who can open the address can play.

## Where things are

| File | What it does |
| --- | --- |
| `public/js/rules.js` | Cards, heroes, campaign, rules and the computer opponent |
| `public/js/fx.js` | Particle effects and sound |
| `public/js/ui.js` | Screens, controls and animations |
| `public/js/duel.js` | Duel lobby and connection |
| `public/art/` | Card pictures, named after the card's id |
| `server.js` | Web server and list of open games |
| `server/duels.js` | One running duel |

To change a card, edit its line at the top of `public/js/rules.js`: `c` is the cost, `a` the attack, `d` the defense. For a new card, add a line there and a 3:4 picture named `<id>.webp` in `public/art/`.

## Credits

Card art was made with AI image generators (Seedream, Z Image and Google Gemini). Fonts: Alegreya Sans and Grenze Gotisch, both under the SIL Open Font License, see `public/fonts/`.
