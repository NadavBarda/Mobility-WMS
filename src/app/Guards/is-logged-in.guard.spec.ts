import { IsReceiptNotSavedGuard } from './is-receipt-not-saved.guard';

describe('IsLoggedInGuard', () => {
  let guard: IsReceiptNotSavedGuard;
  let receiptServiceSpy: any;

  beforeEach(() => {
    guard = new IsReceiptNotSavedGuard(receiptServiceSpy)
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});

