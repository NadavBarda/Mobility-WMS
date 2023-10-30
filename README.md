# Mobility Client

## CI/CD

-  This repo gets built and hosted on [cloudflare](https://dash.cloudflare.com) with each `main` push.
-  A github action automatically merges any open PRs (pull request), thanks to `Merge Schedule`. There's a script in the `package.json` file to open a new PR. Be sure to include your github token for it to work.
-  The `/schedule` reply must be in the PR description otherwise the workflow won't recognize it.
-  The PR gets merged at 20:00:00UTC. This timing can be changed in the workflow, by editting the `- cron: ` line, in the [auto-merger-pr.yml](/.github/workflows/auto-merger-pr.yml) file.

### Authentication

-  Keep your [github token](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) in a `.env` file in the root directory. Content should be the following (replace `password` and `token` with relevant info):

```
GUY_SERVER_PASSWORD = password
GITHUB_REPO = 'Mobility-Client'
GITHUB_TOKEN = 'token'
```

## Key Notes

### Style Guides

-  Breakpoints are as follows, keep them when designing new UI (all in `px`):

   | Device  |  Low Range  |  End Range  |
   | ------- | :---------: | :---------: |
   | Mobile  |     300     |  767 / 768  |
   | Tablet  |  768 / 769  | 1099 / 1100 |
   | Desktop | 1100 / 1101 |     ...     |

-  Main font is `Arimo`.
-  Main color is `#f65944`, and accessed through css variable `var(--main-color)` (gets overriden with parameters coming in from `webclient.mobilityltd.net`, like `MainColor`).
-  02/11/22: Yaron doesn't want to see any shekel sign in the app ( `₪` )

### App Behavior

-  Angular 15 update - `[attr.disable]="..."` not working. Disable `FormControl` with `.disable()`;
-  Server `datetime` format is not ISO. String is written as current system machine time (ex: `2023-05-01 15:49:54.443` is taken literal. A `new Date().toISOString()` would produce `2023-05-01T12:49:54.443Z` (3 hour difference, due to timezone) ). Use [`translateDateForSQLServer` or `translateDateForWebISO`](/src/app/Utility/functions.ts)

### TODOs

-  Backwards compatibility **must** be maintained:
   -  **Exact** behavior is _unclear_, so make changes very slowly and methodically (_variable === `null`, might behave differently when `undefined`, etc..._)
   -  When using new syntax / methods, keep in mind some users are still using older hardware without ES8/9 support.

#### Storage

-  Current storage solution is based on `localstorage`, by compressing a JSON string using [`lz-string`](https://www.npmjs.com/package/lz-string).
-  `localstorage` capacity can and will be reached. A non-blocking storage solution should be implemented instead, app-wide. Options include IDB (`IndexedDB`) - an IDB solution is currently implemented for TruckDistribution in Likut module (using [`dexie`](https://dexie.org/)).

#### Split into modules / components

-  Divide main app into modules / independant components. Load only relevant code.
-  Split big files into smaller, adjustable components. Reuse same components across app.

#### Tests

- E2E tests should be written. Since much of the app's behavior is unclear, this must be handled with care.
- Unit tests should be written.

#### User Authentication
- Users should be limited to 1 login (but should still be able to use app offline, and use from different devices).
- 

## Links

-  [Figma Design and Layouts](https://www.figma.com/file/YPzZDhRUkNfLIKrzilm7uD/Mobility?node-id=711-0&t=ra08PwM4JJRmOzo0-0)

-  [Cloudflare Page](https://dash.cloudflare.com/f8d269011e595a6accc50a86f0b7d021/pages/view/mobility-client)

-  [Mobility Dashboard](https://dashbord.mobilityltd.net/)

-  [AWS S3](https://s3.console.aws.amazon.com/s3/buckets?region=us-east-2)

-  [Excel Parameters](https://mobilityis-my.sharepoint.com/:x:/g/personal/ron_mobility-ltd_com/EX1HTf0IcIZHkH0XA_7dEokB3cnZjjFXF5ujSSV31x9gaQ?e=5cBeRe)

-  [Arimo Font](https://fonts.google.com/specimen/Arimo)
