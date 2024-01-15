import 'dotenv/config';

import { exec } from 'child_process';

const postmanPATH = process.env.POSTMAN_FILEPATH || process.argv[2] || 'postman';

const command = `"${postmanPATH}"`;

exec(command, (error, stdout, stderr) => {
	if (error) {
		console.log(`error: ${error.message}`);
		return;
	}
	if (stderr) {
		console.log(`stderr: ${stderr}`);
		return;
	}
	console.log(`Postman: ${stdout.split('\n').filter(line => /ok\b/.test(line.toLowerCase()))}`);
	process.emit(0);
});
