import { CalOptions, HebrewCalendar, Location } from '@hebcal/core';
import { Time } from '../services/util.service';

export function normalizeNumber(input: unknown): number {
	let morphedInput = Number(input);

	morphedInput = morphNumberToHardLimit(morphedInput, 'lower');
	morphedInput = morphNumberToHardLimit(morphedInput, 'upper');

	return isNaN(morphedInput) ? 0 : morphedInput;
}

function morphNumberToHardLimit(input: number, mode: 'upper' | 'lower', min = 0, max = 100): number {
	if (mode === 'upper') {
		return Math.min(input, max);
	}
	if (mode === 'lower') {
		return Math.max(input, min);
	}

	return 0;
}

export function isItHebrewNewYear() {

	const lastMonth = new Date();
	lastMonth.setMonth(new Date().getMonth() - 1);
	const nextMonth = new Date();
	nextMonth.setMonth(new Date().getMonth() + 1)

	const options: CalOptions = {
		year: new Date().getFullYear(),
		location: Location.lookup('Tel Aviv'),
		il: true,
		start: lastMonth,
		end: nextMonth,

	};
	const events = HebrewCalendar.calendar(options);

	for (const ev of events) {
		const hd = ev.getDate();
		const holidayDate = hd.greg();
		const holiday = ev.render('en')

		if (holiday.includes('Rosh Hashana') && !holiday.includes('Behemot')) {
			const now = new Date().getTime();
			const { week } = Time;
			const holidayTime = holidayDate.getTime()
			if (holidayTime >= now - week && now <= holidayTime + week) {
				return true
			}
		}
	}

	return false
}