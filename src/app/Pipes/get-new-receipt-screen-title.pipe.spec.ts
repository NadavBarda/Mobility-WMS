import { GetNewReceiptScreenTitlePipe } from './get-new-receipt-screen-title.pipe';

describe('GetNewReceiptScreenTitlePipe', () => {
  let pipe: GetNewReceiptScreenTitlePipe = new GetNewReceiptScreenTitlePipe();
  const clientName = 'המקום של איציק';

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  describe('return the right titles', () => {
    it('for the first screen', () => {
      expect(pipe.transform(true, clientName, false)).toBe(
        'בצע קבלה - ' + clientName
      );
    });
    it('for creating a new cheque', () => {
      expect(pipe.transform(false, clientName, false)).toBe('המחאה חדשה');
    });
    it('for editting an existing cheque', () => {
      expect(pipe.transform(false, clientName, true)).toBe('עריכת המחאה');
    });
  });
});
