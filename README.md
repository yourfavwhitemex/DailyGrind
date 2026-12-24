# RETROKINGS: DAILY GRIND

Scale it, print it, ship it. A pixel-art arcade game about a graphic designer running a studio and his own brand. A MexGaming game, built on the Top Shelf engine.

## How to play

- Clients walk in with a **ticket**. Tap an ink or a packaged item to fetch it. You can **tap ahead**: up to six jobs queue up. Tap a queued job to cancel it.
- Prints go to the **press**. Hold to scale the logo up. It coasts a little when you let go. Green is right, the white line is exact, orange is oversize. Then **print it**.
- When everything is done the ticket turns green. Tap it to **ship it**.
- **Going bigger** than the ticket earns a fatter tip, unless the **design critic** is live on the wall screen. Amber means he is dialing, red means he can see your press. Get caught and you refund $10, lose your streak, 10 hype and your shot at Gold.
- **Gus** is patient, **Tess** tips extra for exact sizes, **Dre** tips extra for oversize, **Nia** is in a rush but pays $3 more, **Rosa** brings pan dulce that calms the line down.
- **Print room**: load, ink and fold your own Retrokings tees. Orders go on hold while you are in there, but the presses keep running. Quick inks need more ink halfway. The slow ones run from 2 minutes to 2 hours on the real clock, finish with the game closed, and sell for more. Your tees use the same ink as client jobs. Every can mixes to five shades, 60 colors in all, and you pick the tee and one of 49 designs. One design a day is **hot** and sells for $3 more. The rack drops at closing time, and **hype** plus the ink sets the price.
- **How to play**: five hands-on lessons (fill an order, tap ahead, go bigger, the critic, your own line) on a stand-in save. Replay it any time from the start menu.
- **Store**: seven add-ons, five design packs, four new garments (ringer, long sleeve, jersey, hoodie) and six colorways that repaint the studio.
- **Daily**: three challenges a day and a streak. One missed day is forgiven, and every 7th day pays a free design.
- **Share**: the picker makes a picture of your design to post or save.
- Miss a day's goal and clients wait longer next time. Miss it twice and the goal eases a little.
- Six days from Soft Launch to The Big Drop, then **All-Nighter**: no closing time, three walkouts and it's over.
- Gold: no walkouts, two exact sizes, never called tacky.

Keyboard: 1-3 tickets, Q W E R / A S D F / Z X C V inks, 4-6 packaged, hold Space to scale, Enter to print, Backspace to shrink, G print room, P pause.

## Files

No build step. `js/rules.js` (every number and name), `game.js` (the day), `world.js` (drawing), `gfx.js` (WebGL2 renderer and lighting, canvas fallback with `?flat`), `bench.js` (the press), `prints.js` (the 49 graphics it prints), `meta.js` (store, daily challenges, streak, colorways), `ui.js`, `audio.js`, `fx.js`.

## Credits

- Furniture, register and clothes rack: rendered to pixels from Kenney Furniture Kit and Mini Shop, CC0
- Effects: [pixelfx](https://github.com/patch-gg/pixelfx), MIT (see `vendor/pixelfx/`)
- Lighting after [LutLight2D](https://github.com/NullTale/LutLight2D), MIT. Wipes after [Universal Transition Shader](https://github.com/cashew-olddew/Universal-Transition-Shader), CC0
- Music and 8-bit sounds: 8Bit SFX & Music Pack by Hunter Audio Production, licensed for use in this game. Please don't reuse the sound files separately
- Chips and cards: Kenney Casino Audio, CC0. Stamp, bag, receipt, keys: [Hangtag UI](https://github.com/finktheartist/hangtag-ui) and [Aura Clash UI](https://github.com/finktheartist/aura-clash-ui), MIT
- Icons: [Pixel Icon Library](https://github.com/hackernoon/pixel-icon-library) by HackerNoon, CC BY 4.0, recolored
- Interface: windows and cascading errors after [Paradise OS UI](https://github.com/finktheartist/paradise-os-ui); polybag, bar-tack, hazard tape, price tags, label printer and their sounds after [Hangtag UI](https://github.com/finktheartist/hangtag-ui); score reels after [Pinball UI](https://github.com/finktheartist/pinball-ui); launch button after [Cockpit UI](https://github.com/finktheartist/cockpit-ui); burn-away after [Moveset UI](https://github.com/finktheartist/moveset-ui). All MIT, by Justin Finkelman, redrawn as pixels
- Fonts: Geist Pixel, Bitcount Prop Single and Pixelify Sans, SIL Open Font License (`fonts/OFL.txt`)

## Press kit

Trailers, key art, screenshots, logos and copy are in `press/`, at https://dailygrind.victorianuestra.com/press/
