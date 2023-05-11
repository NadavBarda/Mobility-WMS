const request = require('request'),
	fs = require('fs'),
	path = require('path'),
	start = performance.now(),
	file = path.join(__dirname,'..', 'dist', process.argv[2] || 'client-withassets.zip');

process.stdout.write('Uploading new test version to test.mobilityltd.net..');

const i = setInterval(() => {
	process.stdout.write('.');
}, 1500);

// if (!environment) {
// 	process.stdout.clearLine();
// 	process.stdout.cursorTo(0);
// 	console.log('no password in env');
// 	process.exit(0)
// }

const options = {
	method: 'POST',
	url: 'https://webclient.mobilityltd.net:3000/mobil/get-test-version?pass=LDWO0WOd9uAgsZ6CIz4uJXV1z3v5dfbiO3f2Nan9QWJGG4n7Hmu1',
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
	clearInterval(i);
	process.stdout.clearLine();
	process.stdout.cursorTo(0);
	if (error) {
		console.log(error);
		throw new Error(error.name);
	}
	process.stdout.write(`Upload and overwrite took ${Intl.NumberFormat('he-il', { maximumFractionDigits: 2 }).format((performance.now() - start) / 1000)} seconds.\n`);
	process.stdout.write('Updated test app successfully!\n');
	process.exit(0);
});
