import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KanbanAssignmentPopupComponent } from './kanban-assignment-popup.component';

describe('KanbanAssignmentPopupComponent', () => {
  let component: KanbanAssignmentPopupComponent;
  let fixture: ComponentFixture<KanbanAssignmentPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ KanbanAssignmentPopupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KanbanAssignmentPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
