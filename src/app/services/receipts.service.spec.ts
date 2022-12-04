import { ReceiptsService } from './receipts.service';

describe('ReceiptsService', () => {
  let service: ReceiptsService;
  let httpClientSpy:any
  let storeServiceSpy:any

  beforeEach(() => {

    service = new ReceiptsService(httpClientSpy,storeServiceSpy)
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
