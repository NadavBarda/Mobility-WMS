// .husky/bump-app-version.js
const fs = require('fs');
const path = require('path');
const execSync = require('child_process').execSync;

const storeServicePath = path.join(__dirname, 'src', 'app', 'services', 'store.service.ts');

// Check if we're on the 'master' branch and a merge is in progress
const branchName = execSync('git rev-parse --abbrev-ref HEAD').toString().trim();
const mergeInProgress = fs.existsSync(path.join('.git', 'MERGE_HEAD'));

if (branchName === 'master' && mergeInProgress) {
	const data = fs.readFileSync(storeServicePath, 'utf-8');

	const versionMatch = data.match(/VersionNumber = 'V(\d+\.\d+)';/);
	if (versionMatch) {
		const oldVersion = parseFloat(versionMatch[1]);
		const newVersion = 'V' + (oldVersion + 0.1).toFixed(1);

		const result = data.replace(/(VersionNumber = ')V\d+\.\d+(';)/, `$1${newVersion}$2`);

		fs.writeFileSync(filePath, result, 'utf8');
	}
} else {
	console.log('Skipping bumping version number, not on master branch or no merge in progress.');
}
