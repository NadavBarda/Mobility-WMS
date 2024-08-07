// const fs = require('fs');
// const path = require('path');
import fs from 'fs';
import path from 'path';

const directory = path.join(process.cwd(), 'src', 'app', 'development_mocks');

fs.readdir(directory, (err, files) => {
	if (err) {
		console.error(`Error reading directory: ${err}`);
		process.exit(1);
	}

	files.forEach(file => {
		const filePath = path.join(directory, file);
		fs.writeFile(filePath, '{}', err => {
			if (err) {
				console.error(`Error writing file: ${err}`);
				process.exit(1);
			}
		});
	});
});
