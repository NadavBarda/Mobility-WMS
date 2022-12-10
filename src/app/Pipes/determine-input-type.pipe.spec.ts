import { DetermineInputTypePipe } from './determine-input-type.pipe';

describe('DetermineInputTypePipe - return input type string', () => {
  const pipe: DetermineInputTypePipe = new DetermineInputTypePipe();

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  describe('specificVersion is "1"', () => {
    // Rallyance version
    it('should always return type "number"', () => {
      expect(pipe.transform('Barcode', '1', '1')).toBe('number');
      expect(pipe.transform('Code', '2', '1')).toBe('number');
      expect(pipe.transform('Name', '3', '1')).toBe('number');
      expect(pipe.transform('', '0', '1')).toBe('number');
    });
  });

  describe('"Barcode" is selected', () => {
    it('should return type "number", if CustomerInformation.InputBarcodeNumeric are either "1" or "3"', () => {
      expect(pipe.transform('Barcode', '1')).toBe('number');
      expect(pipe.transform('Barcode', '3')).toBe('number');
    });

    it('should return "text" for everything else', () => {
      expect(pipe.transform('Barcode', '0')).toBe('text');
      expect(pipe.transform('Barcode', '2')).toBe('text');
    });
  });

  describe('"Code" is selected', () => {
    it('should return type "number", if CustomerInformation.InputBarcodeNumeric are either "2" or "3"', () => {
      expect(pipe.transform('Code', '2')).toBe('number');
      expect(pipe.transform('Code', '3')).toBe('number');
    });

    it('should return "text" for everything else', () => {
      expect(pipe.transform('Code', '0')).toBe('text');
      expect(pipe.transform('Code', '1')).toBe('text');
    });
  });

  describe('Other values are selected', () => {
    it('should return "text"', () => {
      expect(pipe.transform('', '0')).toBe('text');
      expect(pipe.transform('', '1')).toBe('text');
      expect(pipe.transform('', '2')).toBe('text');
      expect(pipe.transform('', '3')).toBe('text');

      expect(pipe.transform('Name', '0')).toBe('text');
      expect(pipe.transform('Name', '1')).toBe('text');
      expect(pipe.transform('Name', '2')).toBe('text');
      expect(pipe.transform('Name', '3')).toBe('text');
    });
  });
});
