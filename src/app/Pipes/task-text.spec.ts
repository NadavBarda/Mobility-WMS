// FILEPATH: /e:/WORK/Mobility/Mobility Client/src/app/Pipes/task-text.pipe.spec.ts

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LikutKabalaStatus } from '../Interfaces/likut';
import { LikutService } from '../services/likut.service';
import { StoreService } from '../services/store.service';
import { TextService } from '../services/text.service';
import { TaskTextPipe } from './task-text.pipe';

describe('TaskTextPipe', () => {
	let pipe: TaskTextPipe;
	let likutService: LikutService;
	let storeService: StoreService;
	let textService: TextService;

	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [HttpClientTestingModule],
			providers: [StoreService, TextService],
		});
		storeService = TestBed.inject(StoreService);
		textService = TestBed.inject(TextService);
		likutService = new LikutService(storeService, textService);
		pipe = new TaskTextPipe(likutService);
	});

	it('should transform "truck-distribution" type correctly', () => {
		expect(pipe.transform('0', 'truck-distribution')).toBe('ממתין לשיוך');
		expect(pipe.transform('1', 'truck-distribution')).toBe('בוצע');
		expect(pipe.transform('2', 'truck-distribution')).toBe('אושר');
	});

	it('should transform "truck-loading" type correctly', () => {
		expect(pipe.transform('0', 'truck-loading')).toBe('ממתין לשיוך');
		expect(pipe.transform('1', 'truck-loading')).toBe('הועמס');
		expect(pipe.transform('2', 'truck-loading')).toBe('אושר');
	});

	it('should transform "likut" type correctly with isMekabel', () => {
		likutService.likutAdminTypes['mekabel'] = true;
		expect(likutService.isMekabel).toBe(true);
		// Assuming _likut.isMekabel is true
		expect(pipe.transform('0', 'likut')).toBe('ממתין לקבלה');
		expect(pipe.transform('1', 'likut')).toBe('התקבל');
		expect(pipe.transform('2', 'likut')).toBe('התקבל');
		expect(pipe.transform('5', 'likut')).toBe('בוטל');
	});

	it('should transform "likut" types correctly', () => {
		expect(pipe.transform('0', 'likut')).toBe('ממתין לשיוך');
		expect(pipe.transform('1', 'likut')).toBe('ממתין לליקוט');
		expect(pipe.transform('2', 'likut')).toBe('לוקט');
		expect(pipe.transform('3', 'likut')).toBe('אושר');
		expect(pipe.transform('4', 'likut')).toBe('טופל');
		expect(pipe.transform('6', 'likut')).toBe('בוטל');
	});
});
