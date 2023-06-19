import { TestBed } from '@angular/core/testing';

import { CantExitLikutGuard } from './cant-exit-likut.guard';

describe('CantExitLikutGuard', () => {
  let guard: CantExitLikutGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(CantExitLikutGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
