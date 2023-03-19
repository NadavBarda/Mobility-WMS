export default async (AgentID: string, CompanyNumber: string, company: number, action: number) => {
	// Convert date to UTC YYYYMMDD format
	const date = new Date();
	const dateStr = date.getUTCFullYear().toString() + (date.getUTCMonth() + 1).toString().padStart(2, '0') + date.getUTCDate().toString().padStart(2, '0');

	// Combine variables into a single string
	const inputStr = AgentID + CompanyNumber + company.toString() + dateStr + action;

	// Calculate a hash value using SHA-256 algorithm
	const msgUint8 = new TextEncoder().encode(inputStr);
	const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
	const hashArray = Array.from(new Uint8Array(hashBuffer));
	const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

	// Extract first 6 digits from the hash value
	const pin = parseInt(hashHex.substr(0, 4), 16);

	// Return the pin as a string with leading zeros
	return pin.toString().padStart(6, '0');
}