import { DisplayAmountLeftToPayPipe } from './display-amount-left-to-pay.pipe';

describe('DisplayAmountLeftToPayPipe - return digit string amount to display', () => {
  let pipe: DisplayAmountLeftToPayPipe;

  beforeAll(() => {
    pipe = new DisplayAmountLeftToPayPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  describe('writing a new cheque', () => {
    it('should return the sum of the amount left to pay, minus the cheque amount value entered in the input element', () => {
      expect(pipe.transform(1000, 500, false, 500)).toBe(500);
      expect(pipe.transform(0, 100, false, 500)).toBe(-100);
    });
  });

  describe('editting an existing cheque', () => {
    it('should consider the original amount while returning a value', () => {
      expect(pipe.transform(1000, 500, true, 500)).toBe(1000);
      expect(pipe.transform(0, 100, true, 500)).toBe(400);
    });
  });
});
