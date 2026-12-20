# Christmas Alps Trip app: design

- **Date:** 9 Dec 2026
- **Status:** approved 9 Dec 2026
- **Mock:** the approved Claude Design mock (version 1796768929-b2cf); a private copy is in `data-src/private/mock/`
- **Source of the trip data:** the "Christmas Alps Trip" page on claude.ai, updated with the new trip facts below. Its link is kept out of this repository because that page names people; a private copy is in `data-src/private/artifact.html`.

## 1. What we are building

An app for your Android phone that you install from a web link and that works without internet. With it you can:

- browse every activity of the trip, grouped by area, each with its own screen;
- add activities to a day and plan each day as a timeline with times;
- start from the ready-made versions in your trip page, then change anything;
- see warnings when a plan doesn't work (closed, too late, overlapping, after dark);
- open a day as a driving route in Google Maps, or export the whole trip for Google My Maps.

It is for this trip only, and for one user: you, on your phone.

**It's finished when:**
1. it is installed on your phone and opens in airplane mode;
2. all 5 days can be planned from the ready-made versions or from scratch;
3. a day's route opens in the Google Maps app;
4. the whole-trip file imports into My Maps;
5. a backup file can be saved and restored.

**Deadline:** installed and tested by **18 Dec**, which leaves a buffer before the trip starts on 22 Dec.

## 2. Trip facts the app is built on

| Day | Date | Start → end | What's fixed |
|---|---|---|---|
| 1 | Tue 22 Dec | Europcar, Basel EuroAirport → farm flat | Car booked for 10:00, so leave at 11:00. Friend at Basel Bad at 13:00. Reach the farm by 21:30. |
| 2 | Wed 23 Dec | Farm ⇄ Lucerne or Zürich | |
| 3 | Thu 24 Dec | Farm ⇄ Chamonix | Mont Blanc pass for 6 people; one person has none. Shops close early. |
| 4 | Fri 25 Dec | Farm ⇄ Bernese Oberland | Shops closed. |
| 5 | Sat 26 Dec | Farm → the Alps → Basel EuroAirport area | Check out by 10:00. Shops closed. Bed for the night not booked yet. |
| – | Sun 27 Dec | | Car back at Europcar at 10:00. |

- **Stay:** a farm flat in Waltrigen, 3463 Häusernmoos im Emmental, for the nights of 22–25 Dec.
- **Group:** 7 people, 1 car (VW Touran or similar).
- **Gone from the old plan:** Bruchsal, Oberbalm, and every stop that was only on the Bruchsal drive:
  - Europa-Park, Rulantica, Baden-Baden (4 entries), Karlsruhe, Triberg and Schloss Bruchsal;
  - the Germany and France stops on the old 23 Dec drive: Colmar, Eguisheim, Strasbourg, Gengenbach and Freiburg.

## 3. Screens

The screens match the approved mock. The bottom bar has four tabs.

### Plan
- **Header:** trip dates, the base, and tickets per person so far (in CHF).
- **Warnings line:** how many warnings the plan has across all days.
- **Day cards:** one card for each of the 5 days, showing the version in use, number of stops, leave and back times, cost per person and warning count.

### Day (opens from a day card)
- **Header:** day, date, version name, and chips for Leave, Back and Sunset.
- **Route:** buttons to open the route in Google Maps (split into parts when it's long). A Versions button opens a sheet with the day’s ready-made versions.
- **Empty day:** the day’s ready-made versions as cards; tap one to copy it in.
- **Timeline:** "Leave [start]", then the stops, then "Arrive [end]". Each stop shows its time, name, how long you're there, its cost, and its warnings. Tap a stop to open its editor:
  - Start −15 / +15 min and Time there −15 / +15 min;
  - Walking or Driving from the previous stop;
  - Move up, Move down, Details, Remove.
- **Below the timeline:**
  - **+ Add activity:** opens Activities filtered to the day's area.
  - **Cost per person:** the day's total, plus a note of what the person without the pass pays extra.
  - **Day notes:** free text.
  - **Check this morning:** links to lift status, webcams, roads or trains.

### Activities
- **Finding a place:** search, a row of area chips, and filters: All, Free, Open on the day, Not planned yet.
- **Cards:** photo, name, price, time needed, opening hours, status badge (Open / Closed / Not confirmed on your date), and "In Day n" if it's planned.
- **Add your own:** a button that opens a form with name, area, price per person in CHF, time needed, a pasted Google Maps link, and a note.

### Activity detail
- **Information:** photo with its credit, description, price (the student price as text where known), time needed, hours, status, note, and links to book and to the source.
- **Add to day:** opens a sheet listing the 5 days, each with the start time the stop would get.
- **Open in Maps:** opens the place in Google Maps.

### Checklist
A progress bar and items with when they're due. Tick an item to mark it done. You can add your own items. It starts with the items from the mock: pickup, friend, groceries, arrival by 21:30, bookings, passports, fuel, check-out chores, the bed for the 26th, and returning the car.

### More
- **Euro rate:** used for totals, changed with − and +; default €1 = CHF 0.94.
- **Trip details:** private details you type in on the phone (see 6.3).
- **Export for My Maps.**
- **Backup and restore.**
- **Credits:** photo credits, and the date the opening hours and prices were last checked.

## 4. How planning works

### 4.1 Time
- Times are minutes from midnight, shown as 24-hour times.
- **Suggested start:** a new stop starts at 10:00 on an empty day. Otherwise it starts 15 minutes after the last stop ends, rounded to the next quarter hour.
- **Moving a stop** up or down swaps it with its neighbour and re-times both stops, keeping the gap between them. The gap is at least 15 minutes.

### 4.2 Warnings
A stop gets a warning when:

| Rule | Warning shown |
|---|---|
| The place is closed on your date | "Closed on your dates" |
| It starts before the previous stop ends | "Starts before the previous stop ends (hh:mm)" |
| It starts before opening time | "Opens at hh:mm" |
| It starts at or after closing time | "Closed by then: closes at hh:mm" |
| It starts after the last entry, last lift or last train | "Last trip up hh:mm, you arrive hh:mm" |
| It ends after closing time | "Closes at hh:mm, you'd stay until hh:mm" |
| It's a daylight-only stop that ends after sunset | "Ends after sunset (hh:mm)" |

A day also gets a warning when:
- on Day 1, Back is later than 21:30: "Arriving after 21:30: tell the host";
- on Day 5, Leave is later than 10:00: "Check-out is at 10:00".

### 4.3 Ready-made versions
- **How many:** 27. Day 1 has 4 new ones: 3 shown in the mock, plus Bern (added 20 Dec). Days 2–4 have 3 each from your trip page, and Days 2 and 4 also have a budget version each (added 20 Dec). Day 5 has 12: for each of Day 4’s first 3 versions, 3 matching options from your page plus a budget one that repeats none of its stops. Day 4’s budget version uses the options that go with Version 1.
- **On Day 5,** the app shows the 4 that match the version Day 4 uses. If Day 4 has no version, it shows the 4 options that go with Day 4 Version 1.
- **Copying a version in** copies its stops and times. After any change, the day shows as "Version n, edited".

### 4.4 Leave and Back
**Times stored in each version**
- They're worked out when the data is built, using OpenStreetMap drive times. Drive time is the OpenStreetMap time + 10% for winter, rounded up.
- **Leave** = first stop's start − drive from the day's start to that stop − 15 min, rounded down to 5 minutes.
- **Back** = last stop's end + drive from that stop to the day's end + 10 min, rounded up to 5 minutes.
- On drives to and from France, both get 15 minutes more, for the border and the mountain pass.
- **Fixed points:**
  - Day 1 always leaves at 11:00, when you have the car.
  - Day 5's drive back to Basel keeps the times from your trip page, since the move to the farm doesn't change it.

**After you edit a version**
- If you move stops earlier than the version's first stop, Leave moves earlier by the same amount.
- If stops run later than its last stop, Back moves later by the same amount.

**A day you planned yourself:** Leave is 1 hour before the first stop and Back is 1 hour after the last.

### 4.5 Costs (per person only)
- Each stop shows its ticket price per person, in its own currency (CHF or €).
- Day and trip totals are per person, in CHF; euros are converted with the rate in More.
- Totals use the full adult price. Student prices are shown as text only.
- **Pass rules:**
  - Stops covered by the Mont Blanc pass cost 0 and say "In your pass". The day shows what the person without the pass pays extra.
  - A pass shared by several stops on one day, such as the Jungfrau sledging pass, is counted once; later stops on that pass say "In the pass".
- **No price shown:** fixed-time stops (the friend pickup) and the grocery stop.
- There are no group totals and no "people paying" setting.

## 5. Google Maps export

### Day route
- **Link:** `https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=…&destination=…&waypoints=a|b|…`
- **What it includes:** the day's start, every stop you drive to, and the day's end. Stops marked "Walking" are left out of the driving route.
- **Long days:** Google allows 9 stops between start and end. Longer days split into "Route part 1 of 2" and so on; each part starts where the last one ended.
- **How each place is written:**
  - a place name and town, as in the mock, which Google matches to the right place;
  - for your own activities, the Maps link you pasted;
  - coordinates, if a name doesn't resolve during data checks.

### Whole trip for My Maps
- **The file:** a KML file with one folder per day. Each stop is a pin with its time, name and the day.
- **Getting it off the phone:** the Android share sheet, so you can save it to Drive; or a normal download.
- **To test early:** whether My Maps turns each folder into its own layer. If it doesn't, the app exports one file per day; My Maps allows 10 layers, so 5 files fit.

### Single place
`https://www.google.com/maps/search/?api=1&query=…`

## 6. Data

### 6.1 Where the data comes from
The data is built once, on the computer, by scripts. The app itself never calls these services.

1. **Extract** the activities, areas, days and versions from your trip page's HTML. Each activity keeps: name, description, price, student price, time needed, hours, status on your date, booking link, source link and note.
2. **Apply the trip changes** in one file: the farm as base, the new Day 1, Basel and Emmental additions, Bruchsal-route stops removed, and days renumbered. That left 166 activities at first (170 since 20 Dec, with the Sulwald sledge run, the Sigriswil bridge, Basel’s Christmas village and the Brunnen lakefront): the 177 on your trip page, minus 14 removed, plus 3 new ones (the friend pickup, the Emmental Show Dairy and the grocery shop). The Basel Christmas market moves into the Basel area.
3. **Coordinates** from OpenStreetMap (Nominatim): one request a second, a generic app name, results cached.
4. **Drive times** from OpenStreetMap routing (OSRM), used to work out Leave and Back (section 4.4).
5. **Photos** from Wikimedia Commons: one per activity where a good one exists, about 800 px wide, about 40 KB each, with author and licence saved. Places without a photo get the coloured tile and icon from the mock.

### 6.2 Checks on the data (automatic, before each release)
- Every stop in every version points to an existing activity.
- Every activity has coordinates or a Maps search name.
- Every photo has a credit.
- No ready-made version shows warnings, except known ones listed in the data, such as the sunset at Iseltwald in Day 4 Version 2.

### 6.3 Private details stay off the internet
The free GitHub Pages hosting needs a **public** repository, so anyone could read the app's code and data. To keep private details out of it:

- **Not in the repository:** booking numbers, the host's name and email, the house address, and people's names.
- **"Trip details" in More, stored only on the phone and in your backup:**
  - **Farm address:** used for routes once set. Until then, routes use the hamlet name "Waltrigen, 3463 Häusernmoos im Emmental".
  - **Name of the person without the Mont Blanc pass:** shown in the cost notes. Until set, the note says "the one without the pass".
  - **Booking notes:** free text.
- **Text inside the app's data** refers to "the host" and "your friend" rather than names.

## 7. Storage, offline and install

- **Storage:** everything you change (plans, notes, ticks, your own activities, settings, trip details) is saved on the phone in IndexedDB. It saves after every change, and the app asks Android to keep the data. The stored data has a version number, so later updates can convert it safely.
- **Backup:** saves one `trip-backup.json` file through the share sheet or as a download. **Restore** opens such a file, checks it, and replaces the data only if the file is valid; otherwise it says what's wrong and changes nothing.
- **Offline:** the app, the data, all photos (about 7 MB) and the fonts are stored when you install. Everything works in airplane mode; only links to Maps and websites need a connection.
- **Install:** open the link in Chrome, then "Add to Home screen". It opens full-screen with its own icon.
- **Fonts:** Outfit and Inter, included with the app rather than loaded from Google.

## 8. Technology and code layout

**Stack:** Vite + Preact + TypeScript, vite-plugin-pwa (Workbox) for offline use, and Vitest for tests. It's built and published to GitHub Pages by a GitHub Action. The GitHub account is HARISPAARTAN; I'll ask before creating the repository.

Each part does one job and can be tested on its own:

| Part | Job |
|---|---|
| `src/model/time.ts` | Formatting times, quarter-hour steps, suggested start |
| `src/model/plan.ts` | Copying versions in, editing, moving and removing stops, Leave and Back |
| `src/model/warnings.ts` | Warnings for stops and days (section 4.2) |
| `src/model/costs.ts` | Per-person costs, pass rules, euro conversion |
| `src/model/maps.ts` | Day route links with splitting, single-place links |
| `src/model/kml.ts` | The My Maps file |
| `src/model/backup.ts` | Export, checks on import, converting older data |
| `src/store/` | Loading and saving in IndexedDB |
| `src/ui/screens/` | Plan, Day, Activities, Activity, Add your own, Checklist, More |
| `src/ui/parts/` | Day card, stop row, stop editor, activity card, sheet, toast, bottom bar |
| `scripts/` | The data pipeline (section 6.1) |
| `data-src/` | The changes file and cached coordinates, drive times and photo matches |
| `src/data/` | The finished data files the app loads |

The screens only show things and pass taps on; every rule lives in `src/model`.

## 9. When things go wrong

- **Saving fails** (phone storage full): a message says so and suggests making a backup.
- **Restoring a bad file:** nothing changes, and the message names the problem.
- **No photo:** the coloured tile with an icon.
- **No coordinates:** the place name is used in Maps instead.
- **Unknown stop in saved data** (an activity removed in an update): it shows as "Unknown place" with a Remove button and no crash.

## 10. Testing

- **Unit tests (Vitest)** for everything in `src/model`:
  - every warning rule, including the edge cases at exactly opening and closing time;
  - pass and euro costs;
  - Leave and Back after edits;
  - route links: walking stops left out, splitting at 9 stops, encoding of names like "Zürich";
  - the KML file, read back and checked;
  - backup save → restore gives identical data; bad files are refused.
- **Data tests:** the checks in 6.2.
- **Screen test (Playwright, phone size 390×844):**
  - open every tab;
  - copy a version into an empty day;
  - add an activity to a day;
  - edit a stop;
  - export.
- **On your phone, before 18 Dec:**
  - install;
  - airplane mode;
  - open a route in the Maps app;
  - import the KML in My Maps;
  - save a backup and restore it.

## 11. Build plan and models

**Models for each kind of work**
- **Opus:** data extraction, planning rules, warnings, costs, the Maps and KML export, and reviews of everything.
- **Sonnet:** the screens, copied from the mock, one by one.
- **Haiku:** bulk photo matching and checking coordinates. Opus reviews what Haiku isn't sure of.

**Milestones**
1. **By 11 Dec:** data pipeline and model, with tests.
2. **By 14 Dec:** all screens, saving, Maps links.
3. **By 16 Dec:** My Maps export, backup, photos, offline use, published on GitHub Pages. You install it.
4. **16–20 Dec:**
   - fixes from your testing;
   - a last check of opening hours and prices for the trip dates;
   - the data refreshed.

## 12. Not included

- Syncing between phones, accounts, or sharing plans with the group.
- Live lift status, live traffic or routing inside the app. The morning check links cover this.
- Notifications.
- Other trips.

## 13. Still open

1. **The farm's exact address:** ask the host, then type it into Trip details. It's also in the checklist.
2. **My Maps layers:** one file with 5 layers, or 5 files. Tested in milestone 3.
3. **The bed for the night of 26 Dec:** still unbooked; it's in the checklist.
4. **Your trip-split page** still says the stay is 23–26 Dec. That page is not part of this app.
