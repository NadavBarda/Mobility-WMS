require('dotenv').config();
const request = require('request'),
	fs = require('fs'),
	path = require('path'),
	start = performance.now(),
	file = path.join(__dirname, '..', 'dist', process.argv[2] || 'client-withassets.zip');

process.stdout.write('Uploading new test version to test.mobilityltd.net..');

const i = setInterval(() => {
	process.stdout.write('.');
}, 1500);

const postRequestPassword = process.env.GUY_SERVER_PASSWORD || process.env.GUY_SERVER_INDEX_PASS || process.env.PASS;

if (!postRequestPassword) {
	clearIntervalAndCleanOutput();
	throw new Error('No password detected in environment variables');
}

const options = {
	method: 'POST',
	url: 'https://webclient.mobilityltd.net:3000/mobil/get-test-version?pass=' + postRequestPassword,
	headers: {},
	formData: {
		'': {
			value: fs.createReadStream(file),
			options: {
				filename: file,
				contentType: null,
			},
		},
	},
	rejectUnauthorized: false,
};
request(options, function (error, response) {
	clearIntervalAndCleanOutput();
	if (error) {
		console.log(error);
		throw new Error(error.name);
	}
	if (response.statusCode === 400) {
		console.log('something failed', response.body);
		process.exit(1);
	}
	process.stdout.write(`Upload and overwrite took ${Intl.NumberFormat('he-il', { maximumFractionDigits: 2 }).format((performance.now() - start) / 1000)} seconds.\n`);
	process.stdout.write('Updated test app successfully!\n');
	process.exit(0);
});

function clearIntervalAndCleanOutput() {
	clearInterval(i);
	process.stdout.clearLine();
	process.stdout.cursorTo(0);
}
