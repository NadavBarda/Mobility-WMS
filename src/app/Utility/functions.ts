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
