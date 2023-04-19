const request = require('request');
const fs = require('fs');
const options = {
	'method': 'POST',
	'url': 'https://webclient.mobilityltd.net:3000/mobil/get-test-version?pass=LDWO0WOd9uAgsZ6CIz4uJXV1z3v5dfbiO3f2Nan9QWJGG4n7Hmu1',
	'headers': {
	},
	formData: {
		'': {
			'value': fs.createReadStream('E:/WORK/Mobility/Mobility Client/dist/client-withassets.zip'),
			'options': {
				'filename': 'E:/WORK/Mobility/Mobility Client/dist/client-withassets.zip',
				'contentType': null
			}
		}
	},
	'rejectUnauthorized': false
};
request(options, function (error, response) {
	if (error) throw new Error(error);
	console.log('Updated test app successfully!');
	process.exit(0)
});