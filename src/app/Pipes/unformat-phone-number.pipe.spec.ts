import { UnformatPhoneNumberPipe } from './unformat-phone-number.pipe';

describe('UnformatPhoneNumberPipe', () => {

  const pipe = new UnformatPhoneNumberPipe();

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return undefined if value is null', () => {
    expect(pipe.transform(null)).toBeUndefined();
  });

  it('should return the right number', () => {
    expect(pipe.transform('052-1234567')).toBe('972521234567');
    expect(pipe.transform('052 1234567 אחמד')).toBe('972521234567');
  });
});
