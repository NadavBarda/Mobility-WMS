import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KanbanAssignmentNewTaskPopupComponent } from './kanban-assignment-new-task-popup.component';

describe('KanbanAssignmentNewTaskPopupComponent', () => {
  let component: KanbanAssignmentNewTaskPopupComponent;
  let fixture: ComponentFixture<KanbanAssignmentNewTaskPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ KanbanAssignmentNewTaskPopupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KanbanAssignmentNewTaskPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
