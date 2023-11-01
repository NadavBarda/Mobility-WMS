require('dotenv').config();
const path = require('path');
const { exec } = require('child_process');

const withoutAssets = process.argv.find(arg => arg === '--partial' || arg === '-p');

const file = `client-${withoutAssets ? 'no' : 'with'}assets.zip`;
const zipPATH = process.env.SEVEN_ZIP || process.argv[3] || '7z';
const distDir = path.join(__dirname, '..', 'dist');

if (process.argv.find(arg => arg === '-d' || arg === '--delete')) {
	const result = deleteOldZip();

	console.log('Delete:', result ? 'success' : 'failure');
}

const command = `"${zipPATH}" a -tzip ${withoutAssets ? '' : '-r'} "${path.join(distDir, file)}" "${path.join(distDir, 'client', '*.*')}"`;

exec(command, (error, stdout, stderr) => {
	if (error) {
		console.log(`error: ${error.message}`);
		return;
	}
	if (stderr) {
		console.log(`stderr: ${stderr}`);
		return;
	}
	console.log(`7z Compressing: ${stdout.split('\n').filter(line => /ok\b/.test(line.toLowerCase()))}`);
	process.emit(0);
});

async function deleteOldZip() {
	try {
		const fs = require('node:fs/promises');

		await fs.rm(path.join(distDir, file));

		return true;
	} catch (err) {
		return false;
	}
}
