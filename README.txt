DAILY PUSH-UP TRACKER — STARTER VERSION

WHAT'S INCLUDED
- Quick log button; set the reps-per-tap value (10 by default)
- Automatic date and exact timestamp
- Daily target, adjustable at any time
- Today's activity list; delete an accidental entry
- History by day
- JSON backup export and restore
- Offline support after first load (when hosted on HTTPS)

IMPORTANT ABOUT YOUR "BOTH" STORAGE CHOICE
This starter version saves data locally in the browser on your phone and provides manual backup/restore. It does NOT yet sync automatically to cloud storage. Cloud sync needs a small backend and a sign-in method; the next development step is to connect a service such as Supabase and add account-based syncing. Do not clear browser/site data until you have exported a backup.

HOW TO TEST ON A COMPUTER
A Progressive Web App needs to be served from localhost or HTTPS (opening index.html directly won't enable install/offline features).
1. Install Python 3 if needed.
2. Open a terminal in this folder.
3. Run: python -m http.server 8000
4. Visit http://localhost:8000

HOW TO PUT IT ON ANDROID
1. Upload these files to an HTTPS web host (for example, a static site host).
2. Open the HTTPS address in Chrome on your Android phone.
3. Open Chrome's menu (three dots) and choose "Install app" or "Add to Home screen".
4. Launch it from your home screen.

DATA
Records are stored in this browser's local storage. Export a JSON backup regularly. Restoring a backup replaces the data currently on that device.


NEW IN THIS VERSION — HISTORY EDITING
- Add a previous workout by selecting its date, time and rep count.
- Open History, then edit any saved entry's date, time or reps.
- Delete an incorrect entry from either today's list or History.
- Manual entries are stored in the same local dataset and included in backup exports.


VERSION 3 — ACHIEVEMENTS & PROGRESS
- Daily stars: 1 star for reaching 100% of the goal, 2 stars at 150%, and 3 stars at 200%.
- Current and best goal streaks, with milestones at 3, 7, 14, 30, 60 and 100 days.
- Lifetime push-up total, average per calendar day since November 7, 2026, and number of goal-completion days.
- A 30-day activity graph; bars are darker when the daily goal was reached.
- Star results are also shown beside each day in History.
- Tracking dashboard starts November 7, 2026. Entries earlier than that date remain in the log but are excluded from these dashboard statistics.
- Data remains stored locally. Cloud sync is not included yet.

STAR RULES
- 1 star: reach your daily target.
- 2 stars: reach at least 150% of your daily target.
- 3 stars: reach at least 200% of your daily target.
- No star if the daily target is missed.
