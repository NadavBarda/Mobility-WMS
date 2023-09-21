//@ts-check
require('dotenv').config();

const options = {
	owner: 'RonStrauss',
	repo: 'Mobility-Client',
	token: process.env.GITHUB_TOKEN,
	base: 'master',
	head: 'develop',
	description: '/schedule',
};

if (!options.token) {
	console.error('Please set the environment variable: GITHUB_TOKEN');
	process.exit(1);
}

async function openPullRequest() {
	const { owner, base, description, head, repo, token } = options;
	const url = `https://api.github.com/repos/${owner}/${repo}/pulls`;

	const response = await fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${token}`,
		},
		body: JSON.stringify({
			title: 'PR From Script',
			base,
			head,
			body: description,
		}),
	});

	const prData = await response.json();

	if (!response.ok) {
		console.log('fetch failed');
		console.log(prData);
		process.exit(1);
	}

	const prNumber = prData.number;

	console.log(`Pull Request created successfully!`, 'Link: https://github.com/RonStrauss/Mobility-Client/pull/' + prNumber);
}

openPullRequest();
