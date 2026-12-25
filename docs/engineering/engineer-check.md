# Check by a petroleum engineer: Flow and Decide

**Status: open.** The owner decided on 23 December 2026 that the page goes live only after a petroleum engineer has checked **Flow** and **Decide**. So far only software and an AI reviewer have checked them. The page was published on 25 December 2026, before this check. Flow and Decide carry a notice that says so; it is removed when this check is done (`engineering-source/src/ui/App.tsx`, `.unchecked` in `styles.css`, and one text in each language file).

- **Who:** someone who has worked with reservoir simulation or field economics. One person can do both parts.
- **Where:** `engineering/index.html` in a preview of the site (the owner sends the address), tabs Flow and Decide. No account, nothing to install.
- **How long:** plan about two hours.
- **What to judge:** would you let a student learn from this? The numbers do not have to suit a real field, but they must be possible, and the words must be right.

The numbers below come from the page as it opens, before anything is changed. If yours differ, write that down.

## Flow

| # | Question | What the page shows |
|---|---|---|
| 1 | Do the example values fit together (35 °API, 300 bar, 100 °C, 100 m³/m³ dissolved gas, 300 mD, 22% porosity)? | Bubble point 171.9 bar, volume factor 1.30, viscosity 0.613 mPa·s |
| 2 | Is the flood believable: one injector, four producers, 800 × 800 × 15 m, 15 years? | Recovery 63.3%, water after 5.25 years, water cut 97.8% at the end |
| 3 | More water is injected than fluid is taken out, so the pressure rises. Is that acceptable as an example, or does it teach something wrong? | Average pressure from 300 to 406 bar |
| 4 | “Water front”: is the straight flood right, and is it clear that it is the best case? | Front at Sw 0.624, water after 0.479 pore volumes, mobility ratio 0.681 |
| 5 | “One well”: are the inflow curve and the tubing curve right, and is the warning about gas in the tubing strong enough? | 38.9 m³/d per bar, 2,090 m³/d at 246 bar |
| 6 | “Fluid and tank”: is the recovery without injected water right down to the bubble point? | 2.84% of the oil |
| 7 | Set the lowest producer pressure to 100 bar and inject nothing. Does the page say clearly enough when its answer is no longer valid? | A warning with the year |
| 8 | Open “How this model was checked” and the method cards. Are the equations, sources and limits right? Is an important limit missing? | |

## Decide

Press “Run four ready plans”.

| # | Question | What the page shows |
|---|---|---|
| 9 | Are the invented prices and costs a sensible order of size, and is it clear that they are invented? | 70 USD per barrel, 12 million USD per well, 40 million USD plant |
| 10 | Are the four plans a fair comparison? | Net present value −53.1, 39.4, 43.2 and 10.9 million USD |
| 11 | Is the simple tax (10% royalty, 30% on profit, eight-year write-off, no relief for closing costs) good enough for learning? | |
| 12 | Discounting: spending at the start of a year, income in the middle. Right for a student course? | Discount rate 10% |
| 13 | “What matters most”: is the bar chart read correctly by someone who sees it for the first time? | |
| 14 | CO₂: are the two factors and the words around them fair? | 6.7 kg per barrel for producing, 0.43 t per barrel for burning |

## Both

15. Is a technical word wrong or unusual? In the translated pages too, if you read French, German, Spanish or Arabic.
16. Could a student take a result for more than it is?

## Result

| | |
|---|---|
| Name and field of work | |
| Date | |
| Must be changed before students use it | |
| Should be changed later | |
| Cleared for students: Flow yes / no, Decide yes / no | |
