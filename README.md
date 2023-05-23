# Mobility Client

## CI/CD

-  This repo gets built and hosted on [cloudflare](https://dash.cloudflare.com) with each `main` push.

-  A github action automatically merges any open PRs (pull request), thanks to `Merge Schedule`. It is recommended to save the reply `/schedule` for easy use.

-  The `/schedule` reply must be in the PR description otherwise the workflow won't recognize it.

-  The PR gets merged at 20:00:00UTC. This timing can be changed in the workflow, by editting the `- cron: ` line, in the [auto-merger-pr.yml](/.github/workflows/auto-merger-pr.yml) file.

## Key Notes

-  Style is divided into 3 breakpoints: mobile `300-767 px`, tablet `768 - 1099 px`, and anything bigger `1100 - Infinity px`. When designing, keep those points in mind.

-  02/11/22: Yaron doesn't want to see any shekel sign in the app ( `₪` )

-  `localstorage` capacity can and will be reached. It is fundamental to the continuation of the development that the storage solution be based instead on `IndexedDB` (or anything better that current web standard can support, other best practice, etc...).

-  Angular 15 update - needs to revise input disable, as the check is changed.

-  Server `datetime` format is not ISO. String is written as current system machine time (ex: `2023-05-01 15:49:54.443` is taken literal. A `new Date().toISOString()` would produce `2023-05-01T12:49:54.443Z` (3 hour difference, due to timezone) )

## Links

-  [Figma Design and Layouts](https://www.figma.com/file/YPzZDhRUkNfLIKrzilm7uD/Mobility?node-id=711-0&t=ra08PwM4JJRmOzo0-0)

-  [Cloudflare Page](https://dash.cloudflare.com/f8d269011e595a6accc50a86f0b7d021/pages/view/mobility-client)

-  [Mobility Dashboard](https://dashbord.mobilityltd.net/)

-  [AWS S3](https://s3.console.aws.amazon.com/s3/buckets?region=us-east-2)

-  [Excel Parameters](https://mobilityis-my.sharepoint.com/:x:/g/personal/ron_mobility-ltd_com/EX1HTf0IcIZHkH0XA_7dEokB3cnZjjFXF5ujSSV31x9gaQ?e=5cBeRe)
