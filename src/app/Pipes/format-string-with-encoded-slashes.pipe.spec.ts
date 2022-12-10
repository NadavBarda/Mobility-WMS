import { FormatStringWithEncodedSlashesPipe } from './format-string-with-encoded-slashes.pipe';

describe('FormatStringWithEncodedSlashesPipe - encode troublesome url characters', () => {
  let pipe: FormatStringWithEncodedSlashesPipe;

  beforeAll(() => {
    pipe = new FormatStringWithEncodedSlashesPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should only modify slashes', () => {
    expect(pipe.transform('C:\\rt//55')).toBe('C:%5Crt%2F%2F55');
  });

  it('should not modify anything if no slashes are present', () => {
    expect(pipe.transform('rt55')).toBe('rt55');
  });
});
