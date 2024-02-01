//@ts-check

const json = {
	clientid: '6404',
	agent: '10',
	doctype: 0,
	JSON: JSON.stringify({
		productsA: ['8435495805106'],
		productsB: ['841058005285'],
		operator: 'gtTotal',
		action: 'alert',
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
