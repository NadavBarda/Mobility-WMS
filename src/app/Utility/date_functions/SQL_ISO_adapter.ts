import { Time } from '../constants';

export function translateDateForSQLServer(date?: Date | string) {
	return translateDate(date || new Date(), 'toSQL');
}

export function translateDateForWebISO(date?: Date | string) {
	return translateDate(date || new Date(), 'fromSQL');
}

export function translateDate(date: Date | string, mode: 'fromSQL' | 'toSQL'): Date {
	if (typeof date === 'string') {
		date = new Date(date);
	}

	if (mode === 'fromSQL') {
		return new Date(new Date(date).getTime() + new Date(date).getTimezoneOffset() * Time.minuteInMilliseconds);
	}

	if (mode === 'toSQL') {
		return new Date(new Date(date).getTime() - new Date(date).getTimezoneOffset() * Time.minuteInMilliseconds);
	}

	return new Date(date);
}
