import { TestBed } from '@angular/core/testing';

import { CanEnterProductsPageGuard } from './can-enter-page.guard';

describe('CanEnterProductsPageGuard', () => {
	let guard: CanEnterProductsPageGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(CanEnterProductsPageGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
