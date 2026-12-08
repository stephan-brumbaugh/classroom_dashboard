# Classroom Dashboard

A classroom display for your daily agenda, lesson links, presentations, current time, class countdown, and timer. Connect your own Google Sheet to display the right class and activities throughout the day.

You do not need GitHub, a coding account, or software-development tools to use the included single-file version.

## Choose how you want to use it

| Option | What you need | Best for |
| --- | --- | --- |
| Open a file on your computer | `Classroom_Dashboard.html` and a browser | Teachers who cannot use GitHub or install software |
| Use a school-hosted website | A copy of the `docs` folder uploaded by your school’s IT team | Access from several devices using one web address |
| Host on GitHub Pages | A GitHub account and repository | Teachers who want to publish their own copy online |

All three options use the same dashboard interface. The local-file version bundles its own code and styles; it does not load those from GitHub or an external software library.

## Option 1: Open the dashboard directly from your computer

1. Download and extract this package.
2. Find **Classroom_Dashboard.html** in the extracted folder.
3. Double-click it to open it in your browser. If it opens in a text editor, right-click it and choose **Open with**, then choose your browser.
4. Open **Dashboard setup**, paste your published schedule CSV link, and choose **Save & load schedule**. See the Google Sheets steps below.
5. Bookmark the file or create a desktop shortcut. Keep it in the same location if you want the browser to remember its settings.

Only the HTML file is needed to run this version. You can copy it to another computer without copying the source-code folders. Open the downloaded file in a browser, rather than an email attachment preview.

### Does this work without internet?

The dashboard interface, clock, timer, built-in alert sounds, and sample agenda are included in the file. **Live Google Sheets schedules, Google Slides, online videos, and online music still require internet access.** The dashboard does not download those services or save a complete schedule for offline use.

A locally opened file is also subject to the browser’s and school’s security settings. A school policy may block online content from local files. If the dashboard opens but cannot load your published schedule or embedded presentation, use a school-hosted copy or ask IT to approve access. Do not disable browser security.

### Will it remember my settings?

The dashboard attempts to save your schedule link and display settings in that browser. Browser handling of locally opened files varies, so persistence is not guaranteed. Moving or renaming the HTML file, using a different browser, clearing browsing data, or using a private window may mean reconnecting your sheet.

If persistent storage is blocked, the dashboard can still use settings for the current session. Custom audio uploads also depend on browser storage support. You may need to select them again on another computer.

## Connect your own Google Sheet

1. Create a Google Sheet with the columns shown below. You can import **public/sample-schedule.csv** as a starting point.
2. Add one row per class/time slot. Use dates as `YYYY-MM-DD` and times in 24-hour `HH:MM` format.
3. Choose **File → Share → Publish to web** in Google Sheets.
4. Select only your schedule tab, choose **Comma-separated values (.csv)**, and publish it.
5. Copy the published CSV link. Paste it into **Dashboard setup → Published CSV link**, then select **Save & load schedule**.

Use the published CSV link, not the normal spreadsheet editing link. Your school may restrict publishing; if the option is unavailable, ask IT what is permitted.

**Publish classroom display information only.** A published schedule is readable by anyone with its link. Do not include student names, grades, confidential meeting details, or other private records.

The dashboard reads your sheet; it does not edit it. Each browser needs its own setup. Sharing the HTML file does not share your browser settings, custom sounds, or spreadsheet editing access.

### Schedule columns

The minimum useful columns are `date`, `course`, `start`, `end`, and `agenda`. Other columns can be left blank. Extra columns in an existing schedule can stay.

| Column | What to enter |
| --- | --- |
| date | `YYYY-MM-DD`; use `TODAY` only for a reusable sample/testing row |
| course | Class name |
| start / end | 24-hour times, such as `07:40` and `09:00` |
| message | Scrolling message across the top |
| agenda | Items separated by ` | `; prefix a subitem with `>` |
| contentLinks | Labeled lesson links: `Slideshow: https://... | Video: https://...` |
| contentUrl | Link to display by default in Daily Content |
| musicUrl | Playlist link for the music button |
| countdownLabel | Caption for a special-date countdown |
| countdownDate | Countdown date as `YYYY-MM-DD` |
| weekType | Optional Friday rotation override: `purple`, `white`, or `no-school` |

Example agenda: `Open your project | Complete today’s task | Save and clean up`.

This version selects schedule rows using **America/Chicago**. Set your display computer to the same timezone so its displayed clock matches schedule selection. Teachers in other timezones should have the source adjusted and rebuilt; see the technical section.

## Everyday controls

- **Daily Content:** displays the main lesson link. Without one, it displays the agenda at large scale. Use **View Agenda** to bring up the agenda during a presentation.
- **Lesson materials:** choose another linked resource to display.
- **Previous/next controls:** preview other scheduled time slots. Choose **Now** to return to automatic selection.
- **Sidebar:** click the small triangle or its gray gutter to collapse or reopen the left column. It also collapses automatically when the window becomes narrow.
- **Dashboard setup:** adjust text sizes and select/test the five-minute warning and timer-completion sounds.
- **Audio:** click the page once after opening it so your browser can enable alert sounds.

Google Drive links are converted to preview links; Slides and supported YouTube links use embedded players. Files still need appropriate sharing permissions. Your browser, school policy, or the content provider may prevent embedding even when a separate tab works. Use **Open separately** when necessary. The music button opens your playlist separately.

## Option 2: Ask your school to host it

Give your IT team the **docs** folder and ask them to serve its contents as a static website over HTTPS. The folder already contains the built website; no Node.js installation, server-side application, database, or GitHub connection is needed to serve it.

Open the address IT provides and connect your schedule through Dashboard setup. Google services and embedded resources still need to be allowed by your school.

## Option 3: Publish on GitHub Pages

Use this option only if GitHub is available to you.

1. Create a GitHub repository, for example `classroom-dashboard`.
2. Upload the extracted package’s contents to the repository root. Keep the **docs** folder intact; do not upload only the ZIP or place everything inside another parent folder.
3. Open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, choose **main**, then choose **/docs**. Save.
4. Wait for deployment and open the website address shown in Pages settings.
5. Connect your published schedule CSV in Dashboard setup.

The usual project address is `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`. GitHub Free supports Pages in public repositories. Your organization may have additional restrictions.

### Optional: build and publish source changes automatically

The package includes `.github/workflows/pages.yml`. To use it, upload all source files, including the hidden `.github` folder and `package-lock.json`; choose **GitHub Actions** in Pages settings. Run **Deploy classroom dashboard** from the Actions tab, or push a change to `main`.

Choose either branch-based publication or Actions. If your default branch is not named `main`, update the workflow accordingly.

## What to share with another teacher

For direct computer use, share **Classroom_Dashboard.html** and this README. For hosting or customization, share the whole package. No live classroom schedule or Google credentials are included. Teachers connect their own published sheet.

Email/Calendar automations are separate from this website and are not included. Running or hosting the dashboard does not create those automations.

## Technical notes for IT or anyone editing the source

Teachers using the included HTML file or prebuilt site can skip this section.

- `Classroom_Dashboard.html`: self-contained, direct-open version
- `docs/`: prebuilt static website
- `src/`: complete React/TypeScript source and styles
- `public/sample-schedule.csv`: example schedule
- `.github/workflows/pages.yml`: optional GitHub Pages workflow
- `scripts/build-standalone.mjs`: creates the single-file version

To develop, install Node.js 22.13 or later and run:

```sh
npm ci
npm run dev
```

To rebuild and check both versions:

```sh
npm test
```

The build updates `docs/` and `Classroom_Dashboard.html`. If using branch-based Pages hosting, commit the rebuilt `docs` folder after source changes. The Actions workflow rebuilds automatically.

To use a timezone other than America/Chicago, replace the two `America/Chicago` strings in `src/Dashboard.tsx` and rebuild. Settings for a local file and a hosted address are separate.

## Reference information

- GitHub Pages setup: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- GitHub Pages workflows: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- Browser storage and local-file limitations: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
