import open from 'open';

const todosLink = 'https://to-do.office.com/tasks/l-1ioakgtanmf';
const dashboardLink = 'https://dashbord.mobilityltd.net/';

await open(dashboardLink);
await open(todosLink);
