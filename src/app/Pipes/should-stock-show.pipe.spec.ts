import { ShouldStockShowPipe } from './should-stock-show.pipe';

describe('ShouldStockShowPipe - handle view logic for stock in products page', () => {

  const pipe = new ShouldStockShowPipe();

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  describe('productBrowser', () => {
    it('should return true if BelowStock is 1 or 6', () => {
      expect(pipe.transform(1, '3', 'productBrowser')).toEqual(true);
      expect(pipe.transform(6, '4', 'productBrowser', true)).toEqual(true);
    })

    it('should return true if BelowStock is 0 and HideStock is 0', () => {
      expect(pipe.transform(0, '0', 'productBrowser')).toEqual(true);
    })

    it('should return false if BelowStock is 0 and HideStock is 1, 2, 3 or 4', () => {
      expect(pipe.transform(0, '1', 'productBrowser')).toEqual(false);
      expect(pipe.transform(0, '2', 'productBrowser')).toEqual(false);
      expect(pipe.transform(0, '3', 'productBrowser')).toEqual(false);
      expect(pipe.transform(0, '4', 'productBrowser')).toEqual(false);
    })

  });

  describe('productPopup', () => {
    it('should return true if BelowStock is 1 or 6', () => {
      expect(pipe.transform(1, '3', 'productPopup')).toEqual(true);
      expect(pipe.transform(6, '4', 'productPopup', true)).toEqual(true);
    })

    it('should return true if BelowStock is 0 and HideStock is 0', () => {
      expect(pipe.transform(0, '0', 'productPopup')).toEqual(true);
    })

    it('should return false if BelowStock is 0 and HideStock is 1, 3 or 4', () => {
      expect(pipe.transform(0, '1', 'productPopup')).toEqual(false);
      expect(pipe.transform(0, '3', 'productPopup')).toEqual(false);
      expect(pipe.transform(0, '4', 'productPopup')).toEqual(false);
    })
  });

  describe('StockToggle1', () => {

    it('should return true if BelowStock is 3 and showMlay is false', () => {
      expect(pipe.transform(3, '3', 'StockToggle1',false)).toEqual(true);
    })

    it('should return false if BelowStock is 3 and showMlay is true', () => {
      expect(pipe.transform(3, '3', 'StockToggle1',true)).toEqual(false);
    })

    it('should return true if BelowStock is 0 and HideStock is 3 or 4 and showMlay is false', () => {
      expect(pipe.transform(0, '3', 'StockToggle1',false)).toEqual(true);
      expect(pipe.transform(0, '4', 'StockToggle1',false)).toEqual(true);
    })

    it('should return false if BelowStock is 0 and HideStock is 3 or 4 and showMlay is true', () => {
      expect(pipe.transform(0, '3', 'StockToggle1',true)).toEqual(false);
      expect(pipe.transform(0, '4', 'StockToggle1',true)).toEqual(false);
    })

  })

  describe('StockToggle2', () => {

      it('should return true if BelowStock is 3 and showMlay is true', () => {
        expect(pipe.transform(3, '3', 'StockToggle2',true)).toEqual(true);
      })

      it('should return false if BelowStock is 3 and showMlay is false', () => {
        expect(pipe.transform(3, '3', 'StockToggle2',false)).toEqual(false);
      })

      it('should return true if BelowStock is 0 and HideStock is 3 or 4 and showMlay is true', () => {
        expect(pipe.transform(0, '3', 'StockToggle2',true)).toEqual(true);
        expect(pipe.transform(0, '4', 'StockToggle2',true)).toEqual(true);
      })

      it('should return false if BelowStock is 0 and HideStock is 3 or 4 and showMlay is false', () => {
        expect(pipe.transform(0, '3', 'StockToggle2',false)).toEqual(false);
        expect(pipe.transform(0, '4', 'StockToggle2',false)).toEqual(false);
      })

    })

    describe('BelowStock', () => {
      it('should return false if BelowStock is 2, 4 or 5', () => {
        expect(pipe.transform(2, '3', 'productBrowser')).toEqual(false);
        expect(pipe.transform(4, '3', 'productPopup')).toEqual(false);
        expect(pipe.transform(5, '3', 'StockToggle1')).toEqual(false);
      })
    })



});
