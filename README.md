# Classroom Dashboard

A self-hosted copy of the Classroom Dashboard, prepared for GitHub Pages. It includes the current dashboard interface: agenda, lesson materials, daily content/large agenda, current time, class countdown, timer, alert sounds, font-size controls, schedule navigation, and collapsible sidebar.

## Fastest setup: no terminal needed

1. Create a GitHub repository (for example, `classroom-dashboard`). A public repository can use GitHub Pages on GitHub Free.
2. Extract the ZIP. Upload **the contents** of this folder to the repository's root. Keep the `docs` folder intact. Do not upload the ZIP itself or a parent folder around everything.
3. In the repository, go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, choose **main**, and choose **/docs**. Save.
4. When GitHub finishes deployment, open the website link shown in that Pages settings screen. The usual project URL is `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.
5. Open **Dashboard setup**, paste your published schedule CSV URL, and choose **Save & load schedule**.

The `docs` folder is a prebuilt copy, so GitHub does not need to build it for the branch-based method. Upload it including `assets`, `favicon.svg`, `sample-schedule.csv`, and `.nojekyll`.

## Automatic deployment when changing source

The included `.github/workflows/pages.yml` builds and deploys pushes to `main`.

1. Upload all source files, including the hidden `.github` folder and `package-lock.json`.
2. In **Settings → Pages → Build and deployment**, select **GitHub Actions** instead of Deploy from a branch.
3. In **Actions → Deploy classroom dashboard**, choose **Run workflow**, or push a change to `main`.
4. Open the deployment URL after the workflow succeeds.

Use one publishing method at a time. If your default branch has a different name, change `branches: [main]` in the workflow. Organization policies may require an administrator to enable Pages or Actions.

## Connect a Google Sheet

Use a sheet you intend to make readable by visitors. In Google Sheets, choose **File → Share → Publish to web**, select only the schedule tab, choose **Comma-separated values (.csv)**, and copy the published link. Paste the link in Dashboard setup on each display/browser.

Publishing CSV content makes that tab accessible to anyone with its link. Keep student names, grades, private meetings, and other confidential information out of it. The GitHub package contains no live classroom schedule, Google credentials, or original hosting credentials.

Each visitor can connect their own schedule. Connecting a sheet and adjusting sizes/sounds saves those settings in that browser; it does not configure every visitor's browser. The original live site’s settings and custom sounds do not transfer to the new address. No Google sign-in is needed to read a published CSV. This website reads the sheet; it does not edit it.

For a quick test, use `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/sample-schedule.csv` in Dashboard setup. The sample contains a `TODAY` class covering the whole day.

### Supported CSV columns

The minimum useful columns are `date`, `course`, `start`, `end`, and `agenda`. Other columns can be empty. Extra columns in an existing dashboard spreadsheet can remain.

| Column | Format |
| --- | --- |
| date | `YYYY-MM-DD`, or `TODAY` for testing |
| course | Class label |
| start / end | 24-hour `HH:MM`, for example `07:40` / `09:00` |
| message | Scrolling header message |
| agenda | Items separated by ` | `; prefix an item with `>` for a subitem |
| contentLinks | `Slideshow: https://... | Video: https://...` |
| contentUrl | Default Daily Content URL |
| musicUrl | Playlist URL opened by the music button |
| countdownLabel | Countdown caption |
| countdownDate | `YYYY-MM-DD` |
| weekType | Optional Friday rotation override: `purple`, `white`, or `no-school` |

The source retains America/Chicago for schedule selection; the displayed clock/date use the device timezone. Keep classroom devices set to the same timezone. To use another region, update the two `America/Chicago` strings in `src/Dashboard.tsx` and rebuild. This preserves the original scheduling behavior.

### Embedded content and audio

Google Drive links are converted to preview URLs and Google Slides/YouTube links use embedded players. Sharing restrictions, organizational policy, cookies, or a provider's embedding rules may still prevent in-page playback. Use the existing Open separately control when needed. Playlist music still opens through the existing YouTube Music button.

Click once on the dashboard to enable audio. Uploaded alert sounds are stored in that browser. The five-minute and timer-completion alerts have independent selectors and Test buttons.

## Development

Install Node.js 22.13 or later, then run:

```sh
npm ci
npm run dev
```

Build and verify:

```sh
npm test
```

`npm run build` writes the deployable site to `docs`. For branch-based publishing, commit the rebuilt `docs` folder after source changes. For Actions publishing, the workflow rebuilds it automatically. You may also serve the contents of `docs` from another static HTTPS host.

## What is included

- `docs/`: prebuilt static website for direct publishing
- `src/`: complete React/TypeScript dashboard source and styles
- `.github/workflows/pages.yml`: optional build and deployment workflow
- `public/sample-schedule.csv`: blank-resource example schedule
- `package-lock.json`: pinned dependency installation
- `tests/`: checks for nested repository paths, older panel CSS fallbacks, and original-account data exclusion

This export removes the original Sites/Cloudflare server wrapper. The dashboard page and stylesheet are retained from source commit `afbc7729af0ac0bdaf299268159eab3e863b9eaa`. No original live-site code or spreadsheet data was changed. Gmail/Calendar automations from ChatGPT are separate services and are not part of this static website.

## References

- GitHub Pages setup: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- GitHub Pages workflows: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
