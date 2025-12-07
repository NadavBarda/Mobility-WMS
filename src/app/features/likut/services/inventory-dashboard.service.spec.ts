import { TestBed } from '@angular/core/testing';

import { InventoryDashboardService } from './inventory-dashboard.service';

describe('InventoryDashboardService', () => {
  let service: InventoryDashboardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(InventoryDashboardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
