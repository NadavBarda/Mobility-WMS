import { TestBed } from '@angular/core/testing';

import { DohotBizoimSalesService } from './dohot-bizoim-sales.service';

describe('DohotBizoimSalesService', () => {
  let service: DohotBizoimSalesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DohotBizoimSalesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
