# Version history

Each version is a commit in this repository, so any of them can be restored.
Copies of each index.html are also kept in the project files under versions/.

## Preview 41 · 2027-01-01 · Five new kinds of game: ten in all (at /next/ only)
- The owner's request of 1 January 2027: the games felt too alike, so five more kinds join the five there were, each tied to the world of the stories and each asking the child to do something different
- Join the stars: the night sky over the story's place. Tap the numbered stars in order and a picture appears (a lantern, a tent, a water jug, a boat, a book and more). Younger children count in ones; older ones count in twos, fives, sevens, or backwards, past stars that do not belong. Practises counting and number order
- Measure the oil: three jars and a lamp that needs an exact number of cups. Tap a jar, then another, to pour; the oil runs until one jar is empty or the other is full. Practises measuring and planning
- Clear the way: crates slide up and down, rolled carpets slide left and right, rocks stay. Slide them (with a finger, or by tapping) until Little Light's path to the lantern is open. Practises planning several steps ahead
- Tile pairs: turn two tiles and find the two that are the same. Twelve plain signs from the stories' world (star, new moon, lantern, jug, tent, drop, key, boat, gem, book, mountains, palm); on harder levels some signs come twice in two colours. Practises remembering where things are
- The dark way: the paths are lit for a few seconds, then it is dark and Little Light lights only what is near. Lead Little Light to every lantern (tap, or the arrow keys). No flames and no way to lose. Practises keeping a path in mind
- Every story still has five games, now each of another kind, and two stories in a row show all ten. The last game of a story is race the dawn or the dark way. Stars already earned stay with their story and game number
- Each new game has five levels of difficulty (age group plus Easy, Medium, Hard), hints, "Try it harder", its own counter at the top, its own sign on the story card and its own line on the win card. Levels are made in the game and kept for the session, so "start again" gives the same one
- Nothing religious was added: no sacred name, verse or holy place stands in any of the new games, and no people or animals are drawn
- 62 new spoken lines are NOT recorded yet: until they are, the device's own voice reads them (as the game already does for any line without a recording). Recording needs the owner's Google voice, which this session could not reach
- Test: tests/next/kinds41.mjs (part of ci.mjs): 3,625 levels made and checked (725 of each kind), each kind won at ages 6, 9 and 12

## Preview 40 · 2027-01-01 · The questions of stories 24 to 32 are approved; their hints are now the book's own sentences (at /next/ only)
- The owner approved the 30 questions of stories 24 to 27 and 29 to 32 on 1 January 2027, on the condition that they follow his rules. Every question and answer was checked again against the book text: all 30 agree with the story, no sacred name stands in a spoken question or on an answer a child taps, and the passages not meant for children are not used
- One rule was not met and is now: the hint shown after a wrong answer ("Listen again to the story: ...") was written in simple words for these stories. All 30 hints are now sentences from the book, word for word, as in stories 1 to 22
- Five answer pictures changed so that no picture of a hand, a face or a person stands for the Prophet or a member of his family: story 24 questions 1 and 2, story 25 question 3, story 32 questions 2 and 4
- Questions and answers themselves did not change, so no voice line was recorded again

## Preview 39 · 2026-12-30 · Three new stories from the channel: 30, 31 and 32 (at /next/ only)
- The owner's request of 30 December ("there is more story updated in the YouTube channel"): stories 30 "Not Again! | The Troublesome Neighbour", 31 "My Tree! | The Date Palm Tree" and 32 "Where Is He? | At Umm Salama's Home" join at the end, in channel order, as journey stories 27, 28 and 29. All three are under six minutes. The road to Samarra now holds 7 of its 11 stories; nothing earlier moved
- Three new scenes painted in the owner's Gemini, dark and lit: The Busy Street, The Palm Garden and a quiet night courtyard. Story 32 is set in a holy home, so its games are set in an ordinary courtyard and the picture of Medina stands on the story card only. No people, no animals, no writing in any scene
- Twelve DRAFT questions (four per story), written in simple words from the book text, waiting for the owner's approval. No sacred name stands on anything a child taps or in a spoken question
- 19 new recorded lines in the same voice (328 lines in all), 75 new puzzles (725 in all, every one checked solvable), offline list 416 files
- Tests: map37 and look33 now expect 29 stories; scenes30 played a mirrors game in each new scene
## Preview 38 · 2026-12-30 · The badge burst no longer touches the words beside the badge (at /next/ only)
- The owner's comment of 30 December on the picture of Preview 36: while the badge popped in, its rings and sparks ran over the words "You earned the ... badge!"
- The words now stand further from the badge, clear of the whole burst. Test: lottie36.mjs measures the distance

## Preview 37 · 2026-12-30 · The whole journey shows the ten places; each road opens close up with its own story lanterns (at /next/ only)
- The owner's choice of 27 and 30 December (he found the map crowded and approved the sample): the map of the whole journey no longer carries a lantern for every story. It shows the ten places, the road and the light as far as it has come. Under the name of each place stands how many story lanterns glow on the road that leads there ("3 of 11"); a road whose stories are still to come says "soon"
- Tapping a name with its lanterns opens that road close up, on a view of its own: a winding road with room for all its stories (eleven), the place it leaves small at the start, the place it leads to large at the end, the badge that waits there, and the journey number on every lantern. This holds a hundred stories and more without crowding
- On a road: a glowing lantern opens its story again, the waiting one pulses and carries a label with the picture of its story, later ones wear a padlock. Little Light stands beside the waiting story. Two buttons step to the road before and the road after (only roads that have stories). The round button at the bottom right goes to the whole journey and back to the road of the waiting story
- After a story the child comes back to the road of the next story. When a place lights up, the whole journey is shown with the place, as before; after the words about the place the next road opens
- The places stay scenery: their pictures cannot be tapped, on the whole journey or on a road. What a child taps is the name plate with the lantern count, and the story lanterns
- Where the stories end for now, the sign "More stories soon" stands on the road close up (and on the whole journey); Little Light waits beside it when every story glows
- The backdrop of a road is the painted map, close to that stretch and softened by hand (no canvas blur, so it looks the same on an iPad)
- The names of Qom and Karbala stand on another side of their pictures, so that the larger name plates do not cover each other
- No new spoken lines; no change to the games, the stories, the questions, the badges or the saves
- Test: tests/next/map37.mjs (part of ci.mjs, replaces map34.mjs; map30.mjs removed): every point of the journey at 1280x720, 1024x768, 1180x820 and 1920x1080
## Preview 36 · 2026-12-30 · Little Light's walk and the badge that pops in are Lottie animations (at /next/ only)
- The owner's choice of 30 December: add only Lottie, with nothing to install on his computer. The Lottie player (lottie-web 5.13.0, MIT licence, the small canvas build) is kept in the game's own folder as next/lottie.min.js; nothing is loaded from another site
- Little Light's walk: each foot stays where it lands while the body passes over it and then swings forward, the arms swing against the legs, the lantern rocks from foot to foot, and a small breath of light shows where a foot lands. Used wherever Little Light walks or runs (start page, the stones game, race the dawn); standing, cheering and hopping are drawn as before
- A badge pops in on the arrival page: it grows from nothing, goes a little too far and settles, with two rings of light and small sparks in the game's colours. The sparks have four points and stay clear of the words about the place
- Both animations are made by tools/anim/make.mjs (node tools/anim/make.mjs writes next/anim.js), so no drawing program is needed
- If Lottie is missing or fails, the game draws Little Light and shows the badge as in Preview 35. With "reduce motion" switched on in the device the badge appears without the burst
- Works without internet: the player and the animations are saved with the game's scripts
- Test: tests/next/lottie36.mjs (part of ci.mjs)

## Preview 35 · 2026-12-30 · The words about a place and its badge open by themselves (at /next/ only)
- The owner's report of 30 December: the arrival talk and the badge seemed to come only after a tap. They did open by themselves, but only after seven and a half seconds, under a line that said "Tap to go on"
- Now the arrival page opens by itself four seconds after the place lights up (six at the Kaaba), and the line "Tap to go on" is gone. A tap still opens it sooner
- Test: journey34.mjs reaches the first place without a tap and checks that the page opens

## Preview 34 · 2026-12-29 · Stories in the order of the channel, eleven to a road; each badge belongs to the one honoured at its place (at /next/ only)
- The owner's choice of 28 and 29 December: the stories follow each other in the order of the channel (journey number 1 is story 1), so a new story is always the next lantern at the end and never lands on an earlier road. The grouping of the stories by value is gone
- Each road holds eleven stories: the first eleven on the road to Mashhad, the next eleven on the road to Qom, and so on; the last road takes what is left of the book. A story that was left out and is let in later also goes to the end
- A place lights up, and gives its badge, only when its road is full and every story on it glows. With the 26 stories of today the roads to Mashhad and Qom are full and the road to Samarra has four of eleven: two badges (Kindness, Knowledge) can be earned now; the other eight, the three songs and the ending at the Kaaba wait for new stories
- The ten badges, their words and the arrival texts are unchanged. The badge of a place belongs to the one honoured there (approved by the owner on 29 December): Mashhad Imam Reza, Qom Lady Fatima Masuma, Samarra Imam Mahdi, Kadhimiya Imam al-Kadhim, Karbala Imam Husayn, Najaf Imam Ali, Damascus Lady Zaynab, Medina the Prophet; the badges of Jerusalem and Mecca stay with the place. The names are said on the arrival page only, never on a button
- Where the stories end for now a small sign stands on the road ("More stories soon"). When every story glows, Little Light waits beside it and says "You lit every story so far! The road goes on when a new story arrives." (two new recorded lines, same voice; 309 in all)
- The light stops at the sign; it travels on to the Kaaba only when the whole journey is done
- Journey numbers changed once (they followed the value roads before). What a child has won is kept, because wins are saved by the channel's story number. A place that was lit under the old roads and is dark again is celebrated when its road is done
- All mirror puzzles were made again for the new order (650, each checked by the solver)
- Map: eleven lanterns on a short road stand on and beside it; a crowded stretch is settled in three passes so that no lantern covers another one
- Test: tests/next/map34.mjs (part of ci.mjs, replaces map33.mjs)

## Preview 33 · 2026-12-25 · Five new stories (24, 25, 26, 27, 29) and larger cards on big screens (at /next/ only)
- Five stories published on the channel after story 23 are in the game, each with its own painted scene (night and lit), five games and questions: 24 "First the Neighbours!" (The Neighbours' Lane, Kindness road), 25 "Fair to Both!" (The Fair Court, Justice road), 26 (The Travellers' Rest, Faith road, the first story on the road to Jerusalem, so the Faith badge can now be earned), 27 "Who Is Truly Strongest?" (The Stone Field, Patience road), 29 "Just One Lunch?" (The Palace Yard, Courage road). The game now has 26 stories and 130 games
- Story 28 (6 minutes 20) and story 23 stay out: videos over six minutes are left out unless the owner makes an exception
- Story 26: the channel's title begins with a sacred name, so the label a child taps on the map and the shelf is the book's title "In the Land of Mina"; the channel's words stand on the story card
- The 18 questions of the new stories and their hint lines are drafts in simple words written for this preview, not sentences of the book. They wait for the owner's approval. No sacred name stands in an answer a child taps or in a spoken question
- The new paintings have no people, no animals and no writing; the scenes are ordinary places (a lane, a court yard, a resting place in the desert, a field, a palace yard). Their lanterns hang near the edges of the picture, so the board of these lands runs from the first column to the last
- All mirror puzzles were made again for the new order of 26 stories (650, each checked by the solver). The maker of the puzzles is now in the repository: tools/levels (node tools/levels/gen.js writes next/core.js)
- Journey numbers run 1 to 26; a story's number can change when stories are added (saves are kept by the channel's story number, so no progress moves)
- Map: three or more stories on a short stretch of road now each take a free spot on or beside the road, so that no lantern covers another one, a place or the name of a place
- On a large computer screen the cards made of page elements (who is playing, questions, arrival page, My journey, rewards, pause) grow with the picture and keep the same share of the screen as on a 1280 pixel wide window
- 31 new recorded lines (same voice): the names of the new stories, their closing lines, tips and questions. 307 lines in all
- Tests: tests/next/look33.mjs and map33.mjs (both part of ci.mjs)

## Preview 32 · 2026-12-25 · Badge rewards from parents, Siratic privacy notice, previews with their own players, new versions arrive by themselves (at /next/ first) (moved to the main address on 2026-12-27 at the owner’s word, made from commit f023cda while /next/ already held Preview 33)
- Badge rewards (the owner's idea): under "For grown-ups", behind the sum, a parent can type a promise for each badge of each player (for example "a trip to the park"). The words are kept only on the device, with the player's progress
- When the badge is earned, the arrival page shows the promise and says "A reward is waiting for you. Show your grown-up!" (recorded line; the parent's own words are read by a voice that lives on the device, or shown without sound when there is none)
- "My journey" shows a waiting reward under its badge. When the parent marks it "Reward given", the badge gets a gold ribbon
- Certificate: for every earned badge the parent can open a certificate with the child's name (which can be changed for the paper) and print it
- Privacy notice: made by Siratic, questions from parents to info@siratic.org; Maxiva is no longer named; a line about the reward words
- The start page, the "turn your tablet" card and the app description say the game is for tablets and computers
- The preview (/next/) keeps its own saved players. The first time it opens it starts from a copy of the main game's players; the main game's save is only read
- A new version reaches a returning player by itself: the page asks the site which version is the newest when it opens, when the child comes back to it and now and then, and loads the newer one at a quiet moment only (the start page, or the map with nothing open), never during a game
- The row of buttons on an arrival page no longer covers the last line above it
- Test: tests/next/rewards32.mjs (also part of ci.mjs)

## Preview 31 · 2026-12-25 · Story after four games, free choice of level, journey numbers, locked stories (at /next/ first; moved to the main address the same day at the owner's word)
- New order in every story (the owner's request): games 1 to 4, then the story and its questions, then the last game (race the dawn) to light the lantern
- Levels: Easy, Medium and Hard are all open from the start; the "finish Medium to open Hard" lock is gone
- After a win the child chooses: "Next game", or "Try it harder" for the same game one level up. A harder try is for that one game; the next game opens on the level chosen on the story card
- Each level of each game keeps its own stars. The story card shows three small stars under every game (Easy, Medium, Hard), and a star on a level button once all five games are won on that level
- A game counts as played once it is won on any level, so the story moves on whichever level the child likes
- Numbers on the map, the story card and in play are the place of a story on the journey (1, 2, 3 and so on along the roads). The channel's story number stays inside, for the video and the book; the numbers are counted again when stories are added
- A story that is not open yet wears a small padlock. A tap shows its name and says, in words and voice: "This story is still locked. Play the stories before it first."
- Voice: the story names are spoken without a number (21 lines recorded again), two new sentences; 275 lines in all
- Tests: `look31.mjs` (order, levels, numbers, locked stories)

## Main game · 2026-12-25 · Journey of Light replaces the first game at the main address
- The owner asked for the latest preview to become the main game and for the old version to be removed. The main address now serves Journey of Light (Preview 30, see below)
- The first game ("Siratic: Follow the Light", v2.2) is no longer on the site. It can be restored from this repository (file `index.html` at commit 199bed4) and from the project files (`versions/v2.2-2026-12-10-shia-review.html`)
- `next/` stays as the preview address: a new build is tested there first. `node tools/release.mjs` copies the tested preview to the main address
- The game and its preview keep their saved pages apart (offline store), so neither clears the other's
- The weekly playlist check is switched off: it was written for the first game and has to be rebuilt for Journey of Light

## Preview 30 · 2026-12-25 · Roads of values, arrival pages, badges, songs, "My journey" (at /next/ only)
- The stories are grouped on ten roads, one for each place of the journey, by the value each story teaches: Mashhad Kindness, Qom Knowledge, Samarra Hope, Kadhimiya Forgiveness, Karbala Courage, Najaf Justice, Damascus Patience, Jerusalem Faith, Medina Mercy, Mecca Unity. The 21 stories of the game now come in road order (the Jerusalem road has no story yet; its stories are still to come)
- The puzzles were made again for the new order, so new kinds of pieces are still met one at a time from the first story on; every level was checked by the generator (525 levels)
- Arrival page: when a place lights up, a page tells a little about it (read aloud by Little Light's voice), gives the badge of its value, and offers the place's song where the channel has one
- Ten painted badges, each an eight-pointed brass star with one symbol and no writing
- Songs: the channel's songs for children play whole from YouTube, like the stories: Najaf, Damascus and Medina have one each today. A further song of a place would open along the road to it
- "My journey" (button on the map): the badges, "My songs" and "My stories", each group under its place. A story the child has watched can be watched again there without playing its games; stories not reached yet show as dim lanterns
- Eleven stories have their own painted scene now (1, 11, 13, 14, 16 to 22) in place of a borrowed one; the board follows the painted lanterns of each scene
- On the map, story lanterns on a short stretch of road stand beside the road so that no two cover each other
- 23 new voice lines (ten arrival texts, ten badge lines, three short lines), 252 in all
- Tests: `journey30.mjs` (arrival pages, songs, My journey), `scenes30.mjs` and `map30.mjs` (pictures); `ci.mjs` runs `journey30.mjs` too
- The live game at the main address is unchanged

## Preview 29 · 2026-12-14 · New look, new start page, calm sound (at /next/ only)
- New start page: Little Light walks in along the caravan road, the lanterns wake one after the other, and a large Play button is ready from the first moment
- New look everywhere: cream cards with a teal frame, gold for the main button, and one rounded typeface (Baloo 2, SIL Open Font License; the files are inside the game, so no font service is asked)
- "Who is playing?": each player has a lantern of their own colour. A new player picks a lantern and taps an age; a name is welcome but not needed
- Story card: the steps of a story in one row (two games, the story, the questions, three more games) and one large button for the next step; the levels are smaller, under it
- Race the dawn never stops for a number question: a bump only slows Little Light. In the puzzles, a child who runs out of turns can answer a number question or start again with a hint
- A game can wait: "Leave this game?" before going back to the map, and a run that is interrupted (another app, a call) waits until the child comes back
- Window of light: every colour of glass also carries its own small sign, so the pieces can be matched without telling colours apart
- Background sound is calm (the owner's choice): wind, a low hum and the chimes of the game. The plucked tune is gone
- Smaller things: the game answers sooner after a win, larger flames in the counter, the sound switch is remembered, the story picture is never cut on a very wide window, two unused pictures are no longer downloaded, and the game no longer asks for a recording that is not there
- The start page says plainly: "Puzzles are saved on this device. Stories need the internet."
- Tests: `tests/next/ci.mjs` plays one whole story and the damaged-save checks; a workflow runs it on every change to next/
- The live game at the main address is unchanged

## Preview 28 · 2026-12-13 · Little Light is a walking lantern (at /next/ only)
- Little Light is now a small six-sided brass lantern with a round ball of light inside (two dot eyes and a smile), in place of the flame on a spouted oil lamp
- The lantern walks on two short brass legs from stone to stone and runs in Race the dawn; its arms go up and the light shines out through small openings in the dome when it is happy
- New home-screen icon with the walking lantern (new file names icon2-*.png, so tablets fetch it afresh; a tablet that already has the old icon keeps it until the game is added to the Home Screen again)
- Nothing else changed: same games, stories, questions, voice and saves as Preview 27

## Preview 27 · 2026-12-13 · Tablet screen, safe progress, privacy notice (at /next/ only)
- The mirror light glows the same on iPad and Safari (the glow no longer needs a browser blur, and the mirror game runs faster)
- Progress is protected: a spare copy of the save, damaged saves are mended instead of stopping the game, and the browser is asked to keep the save
- For grown-ups: a save code to keep progress or move it to another tablet, and a privacy notice for parents
- Story video: the paused player stays in view, as YouTube asks; when the story ends the player is closed and the game's own card is shown
- Tablets (4:3) use the whole screen: the map and opening fill it, puzzles keep their painting with the buttons above and Little Light's words below; larger buttons and small text
- Tests for the preview added under tests/next/
- The live game at the main address is unchanged

## Preview · 2026-12-10 · New look prototype at /next/
- A separate playable preview of the new visual direction (opening, journey map, one land with three light puzzles). The live game at the main address is unchanged

## v2.2 · 2026-12-10 · Shia perspective review
- Lessons name the Holy Prophet and the Imams with salutations: "peace be upon him and his household" for the Holy Prophet, "peace be upon him" for the Imams
- Claude's own wording uses "Allah"; book quotes stay word for word
- Salman named as Salman al-Farsi; the al-Baqir question names Imam Muhammad ibn Ali (peace be upon him)

## v2.1 · 2026-12-10 · Companion renamed
- The lantern companion is now called Little Light instead of Noor, to keep the focus on light

## v2 · 2026-12-10 · All stories, questions and feedback
- All 125 book stories on the map: 23 with videos, 87 more as puzzle worlds with "video coming soon"; 15 stories unsuitable for ages 6-12 left out
- Questions from the book after each video (open at 80% watched), replay on a wrong answer, a "what would you do?" reflection
- Lesson line, virtue lamps and the Light of Character tree; story-echo puzzles; harder planning for ages 9-12
- Read-aloud, picture answers, parent and teacher view with printable talk cards
- Grown-ups can leave feedback from any screen; owner review and "open all worlds" switches
- Weekly playlist sync adds new videos as hidden drafts

## v1 · First release
- 22 worlds of light puzzles, one per published episode, each ending with the episode's video
