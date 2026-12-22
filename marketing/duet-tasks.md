# Videos and posters for Duet: 14 big tasks

Written 22 December 2026. Each task is meant to use **at least $30** of Duet credit. The amounts are estimates, not measurements: run task 1, look at Settings > Usage, then adjust.

## How to use it

1. In a new Duet task, paste the **Shared brief**, then **one** task under it.
2. Duet works from the public site. To let it reuse our drawings and code, also give it the repository (private) or attach the files a task names.
3. One task at a time. Suggested order: 1, 2, 5, 9, 3, then the rest.

About the credit, as Anthropic's help pages describe it:
- It covers work Duet does **in its own task**. It does not cover Claude Code sessions that Duet starts, so the brief tells it not to start one.
- Up to $500 a week, for accounts that have the offer. What you don't use is lost at your weekly reset. It ends 8 January 2027.
- Some accounts can use only $75 in 24 hours. That is about one or two of these tasks a day.
- Duet has no video model of its own. These videos are drawn with code, so no paid video tool is needed.

## Where we are (facts Duet may use)

**Live at www.kerogenix.site, free, no account, in English, French, Arabic, German and Spanish:**
- Landing page: scroll to drill your own well, with music and speed from x1 to x2.
- Seven specialty pages, tools (58), companies (40), countries, careers, roadmap, future, sustainability, CO2 and oil.
- Study tools: glossary (227 terms), flashcards, 10 calculators, career quiz (8 questions), PetroBowl (70 questions, alone or two teams), mock exam.
- A geology book of 23 chapters. English, French and Arabic only.

**Live, in English only:**
- Digital Field Lab: the real Volve field in 3D from Equinor's open data, with seven wells, eight years of production, guided tours and "You make the call".
- "From the drill to the car": a 3D journey that follows the oil, the gas or the water.
- Four printable lesson sheets with answer keys, for teachers.

**The work so far:** the first pull request was merged on 6 December 2026. By 22 December, 61 were merged. On 11 December the site changed its name from PetroPath to Kerogenix.

**Not finished, so never announce it:** the painted headers of the specialty pages, a "My progress" page, offline use, Milestone 3 of the Field Lab, lessons in French and Arabic. A petroleum engineer and native speakers still have to check part of the content.

---

## Shared brief (paste this first, every time)

> You are making promotion material for Kerogenix, https://www.kerogenix.site, a free website for petroleum engineering students. Work on your own until everything is finished. Do not ask me questions: choose, and write your choice in the notes. Do all the work inside this task. Do not start a Claude Code session. Do not post, send or publish anything. Give me the files.
>
> **Before you draw:** open the pages named in the task on a computer screen and on a phone screen, in day and night mode. Take screenshots and study them. Write down every fact you plan to use, with the address of the page it came from. If a number is not on the site, don't use it.
>
> **Look:** a mid-century geological survey poster. Flat painted shapes with a light grain, layers of rock, big calm skies, one strong idea per picture. Ink #111111. Orange #FF5600 only for oil, the drill bit and the web address. Blue #0007CB for water and small accents. Warm off-white, sand, clay and shale for the rest; deep blue and violet for night. Inter for text, IBM Plex Mono only for depth numbers, IBM Plex Sans Arabic for Arabic. Use the real Kerogenix logo from the site and don't redraw it.
>
> **Never:** people or faces, company logos, neon, glass effects, rainbow colours, gradient text, rows of cards, stock photos, screen recordings of the site used as the video itself, claims such as "the best" or "number one", invented users or quotes.
>
> **Technically correct:** the bit is at the bottom of the string, casing gets narrower with depth, oil sits above water, gas sits above oil, and oil lives in the pores of the rock, not in an underground lake.
>
> **Words:** short and plain. A headline and one line under it. End on www.kerogenix.site. The old name PetroPath and the address petropath.vercel.app must not appear. Write each language naturally instead of translating word for word. Arabic reads right to left, with joined letters and no letter spacing; the address and numbers stay left to right.
>
> **Videos:** draw them with code (HTML canvas or SVG, one function that draws the frame at time t), capture the frames in a browser and join them with ffmpeg. H.264, 60 frames a second, sound at about -14 LUFS. Write the music with code yourself so there are no rights problems. Also give me a silent version and a cover picture. Captions must be readable with the sound off. Keep text away from the top and bottom 250 px of vertical videos.
>
> **Posters:** build them from code so they can be changed. Export PNG at twice the size, and a PDF with 3 mm bleed when the task says print. Test every QR code by reading it back from the final picture.
>
> **Check your work, in three full rounds:** (1) make everything; (2) look at every poster, and at one video frame for every half second, and list everything weak, wrong, empty, cut off or hard to read; (3) fix it all and look again. Then do it once more. Check that each video's length, size and sound are right by reading the file.
>
> **Hand over:** a folder with the final files, the source, the ready-to-paste post text in each language, the list of facts with their page addresses, and half a page of notes: what you chose, what you could not check, and which words a native speaker should read.

---

## Videos

### 1. The Kerogenix film (about $50 to $80)

> Make the main film: 60 seconds, 1920x1080. One single camera move with no cuts, from the sky down through the rock to one grain of sand, then back up with the oil. On the way, each layer of rock shows one thing the site offers: the seven specialties, the study tools, the book, the Field Lab, the journey. Pages: the home page, /what-is.html, /tools.html, /field-lab/, /journey/.
> First draw a storyboard of 12 pictures and improve it twice before you animate.
> Deliver: the film in English, French and Arabic, then a new vertical version (1080x1920), re-composed instead of cropped, in the same three languages.

### 2. Drill it yourself: the vertical launch reel (about $35 to $60)

> Make three different 20-second vertical reels (1080x1920) about the landing page, where scrolling drills the well. A: a thumb-shaped scroll mark pushes the drill bit down, layer after layer. B: only the depth counter and the sound of the rock changing. C: the whole well is drawn as one long poster, and the camera falls along it. The first second of each must make someone stop.
> Page: the home page. Deliver each reel in English and Arabic, plus a short note on which one to post first and why.

### 3. Seven specialties, seven films (about $70 to $120)

> Make a series of seven 20-second vertical films, one for each specialty: geoscience, reservoir, drilling, completions, production, midstream, and health, safety and environment. They share an opening, an ending and one tune with a different instrument in front for each film. Each film answers one question: "What does this engineer decide?" Show the decision happening in the rock or the plant, not a list of duties.
> Pages: /specialties/ and its seven pages. Deliver the seven films in English and Arabic, seven covers that look like one set on a profile page, and one 60-second film that joins them.

### 4. From the drill to the car (about $50 to $80)

> Make a 60-second film that follows one parcel of oil from the rock to a car engine, as one unbroken line that never leaves the screen. Use the stops of the journey page in the same order. Then make two 30-second films: the gas to a kitchen flame, and the water back underground.
> Page: /journey/ (go through all three routes to the end). It is in English only, so write the videos in English. Deliver all three in 1920x1080 and 1080x1920.

### 5. A real oil field in your browser (about $45 to $75)

> Make a 45-second film about the Digital Field Lab: the Volve field in the North Sea, rebuilt from data that Equinor made public. Begin with a table of plain numbers that turn into wells, then the reservoir, then eight years of production passing in ten seconds. Every curve and well path must come from the numbers on the site; don't invent any shape. Show the source line "Data: Equinor, Volve" with the wording the site's own sources use.
> Page: /field-lab/ (follow each guided tour and "You make the call"). English, 1920x1080 and 1080x1920, plus a 15-second teaser that ends on the question "Where would you perforate?" without giving the answer.

### 6. One minute, one idea (about $80 to $140)

> Make ten 30-second vertical explainers, one idea each, taken from the glossary and the calculators: porosity, permeability, a kick, mud weight, casing, a blowout preventer, perforation, water cut, a decline curve, API gravity. Each one has a single moving picture that would explain the idea even without words. Use the glossary's own meaning.
> Pages: /glossary.html and /calculators.html. Deliver them in English and Arabic, with ten covers in one style and a plan for posting them over five weeks. If there is budget left, add French.

### 7. How it was built (about $40 to $70)

> Make a 60-second film, "Building Kerogenix", about how the site grew since 6 December 2026. Draw the project as a well: every step reached is a depth. Use only the facts under "Where we are", which I paste below this line. Show what is done, then what is still open, honestly. No code on the screen and no boasting.
> Deliver 1920x1080 and 1080x1920 in English and French, plus one long picture of the same well (1080x4000) for a blog or LinkedIn document.
>
> [paste "Where we are" here]

### 8. PetroBowl: beat the buzzer (about $35 to $60)

> Make five 25-second vertical quiz videos. Each asks one real toss-up question from the PetroBowl page, revealed word by word, with a five-second countdown drawn as a drill bit nearing the target, then the answer and one line of explanation. Pick five questions from five specialties. Copy questions and answers exactly.
> Page: /petrobowl.html. Deliver them in English, French and Arabic, using the site's own text in each language, plus a template file so a new question can be added by changing one text file.

## Posters

### 9. The survey series (about $45 to $80)

> Make a series of seven large posters, 50x70 cm for print and 4:5 for social media, one for each specialty. Hung side by side they must form one continuous landscape: the same ground line, the same layers of rock and one well system running through all seven. Each poster must also work alone.
> Pages: /specialties/ and its seven pages. Deliver them in English, French and Arabic. For Arabic, plan the order of the seven again so the row reads from right to left. Add one picture of the full row and a small QR code on each to its own page.

### 10. The whole well, one wall (about $40 to $70)

> Make one very tall wall chart, 60x180 cm, for a classroom: a complete well from the rig to the reservoir, to scale where the site gives depths, and marked "not to scale" where it does not. Label the parts with words from the glossary, each with a meaning of 12 words or fewer. It must be beautiful from 5 metres and useful from 50 cm.
> Pages: the home page, /glossary.html and /specialties/drilling.html. Deliver English, French and Arabic print PDFs, a version that prints on A4 sheets to tape together, and a phone wallpaper cut from it.

### 11. A set for student chapters (about $40 to $70)

> Make a kit that a student club can print and use: an A3 "Free for every petroleum student" poster, an A3 PetroBowl night poster with empty spaces for the date and room, an A3 mock exam week poster, an A5 flyer with two sides, a table sign with a QR code, and six stickers. Do not use any club's or society's name or logo.
> Pages: /petrobowl.html, /exam.html, /flashcards.html and /roadmap.html. Deliver all of it in English, French and Arabic as print PDFs, plus black-and-white versions that still look good from a cheap printer.

### 12. Exam season: 24 cards (about $45 to $75)

> Make 24 square posts (1080x1080), one a day, each with one formula or one term drawn as a small painted scene. Use the 10 calculators and 14 glossary terms that students mix up most, such as porosity and permeability. For each formula show the units and one worked example, and check the answer with the calculator on the site.
> Pages: /calculators.html, /glossary.html and /exam.html. Deliver them in English and Arabic, plus one printable A2 sheet with all 24 and a posting calendar.

### 13. For teachers and universities (about $35 to $60)

> Make a pack that a professor can read in three minutes: a two-page leaflet, a 10-slide presentation and an A2 poster about the lesson sheets and the Digital Field Lab. Say plainly what a class can do with them in one hour, where the data come from, and what has not yet been checked by an outside engineer.
> Pages: /lessons/ (read all four sheets, but don't show anything from the answer keys), /field-lab/ and /sources.html. Deliver it in English and French, and say on the French one that the lessons themselves are in English.

### 14. Social media kit for the new name (about $40 to $65)

> Our old posters still say PetroPath. Make their replacement: profile picture and cover images for Facebook, Instagram, LinkedIn, YouTube and X, checked against the sizes those sites use today; six post templates; three story templates; an animated logo of 3 seconds with sound; and 12 finished posts, one for each big part of the site.
> Pages: the whole menu of the site. Deliver English, French and Arabic, one page of rules with right and wrong examples, and template files where changing a text file changes the picture.

---

## When something comes back

Look at the three weakest pictures first and tell Duet exactly what is wrong with them; that improves the set more than praise for the best ones. Listen to the music yourself. Ask a native speaker to read the Arabic, French, German or Spanish before you post it, and a petroleum engineer to look at tasks 3, 6, 10 and 12.
