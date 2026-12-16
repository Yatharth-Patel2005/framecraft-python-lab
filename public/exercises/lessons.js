const tracks=['Pandas fundamentals','Data preprocessing','Model training','Model evaluation'];
const data="import pandas as pd\n\ndf = pd.DataFrame({\n    'student': ['Asha', 'Dev', 'Ira', 'Jay', 'Mira', 'Ravi'],\n    'hours': [2, 4, 3, 6, 5, 7],\n    'score': [48, 65, None, 82, 76, 91],\n    'branch': ['IT', 'CS', 'IT', 'CS', 'IT', 'CS']\n})";
const model="from sklearn.linear_model import LinearRegression\nfrom sklearn.model_selection import train_test_split\n\nX = [[1], [2], [3], [4], [5], [6], [7], [8]]\ny = [42, 50, 55, 63, 70, 74, 82, 90]\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.25, random_state=42\n)";
const lessons=[
['Explore your first DataFrame','A DataFrame is a table with named columns. Each row here represents one student. You can preview a few rows before exploring the whole dataset.','Store the first three rows of df in a variable called result.','The head method starts at the top of the table.','Pass the number of rows you need inside the parentheses.','result = df.head(3)','Start with df, the student table.|Call head(3) to keep its first three rows.|Save that smaller table in result.','result.equals(df.iloc[:3])'],
['Select a column','A single column in pandas is called a Series. Use its name to select it.','Save the score column as a Series named result.','Look at the column names in the starter data.','Put the column name inside quotes and square brackets.',"result = df['score']",'Find the score column.|Select it with square brackets.|Store the Series in result.',"result.equals(df.score)"],
['Filter student records','A condition gives one True or False value per row. Use those values to keep matching records.','Keep students who studied at least five hours. Store the matching rows in result.','At least includes five.','Use a condition inside df[...].',"result = df[df['hours'] >= 5]",'Compare hours with five.|Use the comparison to filter df.|Keep all columns in the result.',"result.equals(df.loc[df.hours.ge(5)])"],
['Summarize by group','Grouping puts rows with a shared value together. An average summarizes each group.','Save the mean score for each branch in result as a Series indexed by branch.','Group the table by branch first.','Select score from the groups and call mean().',"result = df.groupby('branch')['score'].mean()",'Group students by branch.|Select their scores.|Compute one mean per branch.',"result.sort_index().equals(df.groupby('branch').score.mean())"],
['Find missing values','An empty cell can affect later calculations. Pandas can flag every missing value.','Count the missing cells in each column. Save the counts in result.','Use isna() to flag empty cells.','Summing True values counts them.','result = df.isna().sum()','Flag missing cells with isna().|Sum down each column.|Inspect the count for score.','result.equals(df.isna().sum())'],
['Fill missing scores','The median is the middle value after sorting. It can serve as a simple replacement for an unknown score.','Save a score Series in result with missing values filled using the median score.','Select the score Series.','Pass its median to fillna().',"scores = df['score']\nresult = scores.fillna(scores.median())",'Select the scores.|Calculate the median of the observed scores.|Fill empty entries with that value.',"result.equals(df.score.fillna(df.score.median()))"],
['Encode categories','A model needs numerical inputs. One-hot encoding creates a separate indicator column for each category.','Convert the branch column into integer indicator columns named CS and IT. Save the two-column table in result.','Pandas provides get_dummies().','Use dtype=int to request zeroes and ones.',"result = pd.get_dummies(df['branch'], dtype=int)",'Select branch.|Build an indicator for each distinct branch.|Set integer output so each entry is 0 or 1.',"result.sort_index(axis=1).equals(pd.get_dummies(df.branch,dtype=int))"],
['Split a dataset','A fixed test set lets you evaluate a model on examples it did not learn from.','Split X and y with a 25% test set and random_state=42. Assign X_train, X_test, y_train, y_test.','Use train_test_split from sklearn.model_selection.','The function returns four values in the order named above.','X_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.25, random_state=42\n)','Pass both inputs and targets.|Reserve two of the eight examples.|Fix the seed to repeat the same split.',"(X_train,X_test,y_train,y_test)==tuple(train_test_split(X,y,test_size=.25,random_state=42))"],
['Fit a regression model','Linear regression learns a line connecting an input to a numeric outcome. Here it relates hours studied to scores.','Create a LinearRegression named reg and fit it using only the training data.','Create the estimator with LinearRegression().','Pass X_train and y_train to fit().','reg = LinearRegression()\nreg.fit(X_train, y_train)','Create the model.|Give it the training hours and scores.|The fitted model now stores the slope and intercept.',"isinstance(reg,LinearRegression) and abs(reg.coef_[0]-LinearRegression().fit(X_train,y_train).coef_[0])<1e-8 and abs(reg.intercept_-LinearRegression().fit(X_train,y_train).intercept_)<1e-8"],
['Predict unseen scores','A fitted model uses the relationship it learned to predict scores for new inputs.','Use reg to predict scores for X_test. Store the predictions in result.','The model has already been fitted for you.','Call its predict method with the test inputs.','result = reg.predict(X_test)','Use the fitted reg object.|Pass the held-out hours into predict.|Save one predicted score per test row.',"np.allclose(result,reg.predict(X_test)) and len(result)==len(X_test)"],
['Measure prediction error','Mean absolute error is the average distance between a prediction and its actual value. It uses the same units as the target.','Calculate the mean absolute error between y_test and predictions. Save it in result.','Import mean_absolute_error from sklearn.metrics.','Pass the actual scores first.','from sklearn.metrics import mean_absolute_error\nresult = mean_absolute_error(y_test, predictions)','Compare each prediction with its actual score.|Take the absolute difference.|Average these distances using mean_absolute_error.',"abs(result-np.mean(np.abs(np.array(y_test)-predictions)))<1e-8"],
['Compare with a baseline','A baseline gives you a simple score to beat. One baseline predicts the training mean for every test example.','Store the baseline MAE in baseline_mae and the model MAE in model_mae. Set result to True if the model has a lower MAE.','Build baseline predictions from the training mean.','Compare both errors on the same test rows.','from sklearn.metrics import mean_absolute_error\nbaseline = [np.mean(y_train)] * len(y_test)\nbaseline_mae = mean_absolute_error(y_test, baseline)\nmodel_mae = mean_absolute_error(y_test, predictions)\nresult = model_mae < baseline_mae','Average the training scores.|Predict that value for every test row.|Compute both errors and compare them.',"abs(baseline_mae-np.mean(np.abs(np.array(y_test)-np.mean(y_train))))<1e-8 and abs(model_mae-np.mean(np.abs(np.array(y_test)-predictions)))<1e-8 and bool(result)==(model_mae<baseline_mae)"],
["Find the largest miss", "The largest absolute error shows the worst miss in a test set.", "Store the largest absolute prediction error in result.", "Subtract predictions from the observed test scores.", "Use np.abs before taking the maximum.", "result = np.max(np.abs(np.array(y_test) - predictions))", "Align actual and predicted scores.|Measure each absolute difference.|Take the largest difference.", "np.isscalar(result) and np.isclose(result, np.max(np.abs(np.array(y_test)-predictions)))"],
["Measure prediction bias", "Signed error reveals whether a model tends to overshoot or undershoot.", "Compute mean predicted minus actual score and store it in result.", "Keep the sign of each error.", "Use np.mean on the differences.", "result = np.mean(predictions - np.array(y_test))", "Subtract each actual score.|Keep the positive and negative errors.|Average the signed differences.", "np.isscalar(result) and np.isclose(result,np.mean(predictions-np.array(y_test)))"],
[
  "Score predictions within a tolerance",
  "A tutor wants to know how often a predicted score lands within five points of the recorded score. A miss of exactly five points still counts.",
  "Using actual and predicted, store the fraction of predictions within five points (inclusive) in result. Return a number between 0 and 1.",
  "Subtract the paired arrays and take np.abs so misses in either direction count the same way.",
  "Compare each distance with 5 using <=. The mean of a boolean array is the fraction of True values.",
  "distance = np.abs(predicted - actual)\nresult = (distance <= 5).mean()",
  "Find each prediction’s distance from the recorded score.|Mark distances of five or less as hits.|Average the hit indicators to get the fraction.",
  "np.isscalar(result) and np.isclose(result, np.count_nonzero(np.abs(predicted - actual) <= 5) / actual.size)",
  "import numpy as np\n\nactual = np.array([60, 72, 81, 77, 90, 68])\npredicted = np.array([55, 74, 87, 82, 82, 68])"
],
[
  "Measure maintenance alert precision",
  "A technician inspects machines after a sensor raises an alert. Precision answers a question about that workload. Of the alerts that fired, how many led to a confirmed fault?",
  "Write alert_precision(alerts, faults). The two NumPy arrays contain one row per inspection, with 1 for yes and 0 for no. Return the fraction of fired alerts with a confirmed fault. For this report, return 0.0 if no alerts fired.",
  "Make a boolean mask for inspections where the sensor raised an alert. Those rows are the denominator.",
  "Check whether the mask selects any rows. If it does, the mean of the selected fault flags gives the fraction you need.",
  "def alert_precision(alerts, faults):\n    fired = alerts == 1\n    if not fired.any():\n        return 0.0\n    return faults[fired].mean()",
  "Select the inspections where an alert fired.|Handle the case where there were no alerts.|Average the confirmed-fault flags among the selected inspections. In the sample, three of four alerts led to a confirmed fault.",
  "np.isclose(alert_precision(alerts, faults), 0.75) and np.isclose(alert_precision(np.array([0, 1, 1, 1]), np.array([1, 0, 1, 0])), 1/3) and alert_precision(np.array([0, 0]), np.array([1, 0])) == 0.0",
  "import numpy as np\n\n# One inspection per position in both arrays.\nalerts = np.array([1, 0, 1, 1, 0, 0, 1, 0, 0])\nfaults = np.array([1, 1, 0, 1, 0, 1, 1, 0, 1])"
],
[
  "Pool accuracy across shifts",
  "Two shifts tested the same classifier. The morning crew reviewed ten predictions and the evening crew reviewed two. To find the share of all predictions that were correct, give each reviewed prediction equal weight.",
  "Write pooled_accuracy(shifts). Each (correct, reviewed) pair gives the counts for one shift. Return the overall fraction correct. Return None if there were no reviews.",
  "Start with the counts. The morning crew got nine right and the evening crew got one right. How many predictions were correct altogether?",
  "Add up the reviewed counts separately. Check that total before dividing.",
  "def pooled_accuracy(shifts):\n    correct_total = sum(correct for correct, reviewed in shifts)\n    reviewed_total = sum(reviewed for correct, reviewed in shifts)\n    if reviewed_total == 0:\n        return None\n    return correct_total / reviewed_total",
  "Pool the correct predictions across shifts.|Pool the reviewed predictions, including shifts with zero reviews.|Divide the totals when reviews exist. In the sample, 10 of the 12 predictions were correct.",
  "all(isclose(pooled_accuracy(rows), expected) for rows, expected in [(shifts, 10/12), ([(0, 0), (0, 3), (1, 1)], 1/4), ([(0, 5)], 0.0)]) and pooled_accuracy([]) is None and pooled_accuracy([(0, 0)]) is None",
  "from math import isclose\n\n# Each pair is (predictions correct, predictions reviewed).\nshifts = [(9, 10), (1, 2)]"
],
[
  "Rank the first useful search result",
  "A library search returns books in ranked order. Reciprocal rank measures how soon a reader finds the first useful book. A first-place hit scores 1, a second-place hit scores ½, and a list with no hits scores 0.",
  "Write reciprocal_rank(hits). Each list contains 1 for a useful result and 0 for a miss, in display order. Return 1 divided by the position of the first hit, counting from 1. Return 0.0 if the list is empty or contains only misses.",
  "Try walking through the results in order with enumerate(hits, start=1).",
  "Once you find a hit, later books cannot change its position. Return zero after the loop if every result was a miss.",
  "def reciprocal_rank(hits):\n    for position, hit in enumerate(hits, start=1):\n        if hit:\n            return 1 / position\n    return 0.0",
  "Give the top result position 1.|Stop at the first useful book. In the example it appears third, so the score is 1/3.|Return zero when the list has no useful book.",
  "all(isclose(reciprocal_rank(results), score) for results, score in [(hits, 1/3), ([1, 0, 1], 1.0), ([0, 1, 1], 0.5), ([0, 0, 0, 1], 0.25), ([0, 0], 0.0), ([], 0.0)])",
  "from math import isclose\n\n# One library search, best-ranked book first.\nhits = [0, 0, 1, 0, 1]"
],
[
  "Score a rain forecast",
  "A forecast gives a chance of rain, and a rain gauge records whether it rained. The binary Brier score averages the squared gap between each probability and its outcome. A perfect forecast scores zero. A confident mistake costs more than a tentative one.",
  "Write brier_score(days). Each (probability, outcome) pair gives a rain probability from 0 to 1 and an observed outcome of 1 for rain or 0 for dry. Return the mean squared gap, or None for an empty list.",
  "Keep each probability as a fraction. For a forecast of 0.8 on a dry day, the gap is 0.8 and its square is 0.64.",
  "Square each gap before you average. A wet day and a dry day can have gaps with opposite signs.",
  "def brier_score(days):\n    if not days:\n        return None\n    return sum((probability - outcome) ** 2 for probability, outcome in days) / len(days)",
  "Pair each forecast with its observed outcome.|Square the three sample gaps to get 0.04, 0.64, and 0.16.|Divide their sum by three for a score of 0.28.",
  "all(isclose(brier_score(rows), expected, abs_tol=1e-12) for rows, expected in [(days, 0.28), ([(0, 0), (1, 1)], 0.0), ([(1, 0)], 1.0), ([(0.5, 0), (0.5, 1)], 0.25)]) and brier_score([]) is None",
  "from math import isclose\n\n# (forecast probability of rain, observed rain) for each day\ndays = [(0.8, 1), (0.8, 0), (0.6, 1)]"
],
[
  "Catch missed faults",
  "A machine sensor can stay silent even when a part fails. Recall measures the share of real faults that trigger alerts.",
  "Write recall(rows). Each pair is (fault, alert) with binary flags. Return recall or None if there are no faults.",
  "Only include rows with fault equal to 1.",
  "Average the alerts on those rows.",
  "def recall(rows):\n    alerts = [alert for fault, alert in rows if fault]\n    return sum(alerts) / len(alerts) if alerts else None",
  "Keep the three actual faults.|Two of them raised alerts, giving 2/3.",
  "isclose(recall([(1,1),(0,1),(1,0),(1,1)]), 2/3, abs_tol=1e-9) and recall([(0,1)]) is None and isclose(recall([(1,0)]), 0, abs_tol=1e-9) and recall([]) is None",
  "from math import isclose\n\nrows = [(1,1),(0,1),(1,0),(1,1)]"
],
[
  "Measure false alarm rate",
  "A factory wants to know how often healthy equipment triggers a needless inspection.",
  "Write false_alarm_rate(rows). Each pair is (fault, alert), both binary. Return the fraction of healthy cases with an alert or None if no cases are healthy.",
  "Select cases without faults.",
  "The denominator counts all healthy machines.",
  "def false_alarm_rate(rows):\n    healthy = [a for fault, a in rows if not fault]\n    return sum(healthy) / len(healthy) if healthy else None",
  "Ignore the real fault.|One of three healthy cases raised an alert.",
  "isclose(false_alarm_rate([(0,1),(0,0),(1,1),(0,0)]), 1/3, abs_tol=1e-9) and false_alarm_rate([(1,0)]) is None and isclose(false_alarm_rate([(0,0)]), 0, abs_tol=1e-9) and isclose(false_alarm_rate([(0,1)]), 1, abs_tol=1e-9)",
  "from math import isclose\n\nrows = [(0,1),(0,0),(1,1),(0,0)]"
],
[
  "Balance precision and recall",
  "A spam filter must catch unwanted mail while preserving legitimate messages. F1 combines both goals.",
  "Write f1_score(rows). Each pair is (actual spam, flagged) as binary flags. Return twice the true positives divided by the sum of actual and predicted positives. Return None when the denominator is zero.",
  "Count a true positive when both flags equal 1.",
  "Each true positive contributes twice to the denominator.",
  "def f1_score(rows):\n    total = sum(y + p for y, p in rows)\n    hits = sum(y * p for y, p in rows)\n    return 2 * hits / total if total else None",
  "One flagged message is spam.|Two actual positives and two flags give an F1 of 0.5.",
  "isclose(f1_score([(1,1),(1,0),(0,1),(0,0)]), 0.5, abs_tol=1e-9) and isclose(f1_score([(1,1),(1,0)]), 2/3, abs_tol=1e-9) and f1_score([(0,0)]) is None and isclose(f1_score([(1,0)]), 0, abs_tol=1e-9)",
  "from math import isclose\n\nrows = [(1,1),(1,0),(0,1),(0,0)]"
],
[
  "Score imbalanced classes",
  "A model that always predicts the common class can look accurate. Give both classes equal influence.",
  "Write balanced_accuracy(rows). Each pair is (actual, predicted) with binary labels. Average the accuracy of class 0 and class 1. Return None if either class is absent.",
  "Collect correct prediction flags separately for each actual label.",
  "Average the two rates without weighting them by class size.",
  "def balanced_accuracy(rows):\n    rates = []\n    for label in (0, 1):\n        hits = [p == y for y, p in rows if y == label]\n        if not hits:\n            return None\n        rates.append(sum(hits) / len(hits))\n    return sum(rates) / 2",
  "The majority class is always correct.|The minority class is always wrong, so the average is 0.5.",
  "isclose(balanced_accuracy([(0,0),(0,0),(0,0),(1,0)]), 0.5, abs_tol=1e-9) and balanced_accuracy([(1,1)]) is None and isclose(balanced_accuracy([(0,0),(1,1),(1,0)]), 0.75, abs_tol=1e-9) and balanced_accuracy([]) is None",
  "from math import isclose\n\nrows = [(0,0),(0,0),(0,0),(1,0)]"
],
[
  "Price screening errors",
  "Missing a damaged shipment costs 20 units. Inspecting an undamaged one costs 3.",
  "Write screening_cost(rows). Each binary pair is (damaged, flagged). Return the total cost of errors. Correct decisions cost zero.",
  "Separate missed damage from false alarms.",
  "Weight each count before adding.",
  "def screening_cost(rows):\n    misses = rows.count((1, 0))\n    alarms = rows.count((0, 1))\n    return 20 * misses + 3 * alarms",
  "Find one missed shipment and two false alarms.|Add 20 and 6 to get 26.",
  "isclose(screening_cost([(1,0),(0,1),(1,1),(0,1)]), 26, abs_tol=1e-9) and isclose(screening_cost([]), 0, abs_tol=1e-9) and isclose(screening_cost([(0,0),(1,1)]), 0, abs_tol=1e-9) and isclose(screening_cost([(1,0),(1,0)]), 40, abs_tol=1e-9)",
  "from math import isclose\n\nrows = [(1,0),(0,1),(1,1),(0,1)]"
],
[
  "Choose a decision threshold",
  "A support team can route requests using one of three confidence cutoffs.",
  "Write best_threshold(rows). Each pair is (score, actual binary label). Predict 1 at or above the cutoff. Return the most accurate cutoff among 0.3, 0.5 and 0.7, choosing the largest on ties. Return None for no rows.",
  "Count correct decisions at each candidate.",
  "Compare tuples of correct count and cutoff.",
  "def best_threshold(rows):\n    if not rows:\n        return None\n    def hits(t):\n        return sum((s >= t) == y for s, y in rows)\n    return max((hits(t), t) for t in (0.3, 0.5, 0.7))[1]",
  "At 0.3 a negative is flagged.|At 0.7 a positive is missed. Only 0.5 gets every row right.",
  "isclose(best_threshold([(0.4,0),(0.5,1),(0.8,1)]), 0.5, abs_tol=1e-9) and isclose(best_threshold([(0.9,1)]), 0.7, abs_tol=1e-9) and isclose(best_threshold([(0.3,1)]), 0.3, abs_tol=1e-9) and best_threshold([]) is None",
  "from math import isclose\n\nrows = [(0.4,0),(0.5,1),(0.8,1)]"
],
[
  "Estimate confidence drift",
  "Overconfident forecasts can lead teams to underestimate uncertainty.",
  "Write confidence_gap(rows). Each pair is (confidence, correct flag). Return mean confidence minus accuracy, or None for empty input.",
  "Subtract each correctness flag from its confidence.",
  "Keep the sign so underconfidence stays negative.",
  "def confidence_gap(rows):\n    if not rows:\n        return None\n    return sum(c - hit for c, hit in rows) / len(rows)",
  "Mean confidence is 0.8.|Accuracy is 0.5, leaving a gap of 0.3.",
  "isclose(confidence_gap([(0.9,1),(0.7,0)]), 0.3, abs_tol=1e-9) and isclose(confidence_gap([(0.6,1)]), -0.4, abs_tol=1e-9) and isclose(confidence_gap([(1,1)]), 0, abs_tol=1e-9) and confidence_gap([]) is None",
  "from math import isclose\n\nrows = [(0.9,1),(0.7,0)]"
],
[
  "Score confident mistakes",
  "A forecast that assigns almost no probability to the actual outcome should incur a large penalty.",
  "Write log_loss(rows). Each pair is (probability of 1, binary outcome). Clamp probabilities to [0.001, 0.999]. Return the mean negative natural log of the observed outcome probability or None for empty input.",
  "Use the complement for an outcome of 0.",
  "Import log from math and average the penalties.",
  "def log_loss(rows):\n    from math import log\n    if not rows:\n        return None\n    loss = 0\n    for p, y in rows:\n        p = min(0.999, max(0.001, p))\n        loss -= log(p if y else 1 - p)\n    return loss / len(rows)",
  "Both observed outcomes have probability 0.8.|Their negative log is about 0.2231.",
  "isclose(log_loss([(0.8,1),(0.2,0)]), 0.22314355131421, abs_tol=1e-9) and isclose(log_loss([(1,0),(0,1)]), 6.90775527898214, abs_tol=1e-9) and isclose(log_loss([(0.5,0)]), 0.693147180559945, abs_tol=1e-9) and log_loss([]) is None",
  "from math import isclose\n\nrows = [(0.8,1),(0.2,0)]"
],
[
  "Compare ranked probabilities",
  "A ranking model should place positive cases above negatives even before you choose a threshold.",
  "Write pair_auc(rows). Each row is (score, binary label). Compare every positive with every negative. Return the mean credit with 1 for a win, 0.5 for a tie and 0 for a loss. Return None if either class is absent.",
  "Build two lists of scores.",
  "Divide by the product of the two class counts.",
  "def pair_auc(rows):\n    pos = [s for s, y in rows if y]\n    neg = [s for s, y in rows if not y]\n    if not pos or not neg:\n        return None\n    credit = sum((a > b) + 0.5 * (a == b) for a in pos for b in neg)\n    return credit / (len(pos) * len(neg))",
  "The first positive wins twice.|The second wins once and ties once. Divide 3.5 by 4.",
  "isclose(pair_auc([(0.9,1),(0.5,1),(0.5,0),(0.2,0)]), 0.875, abs_tol=1e-9) and isclose(pair_auc([(0,1),(1,0)]), 0, abs_tol=1e-9) and pair_auc([(1,1)]) is None and pair_auc([(0,0)]) is None",
  "from math import isclose\n\nrows = [(0.9,1),(0.5,1),(0.5,0),(0.2,0)]"
],
[
  "Audit abstaining predictions",
  "A classifier sends ambiguous requests to a human reviewer. Measure accuracy on automatic decisions alone.",
  "Write selective_accuracy(rows). Each pair is (actual, predicted). Predictions are binary or None for review. Return accuracy among decisions or None if all are deferred.",
  "Use an explicit None check to retain zero predictions.",
  "Compare labels only after filtering.",
  "def selective_accuracy(rows):\n    hits = [y == p for y, p in rows if p is not None]\n    return sum(hits) / len(hits) if hits else None",
  "Skip the deferred request.|Two of the three remaining decisions are correct.",
  "isclose(selective_accuracy([(1,None),(0,0),(1,1),(1,0)]), 2/3, abs_tol=1e-9) and selective_accuracy([(1,None)]) is None and isclose(selective_accuracy([(0,0)]), 1, abs_tol=1e-9) and selective_accuracy([]) is None",
  "from math import isclose\n\nrows = [(1,None),(0,0),(1,1),(1,0)]"
],
[
  "Penalize large delivery misses",
  "A few severe delivery delays can matter more than many small ones.",
  "Write rmse(rows). Each pair is (actual minutes, predicted minutes). Return root mean squared error or None for no deliveries.",
  "Square each error before summing.",
  "Take the square root after dividing by the count.",
  "def rmse(rows):\n    from math import sqrt\n    if not rows:\n        return None\n    return sqrt(sum((y - p) ** 2 for y, p in rows) / len(rows))",
  "The squared errors are 9 and 16.|Take the square root of 12.5.",
  "isclose(rmse([(10,13),(20,16)]), 12.5**0.5, abs_tol=1e-9) and isclose(rmse([(3,3)]), 0, abs_tol=1e-9) and isclose(rmse([(9,2)]), 7, abs_tol=1e-9) and rmse([]) is None",
  "from math import isclose\n\nrows = [(10,13),(20,16)]"
],
[
  "Find the typical forecast miss",
  "One huge outlier can pull the mean far from a typical day.",
  "Write median_error(rows). Each pair is (actual, forecast). Return the median absolute error or None if empty.",
  "Take absolute differences first.",
  "The statistics module handles both even and odd lengths.",
  "def median_error(rows):\n    from statistics import median\n    return median(abs(y - p) for y, p in rows) if rows else None",
  "Sort the absolute errors into 1, 2 and 100.|Select the middle error of 2.",
  "isclose(median_error([(5,6),(4,2),(100,0)]), 2, abs_tol=1e-9) and isclose(median_error([(10,8),(0,6)]), 4, abs_tol=1e-9) and isclose(median_error([(5,5)]), 0, abs_tol=1e-9) and median_error([]) is None",
  "from math import isclose\n\nrows = [(5,6),(4,2),(100,0)]"
],
[
  "Weight important orders",
  "A larger contract carries more weight in a demand forecast.",
  "Write weighted_mae(rows). Each triple is (actual, predicted, nonnegative weight). Return the weighted mean absolute error, or None for zero total weight.",
  "Multiply each absolute error by its weight.",
  "Divide by the total weight, including weights on perfect predictions.",
  "def weighted_mae(rows):\n    total = sum(w for _, _, w in rows)\n    if total == 0:\n        return None\n    return sum(abs(y - p) * w for y, p, w in rows) / total",
  "The two weighted errors are 6 and 4.|Divide by four units of weight.",
  "isclose(weighted_mae([(5,3,3),(4,8,1)]), 2.5, abs_tol=1e-9) and weighted_mae([(10,0,0)]) is None and isclose(weighted_mae([(2,2,2),(0,9,1)]), 3, abs_tol=1e-9) and weighted_mae([]) is None",
  "from math import isclose\n\nrows = [(5,3,3),(4,8,1)]"
],
[
  "Normalize demand errors",
  "Two stores with different sales volumes need a common scale for forecast error.",
  "Write wape(rows). Each pair is (units sold, estimate). Return total absolute error divided by total absolute sales as a fraction or None for zero sales.",
  "Keep errors on days with no sales.",
  "Sum first, then divide once.",
  "def wape(rows):\n    volume = sum(abs(y) for y, _ in rows)\n    return sum(abs(y - p) for y, p in rows) / volume if volume else None",
  "Include the 2 extra units forecast on a zero-sales day.|The combined error is 5 against 20 sold.",
  "isclose(wape([(0,2),(20,17)]), 0.25, abs_tol=1e-9) and wape([(0,3)]) is None and isclose(wape([(5,6),(5,4)]), 0.2, abs_tol=1e-9) and wape([]) is None",
  "from math import isclose\n\nrows = [(0,2),(20,17)]"
],
[
  "Explain variation in scores",
  "An average-only prediction provides a useful comparison for a regression model.",
  "Write r_squared(rows). Each pair is (actual score, predicted score). Return 1 minus squared residual sum divided by squared deviation from the actual mean. Return None for missing or constant actual scores.",
  "Calculate the mean of the first values only.",
  "Allow a negative result when the model does worse than the mean.",
  "def r_squared(rows):\n    if not rows:\n        return None\n    avg = sum(y for y, _ in rows) / len(rows)\n    spread = sum((y - avg) ** 2 for y, _ in rows)\n    return 1 - sum((y - p) ** 2 for y, p in rows) / spread if spread else None",
  "The actual mean is 2 and the spread is 2.|One squared error of 1 gives a score of 0.5.",
  "isclose(r_squared([(1,1),(2,3),(3,3)]), 0.5, abs_tol=1e-9) and isclose(r_squared([(0,2),(2,0)]), -3, abs_tol=1e-9) and r_squared([(4,4),(4,3)]) is None and r_squared([]) is None",
  "from math import isclose\n\nrows = [(1,1),(2,3),(3,3)]"
],
[
  "Check interval coverage",
  "A weather model publishes a temperature range for each day. Count how often it covers the reading.",
  "Write coverage(rows). Each triple is (reading, lower bound, upper bound). Return the share within the inclusive bounds or None if empty.",
  "A reading on either endpoint counts.",
  "Python supports chained comparisons.",
  "def coverage(rows):\n    if not rows:\n        return None\n    return sum(lo <= y <= hi for y, lo, hi in rows) / len(rows)",
  "Both endpoint readings count.|The third reading falls outside, so coverage is 2/3.",
  "isclose(coverage([(10,10,14),(14,10,14),(16,10,14)]), 2/3, abs_tol=1e-9) and isclose(coverage([(0,0,0)]), 1, abs_tol=1e-9) and isclose(coverage([(5,6,7)]), 0, abs_tol=1e-9) and coverage([]) is None",
  "from math import isclose\n\nrows = [(10,10,14),(14,10,14),(16,10,14)]"
],
[
  "Measure interval sharpness",
  "Two models may cover the same share of cases using different interval widths.",
  "Write mean_width(rows). Each pair is an ordered (lower, upper) range. Return mean width or None if empty. A point prediction has width zero.",
  "Subtract each lower endpoint from its upper endpoint.",
  "Include zero-width ranges in the count.",
  "def mean_width(rows):\n    if not rows:\n        return None\n    return sum(hi - lo for lo, hi in rows) / len(rows)",
  "The widths are 4, 0 and 5.|Their average is 3.",
  "isclose(mean_width([(2,6),(3,3),(-2,3)]), 3, abs_tol=1e-9) and isclose(mean_width([(1,1)]), 0, abs_tol=1e-9) and isclose(mean_width([(-8,-3)]), 5, abs_tol=1e-9) and mean_width([]) is None",
  "from math import isclose\n\nrows = [(2,6),(3,3),(-2,3)]"
],
[
  "Evaluate a high demand quantile",
  "Stock shortages are costly, so a shop forecasts the 90th percentile of demand.",
  "Write pinball_loss(rows). For each (actual, forecast), charge 0.9 per unit short and 0.1 per unit excess. Return average loss or None for no days.",
  "Let the gap be actual minus forecast.",
  "A negative gap means excess inventory. Multiply it by negative 0.1.",
  "def pinball_loss(rows):\n    if not rows:\n        return None\n    gaps = (y - p for y, p in rows)\n    return sum(max(0.9 * g, -0.1 * g) for g in gaps) / len(rows)",
  "Two units short cost 1.8.|Two extra units cost 0.2, bringing the daily average to 1.",
  "isclose(pinball_loss([(12,10),(8,10)]), 1, abs_tol=1e-9) and isclose(pinball_loss([(0,10)]), 1, abs_tol=1e-9) and isclose(pinball_loss([(10,0)]), 9, abs_tol=1e-9) and isclose(pinball_loss([(4,4)]), 0, abs_tol=1e-9) and pinball_loss([]) is None",
  "from math import isclose\n\nrows = [(12,10),(8,10)]"
],
[
  "Track consecutive misses",
  "Several consecutive underestimates can exhaust warehouse reserves.",
  "Write longest_run(rows). Given chronological (actual, forecast) pairs, return the longest consecutive run where actual exceeds forecast. Return zero for no misses.",
  "Reset your counter on a tie or an overestimate.",
  "Update the best length during each iteration so a run at the end counts.",
  "def longest_run(rows):\n    best = run = 0\n    for y, p in rows:\n        run = run + 1 if y > p else 0\n        best = max(best, run)\n    return best",
  "The tie ends a run of one.|The final two days form the longest run.",
  "isclose(longest_run([(4,3),(3,3),(5,4),(4,2)]), 2, abs_tol=1e-9) and isclose(longest_run([(1,2)]), 0, abs_tol=1e-9) and isclose(longest_run([(2,1),(3,2),(0,1)]), 2, abs_tol=1e-9) and isclose(longest_run([]), 0, abs_tol=1e-9)",
  "from math import isclose\n\nrows = [(4,3),(3,3),(5,4),(4,2)]"
],
[
  "Backtest a moving average",
  "A weekly forecast should only use observations available before that week.",
  "Write rolling_mae(rows). Given a chronological list of sales, predict each value starting at index 3 using the previous three values. Return mean absolute error or None if fewer than four values exist.",
  "Slice from i minus 3 up to, but excluding, i.",
  "Average over the number of predictions.",
  "def rolling_mae(rows):\n    errors = []\n    for i in range(3, len(rows)):\n        prediction = sum(rows[i-3:i]) / 3\n        errors.append(abs(rows[i] - prediction))\n    return sum(errors) / len(errors) if errors else None",
  "The first three sales average 6, so the first error is 4.|The next prediction is 8, giving zero error and an average of 2.",
  "isclose(rolling_mae([4,6,8,10,8]), 2, abs_tol=1e-9) and isclose(rolling_mae([1,1,1,7]), 6, abs_tol=1e-9) and rolling_mae([1,2,3]) is None and rolling_mae([]) is None",
  "from math import isclose\n\nrows = [4,6,8,10,8]"
],
[
  "Inspect the first three results",
  "A library search displays three books before a reader scrolls.",
  "Write precision_at_three(rows). Given ranked relevance flags, return the fraction of relevant results among the first three. Count missing positions as zero.",
  "Only the first three flags matter.",
  "Divide by three even for short lists.",
  "def precision_at_three(rows):\n    return sum(rows[:3]) / 3",
  "The top three contain two useful books.|The fourth book is outside the visible area.",
  "isclose(precision_at_three([1,0,1,1]), 2/3, abs_tol=1e-9) and isclose(precision_at_three([1]), 1/3, abs_tol=1e-9) and isclose(precision_at_three([0,0,0,1]), 0, abs_tol=1e-9) and isclose(precision_at_three([]), 0, abs_tol=1e-9)",
  "from math import isclose\n\nrows = [1,0,1,1]"
],
[
  "Find relevant results above the fold",
  "A search engine may show good first results yet bury many other useful documents.",
  "Write recall_at_three(rows). Given all binary relevance flags in rank order, return the fraction of all relevant items within the first three ranks. Return None if nothing is relevant.",
  "Count relevant results across the entire list.",
  "Only the numerator uses a three-item slice.",
  "def recall_at_three(rows):\n    total = sum(rows)\n    return sum(rows[:3]) / total if total else None",
  "Two useful documents appear early.|There are four useful documents overall, so the share is 0.5.",
  "isclose(recall_at_three([1,1,0,1,1]), 0.5, abs_tol=1e-9) and isclose(recall_at_three([0,0,0,1]), 0, abs_tol=1e-9) and isclose(recall_at_three([1]), 1, abs_tol=1e-9) and recall_at_three([0,0]) is None and recall_at_three([]) is None",
  "from math import isclose\n\nrows = [1,1,0,1,1]"
]
];
const track=i=>i<4?0:i<7?1:i<10?2:3;
const level=i=>i<5?'Beginner':i<10?'Intermediate':'Advanced';
const starter=i=>lessons[i][8] ?? (i<7?data:i===7?model.split('\nX_train,')[0]:model+(i>=9?'\nreg = LinearRegression().fit(X_train, y_train)':'')+(i>=9?'\nimport numpy as np':'')+(i>=10?'\npredictions = reg.predict(X_test)':''));
