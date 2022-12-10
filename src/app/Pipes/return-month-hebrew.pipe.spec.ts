import { ReturnMonthHebrewPipe } from './return-month-hebrew.pipe';

describe('ReturnMonthHebrewPipe - transform number to hebrew month name', () => {
  const pipe = new ReturnMonthHebrewPipe();

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return the correct month', () => {

    expect(pipe.transform(0)).toEqual('ינואר');
    expect(pipe.transform(1)).toEqual('פברואר');
    expect(pipe.transform(2)).toEqual('מרץ');
    expect(pipe.transform(3)).toEqual('אפריל');
    expect(pipe.transform(4)).toEqual('מאי');
    expect(pipe.transform(5)).toEqual('יוני');
    expect(pipe.transform(6)).toEqual('יולי');
    expect(pipe.transform(7)).toEqual('אוגוסט');
    expect(pipe.transform(8)).toEqual('ספטמבר');
    expect(pipe.transform(9)).toEqual('אוקטובר');
    expect(pipe.transform(10)).toEqual('נובמבר');
    expect(pipe.transform(11)).toEqual('דצמבר');
    expect(pipe.transform(12)).toEqual(null);

  });


  it('should return null if the value doesnt get converted to a number', () => {
    expect(pipe.transform('a')).toEqual(null);
  });

});
