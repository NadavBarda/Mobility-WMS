import { TestBed } from '@angular/core/testing';

import { ExchangeWarehouseService } from './exchange-warehouse.service';

describe('ExchangeWarehouseService', () => {
  let service: ExchangeWarehouseService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ExchangeWarehouseService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
