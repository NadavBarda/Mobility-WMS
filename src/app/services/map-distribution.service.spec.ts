import { TestBed } from '@angular/core/testing';

import { MapDistributionService } from './map-distribution.service';

describe('MapDistributionService', () => {
  let service: MapDistributionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MapDistributionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
