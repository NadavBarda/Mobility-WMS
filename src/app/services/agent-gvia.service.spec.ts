import { TestBed } from '@angular/core/testing';

import { AgentGviaService } from './agent-gvia.service';

describe('AgentGviaService', () => {
  let service: AgentGviaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AgentGviaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
