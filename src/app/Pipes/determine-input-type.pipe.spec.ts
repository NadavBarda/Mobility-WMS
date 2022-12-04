import { DetermineInputTypePipe } from './determine-input-type.pipe';

describe('DetermineInputTypePipe', () => {
  it('create an instance', () => {
    const pipe = new DetermineInputTypePipe();
    expect(pipe).toBeTruthy();
  });

  test('it should return "number" on search option 1 or 3, with barcode selected', ()=>{
    const pipe = new DetermineInputTypePipe();

    expect(pipe.transform('Barcode','1')).toBe('number')
  })
});
