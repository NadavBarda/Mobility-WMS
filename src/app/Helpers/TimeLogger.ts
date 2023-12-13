import { formatNumberToMaxPrecision } from '../Utility/functions';

export default class TimeLogger {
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
		console.log(`Time for ${this.identifier}: ${formatNumberToMaxPrecision(this.time / 1000)} seconds`);
	}
}
