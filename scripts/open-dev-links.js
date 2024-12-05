import open from 'open';

const todosLink = 'https://to-do.office.com/tasks/AAMkADM5MmYyZWFlLTRlNDItNDljNC1iMjUxLWEyYTRiMjIyNDFiNwAuAAAAAABiy84zS-mXQpvgGzNqAojKAQBe8h3JQfmOQoq2uONmQVd5AAACv3_NAAA=';
const dashboardLink = 'https://dashbord.mobilityltd.net/';
const openChrome = url => open(url, { app: { name: 'chrome' } });

await openChrome(dashboardLink);
await openChrome(todosLink);
