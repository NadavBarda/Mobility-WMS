//@ts-check
import path from 'node:path';
import { exec } from 'node:child_process';
import 'dotenv/config';
import fs from 'node:fs/promises';

const { filename, angularOutDirectory, command } = resolveInitialParameters();

await handleDelete();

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
});

// functions

async function deleteOldZip() {
	try {
		await fs.rm(path.join(angularOutDirectory, filename));

		return true;
	} catch (err) {
		return false;
	}
}

/**
 * @returns {boolean}
 */
function resolveAssets() {
	return process.argv.some(arg => arg === '--partial' || arg === '-p');
}

async function handleDelete() {
	const result = await deleteOldZip();

	console.log('Delete:', result ? 'success' : 'failure');
}

function resolveInitialParameters() {
	const shouldNotIncludeAssets = resolveAssets();
	const filename = resolveFilename(shouldNotIncludeAssets);

	const angularOutDirectory = path.join(process.cwd(), '..', 'dist');

	const zipPATH = process.env.SEVEN_ZIP || process.argv[3] || '7z';
	const command = resolveCommandToExecute(zipPATH, shouldNotIncludeAssets, angularOutDirectory, filename);
	return { filename, angularOutDirectory, command };
}

/**
 * @param {boolean} shouldNotIncludeAssets
 * @returns {'client-noassets.zip' | 'client-withassets.zip'}
 */
function resolveFilename(shouldNotIncludeAssets) {
	if (shouldNotIncludeAssets) {
		return 'client-noassets.zip';
	}

	return 'client-withassets.zip';
}

/**
 * @param {string} zipPath
 * @param {boolean} shouldNotIncludeAssets
 * @param {string} angularOutDirectory
 * @param {string} filename
 * @returns {string}
 */
function resolveCommandToExecute(zipPath, shouldNotIncludeAssets, angularOutDirectory, filename) {
	return `"${zipPath}" a -tzip ${shouldNotIncludeAssets ? '' : '-r'} "${path.join(angularOutDirectory, filename)}" "${path.join(angularOutDirectory, 'client', '*.*')}"`;
}
