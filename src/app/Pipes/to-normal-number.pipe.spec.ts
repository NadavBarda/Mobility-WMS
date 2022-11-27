import { ToNormalNumberPipe } from './to-normal-number.pipe';

describe('ToNormalNumberPipe', () => {
  it('create an instance', () => {
    const pipe = new ToNormalNumberPipe();
    expect(pipe).toBeTruthy();
  });
});
