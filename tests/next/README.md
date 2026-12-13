# Tests for the Journey of Light preview (`next/`)

These scripts serve `next/` locally and play it in a real browser with Playwright.
The YouTube player is replaced by a small stand-in, so no network is needed.
Clicks are given in the game's own units; `lib.mjs` turns them into page positions for any screen shape.

    npm i playwright && npx playwright install chromium
    cd tests/next
    node land.mjs 8 0 1                  # age 8, Easy, one story: all five games, story, questions, lantern game
    VP=1024x768 node land.mjs 9 0 21     # the whole journey at tablet size (about 25 minutes)
    node look28.mjs 0 9                  # pictures of Little Light in all five games, on the map and the story card (land, age)
    node look28b.mjs                     # Little Light in race the dawn, on the story card and in the ending
    node look27.mjs                      # story video (paused player stays in view), save code, privacy notice, finale
    VP=1024x768 node look27.mjs
    node edge.mjs                        # out of flames, random taps, damaged saves, spare copy, blocked storage
    node nofilter.mjs                    # mirrors with canvas blur switched off (as on Safari), and playing offline

Screenshots are written to `shots/` (not committed).
