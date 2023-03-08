# Mobility Client

## CI/CD

- This repo gets built and hosted on [cloudflare](https://dash.cloudflare.com) with each `main` push.

- A github action automatically merges any open PRs (pull request), thanks to `Merge Schedule`. It is recommended to save the reply `/schedule 2023-XX-XXT20:00:00.000Z`, otherwise it won't work.

- The `/schedule` reply must be in the PR description otherwise the workflow won't recognize it.

- If you can find a way to automate the comment (or maybe add a `pre-production` branch, and commit to it instead of `develop`), it can save having to worry about the process. Unfortunately, I couldn't adjust to the working culture and keep developing this process, as the management didn't see the importance of it.

## Key Notes

- 02/11/22: Yaron doesn't want to see any shekel sign in the app ( `₪` )

- `localstorage` capacity can and will be reached. It is fundamental to the continuation of the development that the storage solution be based instead on `IndexedDB`.

- Angular 15 update - needs to revise input disable, as the check is changed.


## Links

- [Figma Design and Layouts](https://www.figma.com/file/YPzZDhRUkNfLIKrzilm7uD/Mobility?node-id=711-0&t=ra08PwM4JJRmOzo0-0)

- [Cloudflare Page](https://dash.cloudflare.com/f8d269011e595a6accc50a86f0b7d021/pages/view/mobility-client)

- [Mobility Dashboard](https://dashbord.mobilityltd.net/)

- [AWS S3](https://s3.console.aws.amazon.com/s3/buckets?region=us-east-2)

- [Excel Parameters](https://mobilityis-my.sharepoint.com/:x:/g/personal/ron_mobility-ltd_com/EX1HTf0IcIZHkH0XA_7dEokB3cnZjjFXF5ujSSV31x9gaQ?e=5cBeRe)