import { DisplayAmountLeftToPayPipe } from './display-amount-left-to-pay.pipe';

describe('DisplayAmountLeftToPayPipe', () => {
  let pipe:DisplayAmountLeftToPayPipe

  beforeAll(()=>{
    pipe = new DisplayAmountLeftToPayPipe();
  })

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });
});
