import 'dotenv/config';
import { spawn } from 'child_process';

const postmanPATH = process.env.POSTMAN_FILEPATH || process.argv[2] || 'postman';

const command = `start "" "${postmanPATH}"`;

const child = spawn(command, { shell: true, detached: true, stdio: 'ignore' });

child.unref();
