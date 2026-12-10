# Tests

`game.test.mjs` serves the game locally and checks it in a real browser with Playwright:
1,600 generated puzzles solvable, every video world and sample book worlds playable to the end for both age groups,
no drafts shown to children until approved, watch tracking, questions with replay, reflection,
virtue lamps, parent view, printing, the plain-video fallback, and no script errors.
The YouTube player is replaced by a small mock, so the tests need no network.

    npx http-server -p 8765 -s .   # in the repo folder
    npm i playwright && npx playwright install chromium
    node tests/game.test.mjs

The playlist sync can be checked offline:

    INDEX_FILE=/tmp/index.html FEED_FILE=tools/fixtures/feed-sample.xml node tools/sync-playlist.mjs
