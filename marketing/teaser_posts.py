"""Facebook posts for the eleven teasers, written for an international audience.

16:00 UTC: 21:30 in India, 19:00 or 20:00 in the Gulf, 17:00 in Lagos and Paris, 10:00 in Houston, 13:00 in Rio.
Each entry: film, date, title, text, page, extra hashtags.
"""
import calendar, datetime as D
U = "https://www.kerogenix.site/"
P = [
 ("10-again", "2026-12-25", "Fail here first",
  "Fail here first, and pass the real one.\n\nI built a free mock exam for petroleum engineering students. Choose your topics and a length, hand in your paper, and it shows you which chapters to read again.\n\nWhich topic gives you the most trouble?", "exam", "#ExamPrep"),
 ("4-one-drop", "2026-12-27", "The oil journey, in 3D",
  "How does oil get from a rock to a car engine?\n\nFollow one parcel of oil the whole way in 3D. Turn it, pause it, or ride along inside the pipe. It's free and runs in your browser.\n\nWhich stop did you know the least about?", "journey/", "#Energy"),
 ("6-never-dinosaurs", "2026-12-29", "Oil was never dinosaurs",
  "Oil was never dinosaurs.\n\nMost of it comes from tiny sea life, buried and heated for millions of years. Before it becomes oil it is called kerogen, and that's where the name Kerogenix comes from.\n\nWere you taught the dinosaur story too?", "", "#Geology"),
 ("1-three-kilometres", "2026-12-31", "A whole oil field in one browser tab",
  "A real North Sea oil field, in one browser tab.\n\nVolve produced from 2008 to 2016. I rebuilt it in 3D from its published data, from the sea surface to the reservoir about 3 km below. Free, with nothing to install.\n\nContains data from the Volve dataset, made available by Equinor and the former Volve licence partners. Kerogenix is not connected with them.", "field-lab/", "#ReservoirEngineering"),
 ("8-the-kick", "2027-01-02", "Can you kill the kick?",
  "Night shift. Gas enters the well and starts to climb. What does the crew do first?\n\nWrite your answer below, then check it in the free 3D oil journey.", "journey/", "#WellControl #Drilling"),
 ("7-departures", "2027-01-04", "Where will you work?",
  "Which country would you like to work in as a petroleum engineer?\n\nThe countries that produce the most oil and the ones that hold the most reserves are two different lists. See both on Kerogenix.\n\nTell me where you are and where you'd like to go.", "countries", "#EngineeringCareers"),
 ("3-play", "2027-01-06", "Free. No account.",
  "Study petroleum engineering by playing.\n\nA glossary, calculators, a team quiz and a mock exam. All free, no account, in any country.\n\nWhere are you studying?", "", "#StudyTips"),
 ("2-it-is-all-text", "2027-01-08", "It is all text",
  "This whole film is made of text, and so is the website.\n\nI made a page that explains the code behind Kerogenix in plain words, even if you have never written a line.\n\nDo you code, or do you want to start?", "code", "#WebDevelopment"),
 ("11-how-deep-it-goes", "2027-01-10", "How deep does it go?",
  "The rock is not what you see. Behind every well there are numbers.\n\nIn the free Digital Field Lab you can select a real North Sea well and see where its numbers come from.\n\nContains data from the Volve dataset, made available by Equinor and the former Volve licence partners. Kerogenix is not connected with them.", "field-lab/", "#DataScience"),
 ("5-crash-test", "2027-01-12", "Crash test",
  "I hit my own website with a steel ball.\n\nOnly in the film. The real crash test is 548 automatic checks, and the page below explains how the site is built.\n\nWhat should I try to break next?", "code", "#WebDevelopment"),
 ("9-open", "2027-01-14", "Petroleum, opened up",
  "A rock, a rig, a drill bit and a barrel, opened up.\n\nKerogenix is my free guide to petroleum engineering for students anywhere in the world: lessons, 3D models, calculators and a mock exam.\n\nWhat should I open up next?", "", "#STEM"),
]
def when(i): return calendar.timegm(D.datetime.fromisoformat(P[i][1] + "T16:00:00").timetuple())
def text(i):
    _, _, _, body, page, tags = P[i]
    ar = "" if page in ("field-lab/", "code") else f"\nArabic: {U}ar/{page}"  # those two pages are English only
    return f"{body}\n\n👉 {U}{page}{ar}\n\n⚠️ Flashing lights\n#PetroleumEngineering #OilAndGas #EngineeringStudents {tags}"
if __name__ == "__main__":
    for i, p in enumerate(P): print(f"## {p[1]} 16:00 UTC, film {p[0]}\n\n{text(i)}\n")
