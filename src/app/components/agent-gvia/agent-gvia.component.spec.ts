import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgentGviaComponent } from './agent-gvia.component';

describe('AgentGviaComponent', () => {
  let component: AgentGviaComponent;
  let fixture: ComponentFixture<AgentGviaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AgentGviaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AgentGviaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
