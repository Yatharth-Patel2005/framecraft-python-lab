# Framecraft Python Lab

[Practice in Framecraft](https://framecraft-python-lab.vercel.app/) · Open the exercise library and try model evaluation. Compare the largest individual error with the average error to see what a summary can hide.

Practice data science with 19 short Python exercises. Start by inspecting a student dataset with pandas, then clean the data, train a regression model, and compare its predictions with a baseline. Later exercises cover alert precision, accuracy across shifts, and how far a reader must look for a useful library search result.

[![Framecraft Python practice](https://github.com/user-attachments/assets/8796afe0-bd44-41a9-b0be-be6f8c9c02a2)](https://framecraft-python-lab.vercel.app/)

[Open the live practice site](https://framecraft-python-lab.vercel.app)

## Learning path

| Track | Exercises | What you practice |
| --- | --- | --- |
| Pandas fundamentals | 1–4 | Preview rows, select a column, filter students, and group scores by branch. |
| Data preprocessing | 5–7 | Count missing values, fill missing scores, and encode categories. |
| Model training | 8–10 | Split training and test data, fit linear regression, and predict unseen scores. |
| Model evaluation | 11–19 | Compare model and baseline errors, inspect the largest miss and signed bias, count predictions within tolerance, measure alert precision, pool accuracy across shifts, evaluate search results with reciprocal rank, and score rain probabilities with the binary Brier score. |

Each challenge includes starter data, two hints, an editor, and a step-by-step solution you can reveal after writing an attempt. Run your code to check the answer. The dashboard tracks completed exercises, difficulty, streaks, and topics to revisit. Drafts and progress stay in the current browser for that site address.

## Prerequisites

| Goal | What you need |
| --- | --- |
| Practice on the live site | A modern browser with JavaScript, WebAssembly, and Web Workers enabled. Internet access loads the Python runtime and exercise packages from jsDelivr. |
| Serve the site locally using the commands below | Python 3 and a copy of this repository. Git is optional if you download the ZIP from GitHub. |
| Run downloaded Python exercises outside the browser | Python 3.12 is a suitable choice, plus pip and the packages listed in requirements.txt. |

The web app uses plain HTML, CSS, and JavaScript. Python runs in a background browser worker through Pyodide 0.27.7. The app does not require Node.js, API keys, or a database.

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
.gitignore                Local files excluded from Git
README.md                 Project overview and setup
requirements.txt          Python packages for downloaded exercises
vercel.json               Static publishing configuration
```

## Hosting

Serve the contents of public/ at the root of a static host. For Vercel, use the repository root as the project root. The configuration selects public/ as the output directory. No build command is required.
