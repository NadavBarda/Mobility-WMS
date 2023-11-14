import { TaskTextVisibilityPipe } from './task-text-visibility.pipe';

describe('TaskTextVisibilityPipe', () => {
	let pipe: TaskTextVisibilityPipe;

	beforeEach(() => {
		pipe = new TaskTextVisibilityPipe();
	});

	it('should create an instance', () => {
		expect(pipe).toBeTruthy();
	});

	it('should return true for mekabel with taskStatus 1, 2, or 5', () => {
		expect(pipe.transform('1', 'mekabel')).toBeTruthy();
		expect(pipe.transform('2', 'mekabel')).toBeTruthy();
		expect(pipe.transform('5', 'mekabel')).toBeTruthy();
	});

	it('should return true for melaket and melaketm with taskStatus 1, 2, or 6', () => {
		expect(pipe.transform('1', 'melaket')).toBeTruthy();
		expect(pipe.transform('2', 'melaket')).toBeTruthy();
		expect(pipe.transform('6', 'melaket')).toBeTruthy();
		expect(pipe.transform('1', 'melaketm')).toBeTruthy();
		expect(pipe.transform('2', 'melaketm')).toBeTruthy();
		expect(pipe.transform('6', 'melaketm')).toBeTruthy();
	});

	it('should return true for checker and checkerm with taskStatus 2 or 6', () => {
		expect(pipe.transform('2', 'checker')).toBeTruthy();
		expect(pipe.transform('6', 'checker')).toBeTruthy();
		expect(pipe.transform('2', 'checkerm')).toBeTruthy();
		expect(pipe.transform('6', 'checkerm')).toBeTruthy();
	});

	it('should return true for loadingmanager, maamis, nahag, nahagmaamis, and podmanager with taskStatus 1', () => {
		expect(pipe.transform('1', 'loadingmanager')).toBeTruthy();
		expect(pipe.transform('1', 'maamis')).toBeTruthy();
		expect(pipe.transform('1', 'nahag')).toBeTruthy();
		expect(pipe.transform('1', 'nahagmaamis')).toBeTruthy();
		expect(pipe.transform('1', 'podmanager')).toBeTruthy();
	});

	it('should return false for all other cases', () => {
		expect(pipe.transform('3', 'mekabel')).toBeFalsy();
		expect(pipe.transform('4', 'melaket')).toBeFalsy();
		expect(pipe.transform('5', 'checker')).toBeFalsy();
		expect(pipe.transform('1', undefined)).toBeFalsy();
	});
});
