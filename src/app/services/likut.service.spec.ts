import { TestBed } from '@angular/core/testing';

import { LikutService } from './likut.service';

describe('LikutService', () => {
  let service: LikutService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LikutService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
