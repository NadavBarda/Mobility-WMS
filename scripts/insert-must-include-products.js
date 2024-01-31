//@ts-check

/*

	{ name: 'clientid', sqltype: sql.NVarChar },
	{ name: 'agent', sqltype: sql.NVarChar },
	{ name: 'doctype', sqltype: sql.Int },
	{ name: 'JSON', sqltype: sql.NVarChar },
*/
const json = {
	clientid: '6404',
	agent: '10',
	doctype: 0,
	JSON: JSON.stringify({
		productsA: ['8435495805106'],
		productsB: ['841058005285'],
		operator: 'gtTotal',
		action: 'stop',
		quantity: 5,
	}),
};

const endpoint = 'http://localhost:1000/mobil/products/must-include-products/2';
const method = 'PATCH';
const headers = {
	'Content-Type': 'application/json',
	Accept: 'application/json',
};

const options = {
	method,
	headers,
};

// console.log({ object: JSON.stringify(json) });
// process.exit(0);

(async () => {
	try {
		const response = await fetch(endpoint, { ...options, body: JSON.stringify(json) });
		if (!response.ok) throw new Error(response.statusText);

		const data = await response.json();

		console.log(data);
	} catch (err) {
		console.error(err);
	}
})();
