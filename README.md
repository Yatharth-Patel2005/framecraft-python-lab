# Framecraft Python Lab

[Practice in Framecraft](https://framecraft-python-lab.vercel.app/) · Open the exercise library and try model evaluation. Compare the largest individual error with the average error to see what a summary can hide.

Practice data science with 62 short Python exercises. Start by inspecting a student dataset with pandas, then clean the data, train a regression model, and compare its predictions with a baseline. Later exercises cover alert precision, accuracy across shifts, and how far a reader must look for a useful library search result.

[![Framecraft Python practice](https://github.com/user-attachments/assets/8796afe0-bd44-41a9-b0be-be6f8c9c02a2)](https://framecraft-python-lab.vercel.app/)

[Open the live practice site](https://framecraft-python-lab.vercel.app)

## Learning path

| Track | Exercises | What you practice |
| --- | --- | --- |
| Pandas fundamentals | 1–4 | Preview rows, select a column, filter students, and group scores by branch. |
| Data preprocessing | 5–7 | Count missing values, fill missing scores, and encode categories. |
| Model training | 8–10 | Split training and test data, fit linear regression, and predict unseen scores. |
| Model evaluation basics | 11–19 | Compare model and baseline errors, inspect the largest miss and signed bias, count predictions within tolerance, measure alert precision, pool accuracy across shifts, evaluate search results with reciprocal rank, and score rain probabilities with the binary Brier score. |
| Data validation | 48–62 | Check whether evaluation data and results are trustworthy. |

Exercises 20–47 continue the model evaluation track. Choose a starting point below.

Each challenge includes starter data, two hints, an editor, and a step-by-step solution you can reveal after writing an attempt. Run your code to check the answer. The dashboard tracks completed exercises, difficulty, streaks, and topics to revisit. Drafts and progress stay in the current browser for that site address. If Framecraft cannot read or save progress, it shows a warning and keeps your new work in memory. Use **Download .py** before reloading or closing the tab.

In the exercise library, try searching for `rain Brier` to find **Score a rain forecast**. Each word can appear in the title, topic, concept, or task. Type `#19` to open the search results for exercise 19, or combine the number with a keyword such as `#19 rain`. The number matches the exercise shown in the editor and the downloaded filename.

Use the status filter to pick up where you left off. You can combine it with a topic and search terms. The result count shows how many exercises match all selected filters.

- **In progress** shows unfinished exercises where you have written a draft. Blank drafts are excluded.
- **Needs review** shows the exercises on your Weak topics list. A successful run clears the flag.
- **Unfinished** includes both drafts and exercises you have yet to start.

### Choose a model evaluation challenge

| Goal | Exercises | What to try |
| --- | --- | --- |
| Evaluate classifiers | 20–29 | [Start with recall](https://framecraft-python-lab.vercel.app/#exercise/19). Compare missed faults with false alarms, then choose a cutoff and check confidence. |
| Backtest forecasts | 30–39 | [Start with delivery errors](https://framecraft-python-lab.vercel.app/#exercise/29). Compare RMSE and median error on an outlier, measure interval coverage, then predict sales using only prior observations. |
| Evaluate search and recommendations | 40–47 | [Start with the first three results](https://framecraft-python-lab.vercel.app/#exercise/39). Move a relevant book down the list and see which metrics change. Finish by comparing two sets of recommendations. |

To check your understanding, change one input and predict the result before running the function. For example, a sensor that never raises an alert misses every actual fault. If there are no faults at all, recall is undefined and the exercise expects `None`.

### Validate data and experiments

| Exercise | What to check |
| --- | --- |
| [48. Detect overlapping train and test rows](https://framecraft-python-lab.vercel.app/#exercise/47) | Find duplicate record IDs across training and test splits. |
| [49. Detect group leakage](https://framecraft-python-lab.vercel.app/#exercise/48) | Check that records from the same patient stay in one split. |
| [50. Validate a chronological split](https://framecraft-python-lab.vercel.app/#exercise/49) | Ensure that training days precede evaluation days. |
| [51. Measure missing-data drift](https://framecraft-python-lab.vercel.app/#exercise/50) | Compare missing-value proportions across datasets. |
| [52. Audit unseen production categories](https://framecraft-python-lab.vercel.app/#exercise/51) | Measure categories absent from training. |
| [53. Find conflicting labels](https://framecraft-python-lab.vercel.app/#exercise/52) | Identify records with inconsistent target labels. |
| [54. Measure a label balance shift](https://framecraft-python-lab.vercel.app/#exercise/53) | Quantify change in the proportion of positive labels. |
| [55. Find incomplete validation predictions](https://framecraft-python-lab.vercel.app/#exercise/54) | Find missing, repeated, or unexpected validation predictions. |
| [56. Measure cross-validation score spread](https://framecraft-python-lab.vercel.app/#exercise/55) | Compare the spread of the observed fold scores. |
| [57. Compare models on matched folds](https://framecraft-python-lab.vercel.app/#exercise/56) | Count wins, ties, and losses on matched folds. |
| [58. Audit feature columns](https://framecraft-python-lab.vercel.app/#exercise/57) | Detect missing, unexpected, repeated, and reordered feature columns before prediction. |
| [59. Audit invalid prediction probabilities](https://framecraft-python-lab.vercel.app/#exercise/58) | Identify non-finite and out-of-range probabilities before scoring predictions. |
| [60. Find constant training features](https://framecraft-python-lab.vercel.app/#exercise/59) | Flag nonempty features with no observed variation before training. |
| [61. Validate multiclass probability rows](https://framecraft-python-lab.vercel.app/#exercise/60) | Check class counts, valid probabilities, and normalized row totals before scoring. |
| [62. Find duplicate record IDs](https://framecraft-python-lab.vercel.app/#exercise/61) | Detect repeated records before measuring validation performance. |

### Resume a filtered practice session

Choose **Unfinished**, select a topic, and open an exercise. When you return to **Exercise library**, your search, topic and status are still selected. The list updates as you practice, so an exercise you just completed disappears from **Unfinished**.

To see every exercise again, select **Clear filters**. You can also press **Esc** while the search box is focused. Reloading the page also clears the filters. Your saved progress stays separate.

## Prerequisites

| Goal | What you need |
| --- | --- |
| Practice on the live site | A modern browser with JavaScript, WebAssembly, and Web Workers enabled. Internet access loads the Python runtime and exercise packages from jsDelivr. |
| Serve the site locally using the commands below | Python 3 and a copy of this repository. Git is optional if you download the ZIP from GitHub. |
| Run downloaded Python exercises outside the browser | Python 3.12 is a suitable choice, plus pip and the packages listed in requirements.txt. |

The web app uses plain HTML, CSS, and JavaScript. Python runs in a background browser worker through Pyodide 0.27.7. The app does not require Node.js, API keys, or a database.

## Run or stop an exercise

Choose **Run & check** to start Python. The runner looks at imports in both the starter data and your answer to decide which packages to load. Try **Score a rain forecast** for an exercise that works with the standard library.

If your code gets stuck, select **Stop**. Your draft stays in the editor, and stopping does not count as a wrong answer. Fix the loop and select **Run & check** again. The next run starts a fresh Python session. Leaving the exercise or reaching the two-minute time limit also stops the worker.

For long runs, the results panel shows up to 12,000 characters of combined standard output and standard error (including Python warnings), followed by the verdict or error. If you see `[Output truncated]`, try printing just the first few rows or a summary.

## Run locally

From the repository root, start a static server.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

On Windows, you can use `py` in place of `python`. Open [the local dashboard](http://127.0.0.1:8000) and select **Start exercise**. Keep the terminal open while practicing. Press Ctrl+C to stop the server.

## Run a downloaded exercise

Use **Download .py** in an exercise to save its starter data, your code, and an answer check. To install dependencies in an isolated environment on Windows, run these commands from the repository root.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
```

Save the downloaded script in the repository root, edit your answer, and run it with the same interpreter. For the first exercise, use `.\.venv\Scripts\python exercise-1.py`. On macOS or Linux, create the environment with `python3 -m venv .venv` and use `.venv/bin/python` for installation and execution. Local script runs are independent of the browser progress tracker.

### Understand the downloaded result

- **Add your answer before running this exercise.** Find `# Write your answer here` and replace that comment and the following `raise SystemExit(...)` line with your Python code.
- **Try again** means the code ran but the answer failed the exercise check. The script exits with a nonzero status so a batch run can detect the failure.
- **Correct!** means the answer passed. The check also runs with `python -O`.

## Run the checks

From the repository root, run the search, saved-progress and exercise runner tests with Node.js 20 or newer. These tests use built-in Node modules and run offline.

```sh
node --test tests/app.test.cjs tests/runner.test.cjs
```

To check every Python solution, install the packages in `requirements.txt` and run the following command with Node.js and Python on your path.

```sh
python tests/check_lessons.py
```

The checker loads the same lesson data as the site. It runs each reference solution with its starter data in a fresh Python namespace, checks the result and flags duplicate titles or missing fields. It executes repository code, so run it only on trusted changes.

## Repository layout

```text
public/
  index.html              Page entry point
  styles/
    style.css             Dashboard, editor, and responsive layouts
  scripts/
    app.js                Navigation, editor, hints, and saved progress
  exercises/
    lessons.js            Datasets, challenges, hints, solutions, and checks
  workers/
    worker.js             Loads Python packages and evaluates submitted code
tests/
  app.test.cjs            Search filters and browser storage behavior
  runner.test.cjs         Run cancellation, retry behavior and output limits
  check_lessons.py        Reference solutions and exercise metadata
.gitignore                Local files excluded from Git
README.md                 Project overview and setup
requirements.txt          Python packages for downloaded exercises
vercel.json               Static publishing configuration
```

## Hosting

Serve the contents of public/ at the root of a static host. For Vercel, use the repository root as the project root. The configuration selects public/ as the output directory. No build command is required.
