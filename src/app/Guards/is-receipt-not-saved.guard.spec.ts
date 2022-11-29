import { TestBed } from '@angular/core/testing';

import { IsReceiptNotSavedGuard } from './is-receipt-not-saved.guard';

describe('IsReceiptNotSavedGuard', () => {
  let guard: IsReceiptNotSavedGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(IsReceiptNotSavedGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
