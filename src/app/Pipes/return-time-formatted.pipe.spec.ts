import { ReturnTimeFormattedPipe } from './return-time-formatted.pipe';

describe('ReturnTimeFormattedPipe - return an israeli time format', () => {

  const pipe = new ReturnTimeFormattedPipe();

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return the correct time', () => {
    expect(pipe.transform('2020-01-01T00:00:00')).toEqual('22:00:00');
  });

  it('should return an empty string if the value isnt valid date', () => {
    expect(pipe.transform('abc')).toEqual('');
  });

});
