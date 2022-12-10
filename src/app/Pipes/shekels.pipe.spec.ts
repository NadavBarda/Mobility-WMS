import { ShekelsPipe } from './shekels.pipe';

describe('ShekelsPipe - transform number or string to NIS', () => {
  const pipe = new ShekelsPipe();


  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return the correct shekel value', () => {
    expect(pipe.transform(0)).toContain('₪');
    expect(pipe.transform('99999')).toContain('₪');
  });

  it('should return the same value, if the value cant be converted to a number', () => {
    expect(pipe.transform('a')).toEqual('a');
  });

  it('should add VAT if given a vat value', () => {
    expect(pipe.transform(100, 17)).toContain('₪');
    expect(pipe.transform(100, 17)).toContain('117');
  });

  it('should not add VAT if given a vat value of 0', () => {
    expect(pipe.transform(100, 0)).toContain('₪');
    expect(pipe.transform(100, 0)).toContain('100');
  });
});
