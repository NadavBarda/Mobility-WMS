const start = performance.now();
process.stdout.write('Uploading new test version to webclient.mobilityltd.net:3000 ..');

const i = setInterval(() => {
	process.stdout.write('.');
}, 1500);

const request = require('request');
const fs = require('fs');
const options = {
	method: 'POST',
	url: 'https://webclient.mobilityltd.net:3000/mobil/get-test-version?pass=LDWO0WOd9uAgsZ6CIz4uJXV1z3v5dfbiO3f2Nan9QWJGG4n7Hmu1',
	headers: {},
	formData: {
		'': {
			value: fs.createReadStream('E:/WORK/Mobility/Mobility Client/dist/client-withassets.zip'),
			options: {
				filename: 'E:/WORK/Mobility/Mobility Client/dist/client-withassets.zip',
				contentType: null,
			},
		},
	},
	rejectUnauthorized: false,
};
request(options, function (error, response) {
	clearInterval(i);
	if (error) throw new Error(error);
	process.stdout.clearLine();
	process.stdout.cursorTo(0);
	process.stdout.write(`Upload and overwrite took ${Intl.NumberFormat('he-il', { maximumFractionDigits: 2 }).format((performance.now() - start) / 1000)} seconds.\n`);
	process.stdout.write('Updated test app successfully!\n');
	process.exit(0);
});
