import { ToNormalNumberPipe } from './to-normal-number.pipe';

describe('ToNormalNumberPipe', () => {

  const pipe = new ToNormalNumberPipe();

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return the right number', () => {
    expect(pipe.transform(1_000)).toEqual('1000');
    expect(pipe.transform(1_000.5673)).toEqual('1000.57');
  });

  it('should return the right number with vat', () => {
    expect(pipe.transform(1_000, 17)).toEqual('1170');
    expect(pipe.transform(1_000.5673, 17)).toEqual('1170.66');
  });
});
