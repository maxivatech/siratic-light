# Tests for the Journey of Light preview (`next/`)

These scripts serve `next/` locally and play it in a real browser with Playwright.
The YouTube player is replaced by a small stand-in, so no network is needed.
Clicks are given in the game's own units; `lib.mjs` turns them into page positions for any screen shape.

    npm i playwright && npx playwright install chromium
    cd tests/next
    node land.mjs 8 0 1                  # age 8, Easy, one story: all five games, story, questions, lantern game
    VP=1024x768 node land.mjs 9 0 21     # the whole journey at tablet size (about 25 minutes)
    node ci.mjs                          # what runs on every change: one whole story (ages 8 and 12) and the damaged-save checks; exits with an error if anything fails
    node kinds41.mjs                     # Preview 41: the five newer games (join the stars, measure the oil, clear the way, tile pairs, the dark way): every level of every story is made and checked, each game is played to the end at ages 6, 9 and 12, with hints, wrong taps and dragging (VP=1024x768 for tablet size)
    node lottie36.mjs                    # Preview 36: Little Light's walk and the badge pop-in are played by Lottie; without Lottie the game plays as before (pictures)
    node map37.mjs                       # Preview 37: the whole journey (ten places, each name with the lanterns of its road) and every road close up: no lantern or name covers another, a name opens its road, a lantern opens its story (VP=1024x768 for tablet size)
    node look33.mjs                      # Preview 33: the stories added after 23 (questions, recorded lines, no sacred name on anything a child taps) and the cards on a large computer screen
    node rewards32.mjs                   # Preview 32: badge rewards from a grown-up (promise, arrival, ribbon, certificate), privacy notice, a new version arriving by itself, the preview's own saved players (VP=1024x768 for tablet size)
    node look31.mjs                      # Preview 31: story after four games, "Next game" / "Try it harder", level stars, journey numbers, locked stories (pictures and checks)
    node journey34.mjs                   # every arrival page, badge and song, the end of today's stories at the sign, then "My journey" with My songs and My stories (VP=1024x768 for tablet size)
    node scenes30.mjs                    # a mirrors game in each of the eleven new scenes, before and after the win (pictures)
    node look29.mjs 0 9                  # pictures of the new look (Preview 29): counters, "leave this game?", out of turns, glass signs, story card, questions, win card
    node title29.mjs                     # pictures of the start page as Little Light walks in
    node who29.mjs                       # pictures of "Who is playing?" (EMPTY=1 for a first visit)
    node card29.mjs                      # pictures of the story card at three moments of a story
    node look28.mjs 0 9                  # pictures of Little Light in all five games, on the map and the story card (land, age)
    node look28b.mjs                     # Little Light in race the dawn, on the story card and in the ending
    node look27.mjs                      # story video (paused player stays in view), save code, privacy notice, finale
    VP=1024x768 node look27.mjs
    node edge.mjs                        # out of flames, random taps, damaged saves, spare copy, blocked storage
    node nofilter.mjs                    # mirrors with canvas blur switched off (as on Safari), and playing offline

Screenshots are written to `shots/` (not committed).
