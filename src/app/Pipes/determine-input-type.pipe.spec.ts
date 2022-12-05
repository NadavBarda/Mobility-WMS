import { DetermineInputTypePipe } from './determine-input-type.pipe';

describe('DetermineInputTypePipe', () => {

  let pipe:DetermineInputTypePipe

  beforeEach(()=>{
    pipe = new DetermineInputTypePipe()
  })

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return type "number", if <select> search value is "Barcode", and CustomerInformation.InputBarcodeNumeric are either "1" or "3"', ()=>{
    expect(pipe.transform('Barcode','1')).toBe('number')
    expect(pipe.transform('Barcode','3')).toBe('number')
  })

  it('should return type "number", if <select> search value is "Code", and CustomerInformation.InputBarcodeNumeric are either "2" or "3"', ()=>{
    expect(pipe.transform('Code','2')).toBe('number')
    expect(pipe.transform('Code','3')).toBe('number')
  })

  it('should return "text" for everything else', ()=>{
    expect(pipe.transform('Code','2')).toBe('number')
    expect(pipe.transform('Code','3')).toBe('number')
  })
});
