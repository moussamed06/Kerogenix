# My progress and offline use

Everything here happens in the visitor's own browser. No account, no server, nothing sent.

## My progress
- `assets/js/reader.js` runs on every page and in the geology book. It notes which of the 45 pages have been read (`localStorage['kx-progress-v1']`).
- A page counts as read when 85% of it has scrolled past and it was open long enough: 30 s for a page, 45 s for a lesson, 90 s for a book chapter. The Field Lab and the oil journey need 2 minutes of use. Reading a page in any language counts once.
- `progress.html` (five languages, `assets/js/progress.js`) shows it with the quiz, flashcard, mock exam and PetroBowl results those pages already keep. "Delete my progress" removes all of these.
- Adding a page to read: add it to `LIST` in `reader.js`, and change the number 45 in `assets/css/pages/progress.css`. The test says so if one is forgotten.

## Offline use
- `sw.js` keeps a copy of each page a visitor opens, with its files: the last 60 pages and 320 files.
- The internet always comes first. The copy is used only without a connection, or when nothing has come after 5 seconds. So an update to the site shows at once.
- Never kept: the Field Lab (38 MB of data), videos, sound, PDFs.
- A page that was never opened shows `offline.html`, which lists the pages that do open.
- After changing `offline.html`, raise `V` in `sw.js`.

## Switching offline use off
Replace the whole of `sw.js` with the lines below and deploy. Do not just delete the file. Browsers pick it up at the next visit, delete the copies and go back to normal. Remove `offline()` from `reader.js` in the same change.

```js
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n.startsWith('kx-'))await caches.delete(n);
 await self.registration.unregister();
})()));
```

## Tests
- `node tools/test-progress.js`: the rules (no browser).
- `node tools/test-offline.js`: opens the site in a browser, switches the server off and checks what still works (needs Playwright, about a minute).

## Limits
- iPhone's Safari may delete saved data when a visitor does not return for about a week of use. The page says so.
