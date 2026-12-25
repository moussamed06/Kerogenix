"""Facebook posts for the sixteen teasers, written for an international audience.

One a day at 17:00 UTC: 12:00 in New York, 9:00 in Los Angeles, 14:00 in Rio, 18:00 in Lagos and Paris, 20:00 or 21:00 in the Gulf, 22:30 in India.
The first one went out on 25 December at 16:00 UTC.
Each entry: film, date, title, text, page, extra hashtags.
"""
import calendar, datetime as D
U = "https://www.kerogenix.site/"
P = [
 ("10-again", "2026-12-25", "Fail here first",
  "Fail here first, and pass the real one.\n\nI built a free mock exam for petroleum engineering students. Choose your topics and a length, hand in your paper, and it shows you which chapters to read again.\n\nWhich topic gives you the most trouble?", "exam", "#ExamPrep"),
 ("4-one-drop", "2026-12-26", "The oil journey, in 3D",
  "How does oil get from a rock to a car engine?\n\nFollow one parcel of oil the whole way in 3D. Turn it, pause it, or ride along inside the pipe. It's free and runs in your browser.\n\nWhich stop did you know the least about?", "journey/", "#Energy"),
 ("6-never-dinosaurs", "2026-12-27", "Oil was never dinosaurs",
  "Oil was never dinosaurs.\n\nMost of it comes from tiny sea life, buried and heated for millions of years. Before it becomes oil it is called kerogen, and that's where the name Kerogenix comes from.\n\nWere you taught the dinosaur story too?", "", "#Geology"),
 ("1-three-kilometres", "2026-12-28", "A whole oil field in one browser tab",
  "A real North Sea oil field, in one browser tab.\n\nVolve produced from 2008 to 2016. I rebuilt it in 3D from its published data, from the sea surface to the reservoir about 3 km below. Free, with nothing to install.\n\nContains data from the Volve dataset, made available by Equinor and the former Volve licence partners. Kerogenix is not connected with them.", "field-lab/", "#ReservoirEngineering"),
 ("8-the-kick", "2026-12-29", "Can you kill the kick?",
  "Night shift. Gas enters the well and starts to climb. What does the crew do first?\n\nWrite your answer below, then check it in the free 3D oil journey.", "journey/", "#WellControl #Drilling"),
 ("7-departures", "2026-12-30", "Where will you work?",
  "Which country would you like to work in as a petroleum engineer?\n\nThe countries that produce the most oil and the ones that hold the most reserves are two different lists. See both on Kerogenix.\n\nTell me where you are and where you'd like to go.", "countries", "#EngineeringCareers"),
 ("3-play", "2026-12-31", "Free. No account.",
  "Study petroleum engineering by playing.\n\nA glossary, calculators, a team quiz and a mock exam. All free, no account, in any country.\n\nWhere are you studying?", "", "#StudyTips"),
 ("2-it-is-all-text", "2027-01-01", "It is all text",
  "This whole film is made of text, and so is the website.\n\nI made a page that explains the code behind Kerogenix in plain words, even if you have never written a line.\n\nDo you code, or do you want to start?", "code", "#WebDevelopment"),
 ("11-how-deep-it-goes", "2027-01-02", "How deep does it go?",
  "The rock is not what you see. Behind every well there are numbers.\n\nIn the free Digital Field Lab you can select a real North Sea well and see where its numbers come from.\n\nContains data from the Volve dataset, made available by Equinor and the former Volve licence partners. Kerogenix is not connected with them.", "field-lab/", "#DataScience"),
 ("5-crash-test", "2027-01-03", "Crash test",
  "I hit my own website with a steel ball.\n\nOnly in the film. The real crash test is 548 automatic checks, and the page below explains how the site is built.\n\nWhat should I try to break next?", "code", "#WebDevelopment"),
 ("9-open", "2027-01-04", "Petroleum, opened up",
  "A rock, a rig, a drill bit and a barrel, opened up.\n\nKerogenix is my free guide to petroleum engineering for students anywhere in the world: lessons, 3D models, calculators and a mock exam.\n\nWhat should I open up next?", "", "#STEM"),
 ("12-oil-on-canvas", "2027-01-05", "Oil on canvas",
  "It starts as mud. It ends as oil.\n\nThe whole story, painted in oil and set to Beethoven. The book behind it has 21 chapters and 509 pages on petroleum geology, and it is free to read.\n\nWhich painting would you hang on your wall?", "book", "#Geology #Beethoven"),
 ("13-walk", "2027-01-06", "Walk with me",
  "Cairo at sunset, Paris at midnight, one walk.\n\nKerogenix is free, in Arabic and in English.\n\nWhich language do you study in?", "", "#Cairo #Paris"),
 ("14-one-well", "2027-01-07", "Seven specialties, one well",
  "Geologist, reservoir, driller, completions, production, facilities, HSE. Which one are you?\n\nEight questions, no wrong answers. It's a starting point, not a verdict.\n\nTell me your result below.", "quiz", "#EngineeringCareers #Comics"),
 ("15-neon", "2027-01-08", "58 tools on one street",
  "58 programs that petroleum engineers use, on one wet street.\n\nSee what each one does, who makes it and whether there is a free or student licence.\n\nWhich one did you learn first?", "tools", "#Software #Cyberpunk"),
 ("16-snap", "2027-01-09", "See the problem another way",
  "Stuck on a problem? Look at it another way.\n\nTen free calculators that show the formula, the units and a field tip with every answer.\n\nWhich formula gives you the most trouble?", "calculators", "#ExamPrep #Animation"),
]
def when(i): return calendar.timegm(D.datetime.fromisoformat(P[i][1] + ("T17:00:00" if i else "T16:00:00")).timetuple())
def text(i):
    _, _, _, body, page, tags = P[i]
    ar = "" if page in ("field-lab/", "code") else f"\nArabic: {U}ar/{page}"  # those two pages are English only
    return f"{body}\n\n👉 {U}{page}{ar}\n\n⚠️ Flashing lights\n#PetroleumEngineering #OilAndGas #EngineeringStudents {tags}"
if __name__ == "__main__":
    for i, p in enumerate(P): print(f"## {p[1]} {17 if i else 16}:00 UTC, film {p[0]}\n\n{text(i)}\n")
