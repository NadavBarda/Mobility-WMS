import { TestBed } from '@angular/core/testing';

import { BottomPopupService } from './bottom-popup.service';

describe('BottomPopupService', () => {
  let service: BottomPopupService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BottomPopupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
