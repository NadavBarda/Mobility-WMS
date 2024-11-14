export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'ValidationError';
	}
}

export class DuplicationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'DuplicationError';
	}
}
