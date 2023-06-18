import { TestBed } from '@angular/core/testing';

import { EmptyOpenLikutGuard } from './empty-open-likut.guard';

describe('EmptyOpenLikutGuard', () => {
  let guard: EmptyOpenLikutGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(EmptyOpenLikutGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
