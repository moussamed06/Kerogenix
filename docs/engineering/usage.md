# Engineering workspace: how to use it

The page is `engineering/index.html`; the language button leads to the French, German, Spanish and Arabic versions. Numbers keep the decimal point in every language. It works in the browser, without an account. Files you open are not uploaded.

## A first study in five steps

1. **Data.** Choose “F-12” and press “Load the example”, or open your own LAS, CSV or Eclipse/OPM summary files. Read the checks. They report problems and change nothing.
2. **Rock.** Set the gamma-ray lines, the porosity and water methods, and the cutoffs. Read net pay, porosity, water saturation and permeability. Compare your curves with Equinor's.
3. **Flow.** Press “Use these values in Flow” on the Rock page. Choose a well pattern or place your own wells, then press “Run the model”. Move the time slider to see the water advance. The other three buttons show simpler models: a straight flood, one well, and the tank.
4. **Decide.** Keep your plan, press “Run four ready plans”, and type your own prices and costs. The table compares the plans. The bar chart shows which input matters most.
5. **Report.** Print the study or save it as PDF. “Save study” writes your inputs to a file. It holds no log data and no results: load the well again, open the study, and run the model again.

## Files it reads

| Kind | Notes |
|---|---|
| LAS 1.2 and 2.0 | Wrapped and unwrapped. Depth in metres, feet or tenths of an inch. LAS 3.0 and files indexed by time are refused. |
| CSV | One header row; a second row may hold units. Comma, semicolon or tab. Dates, days, hours, or depth. |
| Eclipse or OPM summary | `.SMSPEC` and `.UNSMRY` of the same case, chosen together. |

A LAS or CSV file may be up to 80 MB, with up to 400 columns; a summary pair up to 300 MB together. Summary files must be binary, with all steps in one `.UNSMRY` file.

## For developers

```
cd engineering-source
npm ci
npm test                 # calculations
npm run build            # writes ../engineering and ../fr, ../de, ../es and ../ar/engineering
node scripts/i18n.mjs fr # what the French dictionary misses or no longer needs; also de, es, ar
npm i --no-save axe-core@4.14.1
npm i -g playwright@1.63.0 && npx playwright install chromium   # once per machine
npm run browser          # the built page, in Chromium; BROWSER=firefox for others
```

`reference/*.py` make the reference values with lasio, scipy, CoolProp, numpy-financial and OPM Flow. They are needed only to make the values again. OPM Flow is a GPL program: it is run as a tool, and none of its code is in this repository.

Every text on the page is written in English in the code, as ``tx`Oil price ${x}` ``. Its translations are in `src/i18n/fr.json`, `de.json`, `es.json` and `ar.json`, under the English text with `{0}` for each value. A new or changed text needs a line in all four files; a test fails until it has one. To correct a translation, change the line and build again.

A new method goes into `src/petro`, `src/res` or `src/econ` as a pure function, with a `register` call that names its equation, source and limits, and a test against an outside answer.
