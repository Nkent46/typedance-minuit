# TypeDance -Minuit-!!   /   GAME DESIGN   /   ENGLISH EDITION

## Contents

1. Player actions

2. Core and blocks

3. Interfaces and checks

## Player actions



```
[ Cast and stage ] ---- [ Battle / Story ] ---- [ Story and guide ]
    |                 |                 |
[ Next or replay ] ---- [ Results ] ---- [ Perform ]
```



After the repair, Colette and Bis wave from inside the manor gates as Lucien goes home to the workshop. Choose from seven stages. Battle starts a round. In Story, chapter 1 offers a skippable lesson after the exchange. The other six chapters go straight to the duel.

Move with W, A, S and D for back, left, forward and right. Tap J, K, L and the semicolon key to sweep left, reach, dip and sweep right. In battle, Quarrel holds your position. Type each full line with spaces. Esc pauses or resumes.

## Core and blocks



```
[ A1–A5 Score, text ] ---- [ B1 Judge ] ---- [ C1–2 Stage ]
    |                 |                 |
[ F Guide / E Test / R ZIP ] ---- [ D1–3 Controls ] ---- [ Core Director ]
```





The instrumental by Sound supplies the clock. Core passes playback time and inputs to each block. The score depends on event time and stays consistent across frame rates.

## Interfaces and checks

### CORE    Direction and playback

Run the local HTML. Draw the backdrop on story entry. Core handles selection, playback and results, and reads HTMLAudioElement.currentTime in seconds. Save the selected stage, mode, dialogue position and best scores locally. Offer the next stage after a win.

### A1–5    Tracks, charts and dialogue

Bars by stage: 40, 64, 64, 54, 72, 76, 83. Steps / positions / replies: 74/10/12, 138/22/12 twice, 207/33/18, 270/43/24, 280/45/24, 336/58/18. Past Midnight (0:01) runs at 120 BPM for 166 seconds. The final 23 seconds of dance cover 73 taps and 16 marks. Nine quick steps lead to the bow at 164 seconds. Quarrel starts at beats 64, 160 and 256. A2–5 hold both routes and the epilogue in Japanese and English.

### B1    Judgment and duel

A correct move earns 100 or 60 plus up to 50 for proximity at keydown. Half-beat steps have distinct timing windows. Each four-beat line has up to 11 characters including spaces for a pace of five keys per second. Each correct key earns 20 immediately. Partial scores carry over.

### C1–2    Scene and animation

Meet Noël at the market, Margot in the arcade, Benoît on the bridge and Céleste in the observatory. The rematch returns to the white glasshouse, black drapes and astronomical clock of stage 1. Inés wears a soft off-white concert jacket and bows her cello to the beat. Player keys and rival beats trigger poses. Bis dances on the clock in the finale. C2 draws a stud on the beret after the hand returns. Depth scales both dancers. Each call arrives word by word. A four-beat countdown previews the next mode and input.

### D1–3    Input and presentation

Use built-in HTML, CSS, JavaScript, DOM, Canvas 2D, images and audio, keyboard, pointer, fullscreen, animation and timing, and local storage. Match face sizes. F1 shows the figure and the farewell at the gate. Chapters 6–7 use header titles. The game has zero third-party dependencies.

### F1–2    Dialogue and tutorial

F1 presents the exchange. F2 teaches movement, four timed keys and typing with spaces. Enter advances the lesson. Esc skips to the duel. Practice is silent. Battle starts at zero. Retries go directly to the song. After the repair the three walk to the gate. The epilogue opens on the empty market. Colette waits, then Lucien arrives.

### E1–9    Verification

Sound and ImageGen produce assets. Tests use Node.js, Playwright, Python, NumPy, PDF, image and audio utilities. Test timing, input, rival, charts, reading, battle entry, translation, progression and lesson controls.

### R1    Offline distribution

Node.js and Python zipfile package the HTML, instructions, MIT license and streaming terms. Embed original MP3, WebP and GIF bytes. Keep the browser guide under docs. Test the extracted game and all seven tracks offline.