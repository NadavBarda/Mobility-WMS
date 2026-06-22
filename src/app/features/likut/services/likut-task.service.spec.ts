import { TestBed } from '@angular/core/testing';

import { LikutTaskService } from './likut-task.service';

describe('LikutTaskService', () => {
  let service: LikutTaskService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LikutTaskService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
