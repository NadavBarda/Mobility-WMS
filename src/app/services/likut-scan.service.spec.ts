import { TestBed } from '@angular/core/testing';

import { LikutScanService } from './likut-scan.service';

describe('LikutScanService', () => {
  let service: LikutScanService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LikutScanService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
