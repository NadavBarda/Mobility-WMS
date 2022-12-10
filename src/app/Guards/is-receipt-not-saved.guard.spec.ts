// import { TestBed } from '@angular/core/testing';

import { IsReceiptNotSavedGuard } from './is-receipt-not-saved.guard';

describe('IsReceiptNotSavedGuard', () => {
  let guard: IsReceiptNotSavedGuard;
  let receiptServiceSpy: any;

  beforeEach(() => {
    guard = new IsReceiptNotSavedGuard(receiptServiceSpy);
  });

  xit('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
