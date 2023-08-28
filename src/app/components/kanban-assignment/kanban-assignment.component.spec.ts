import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KanbanAssignmentComponent } from './kanban-assignment.component';

describe('KanbanAssignmentComponent', () => {
  let component: KanbanAssignmentComponent;
  let fixture: ComponentFixture<KanbanAssignmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ KanbanAssignmentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KanbanAssignmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
