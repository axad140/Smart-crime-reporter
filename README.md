# Smart Crime Reporter

A multi-page crime reporting web application: anonymous reporting, geolocation
tagging, evidence upload, case tracking, staff case management, and a
crime-trend insights dashboard.

## Pages

| File              | Purpose                                              |
|--------------------|-------------------------------------------------------|
| `index.html`       | Home page, live stats, recent activity               |
| `report.html`      | Anonymous incident report form                       |
| `track.html`       | Look up a case by case ID or tracking code            |
| `dashboard.html`   | Staff case-management board (filter, search, advance status) |
| `insights.html`    | Crime trend charts and pattern-based analysis         |

## How it works

- Pure HTML/CSS/JavaScript &mdash; no build step, no server required.
- Data (reports) is stored in the browser's `localStorage`, shared across all
  pages on the same browser/device. Demo data is auto-generated the first
  time you open the site.
- `insights.html` uses [Chart.js](https://www.chartjs.org/) (loaded from a
  CDN) for the category and trend charts &mdash; requires an internet
  connection to load that one script.
- The "AI-driven crime trend analysis" is a transparent, rules-based
  statistics engine (category counts, a 14-day trend delta, most-frequent
  area) computed in `js/app.js` &mdash; not a trained machine learning model.
  If your project brief requires a real ML component, that would need to be
  added as a separate backend service.

## Running it

Because it's a static site, you can just open `index.html` directly in a
browser. If your browser blocks `localStorage` for files opened via
`file://`, serve it locally instead:

```bash
# from inside the project folder
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

## Limitations to know about (for your report/demo)

- **No backend / database.** All data lives in one browser's `localStorage`
  and is not shared between different users or devices. For a real
  multi-user system you'd need a backend (e.g. Node/Express + MongoDB or
  PostgreSQL) and a proper file-storage service for evidence uploads.
- **No authentication.** The staff dashboard has no login &mdash; anyone who
  opens `dashboard.html` can see and update cases. A production version
  would need staff accounts and access control.
- **Evidence files are not actually stored** &mdash; only their file name and
  size are recorded, to keep the demo self-contained without a file server.
