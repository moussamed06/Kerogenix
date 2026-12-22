# M2f: "You make the call"

22 December 2026. The first of the owner's chosen ideas after Milestone 2.

## 1. What was built

An exercise under the 3D view, opened by a button beside the tours. It is February 2008 and well F-12 is lined with steel. The visitor reads four real log tracks through the Hugin layer (3,126.0 to 3,280.34 m along the well), ticks up to 18 blocks of 5 m, and presses "Shoot, and show me". Then the page shows:

1. Equinor's five intervals of 11 February 2008 beside the visitor's blocks, with the metres in common.
2. A table of log averages for the visitor, Equinor and the whole layer.
3. What stands out: on the logs, the rock Equinor opened averages 18 mD and the rock it left closed 281 mD.
4. What the well did, with the plug of 2010, and the plug and new interval of 2014.
5. Three questions to argue about, and a link that opens the same choice again (`?call=2&picks=1,12-18`; `call=1` opens it with the answer hidden).

No new file was downloaded and no data file changed. Averages have their own entry in the registry (`interval_averages`, class Interpreted).

## 2. What the page does not claim

- **No forecast for the visitor's choice.** That needs a simulation of the whole reservoir. The page says so.
- **No reason for the closed sand.** The records we have give none. The page says so and asks the question.
- **No single cause for the better figures after November 2014.** The plug, the new holes and the choke (99% to 30% open) changed together, and the well stood still in December. The page says so.
- **The table is not a share of the oil.** It compares the rock beside the holes, along a slanted well. The page says so.
- The limit of 18 blocks (90 m; Equinor shot 87.6 m) is a rule of the exercise and is named as one.
- The five intervals of 2008 come from the perforation file. The daily report gives them only as one span. The page says so, after the answer is shown.

## 3. Corrected on the way

- The first draft compared oil per month. In August 2010 the well was open for only 427 hours, so the plug of September 2010 seemed to raise the oil by 70%. Per day on stream it did not change: 1,691 and 1,661 Sm³. The page now uses oil per day on stream.
- The draft gave September 2016 as the end; the last oil is in August 2016.
- On a phone the comparison table was cut off and the chart text too small.

## 4. Independent review

A second reader recomputed every figure in separate code, for two different choices, and found all of them right. It also found that the main observation is robust: the medians are 2.2 mD (opened) and 114 mD (closed), and moving the intervals 12 m up or down does not change it. It raised 17 points to fix and 7 options. All were applied, except a link from the logs tour to the exercise (added later, in the closing work of Milestone 2). The main ones:

- the choke, left out of the 2014 story;
- the marks Measured and Interpreted, now on every track before and after the answer;
- a link without any choice showed the answer; now it does not;
- the hint on resistivity was wrong for shale;
- the timeline stopped at the best month; now it ends with 88% water in August 2016;
- a note under the drawing gave part of the answer away;
- instructions now come before the logs on a phone.

Known order effect: the last step of the logs tour also shows where the holes went, so teachers should start with the exercise.

## 5. Checks

| Check | Result |
|---|---|
| Type check, build | pass |
| Page tests | 274 of 274; 14 are new, and compare the figures and comparisons of the page with the data files |
| Accessibility | 55 states, four of them new, no violations in the lab; exit 0 |
| Keyboard | the whole exercise, with the limit, the hidden answer, the way back and closing |
| Looks | light and dark, desktop, tablet and phone |

The sentences themselves are checked by reading, not by a test. A petroleum engineer has not read the page yet.
