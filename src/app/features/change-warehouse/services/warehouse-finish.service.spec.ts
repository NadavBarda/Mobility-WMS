import { TestBed } from '@angular/core/testing';

import { WarehouseFinishService } from './warehouse-finish.service';

describe('WarehouseFinishService', () => {
  let service: WarehouseFinishService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WarehouseFinishService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
