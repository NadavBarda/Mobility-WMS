import { TestBed } from '@angular/core/testing';

import { ScrollBoosterService } from './scroll-booster.service';

describe('ScrollBoosterService', () => {
  let service: ScrollBoosterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ScrollBoosterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
