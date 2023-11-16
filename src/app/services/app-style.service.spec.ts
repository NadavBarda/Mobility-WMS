import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { AppStyleService } from './app-style.service';

describe('AppStyleService', () => {
	let service: AppStyleService;

	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [HttpClientTestingModule], // add this line
		});
		service = TestBed.inject(AppStyleService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
