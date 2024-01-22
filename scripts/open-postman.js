import 'dotenv/config';

import { exec } from 'child_process';

const postmanPATH = process.env.POSTMAN_FILEPATH || process.argv[2] || 'postman';

const command = `start "${postmanPATH}"`;

exec(command, (error, stdout, stderr) => {
	if (error) {
		console.log(`error: ${error.message}`);
		return;
	}
	if (stderr) {
		console.log(`stderr: ${stderr}`);
		return;
	}
});
