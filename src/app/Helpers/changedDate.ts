export default class ChangedDate extends Date {
	constructor() {
		super();
	}

	getChangedTime() {
		const d = new Date();
		d.setHours(0);
		d.setHours(-5);
		return d;
	}
}

export class TimeLogger {
	private start: number;
	private end: number;
	private time: number;
	private identifier: string;

	constructor(identifier?: string) {
		this.identifier = identifier || 'task';
	}

	startTimer() {
		this.start = Date.now();
	}

	endTimer() {
		this.end = Date.now();
		this.time = this.end - this.start;
		this.logTime();
	}

	logTime() {
		console.log(`Time for ${this.identifier}: ${this.time}ms`);
	}
}
