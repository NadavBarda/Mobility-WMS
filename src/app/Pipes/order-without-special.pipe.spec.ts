import { OrderWithoutSpecialPipe } from './order-without-special.pipe';

describe('OrderWithoutSpecialPipe', () => {
  it('create an instance', () => {
    const pipe = new OrderWithoutSpecialPipe();
    expect(pipe).toBeTruthy();
  });
});
