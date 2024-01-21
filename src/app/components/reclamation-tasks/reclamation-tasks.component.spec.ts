import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReclamationTasksComponent } from './reclamation-tasks.component';

describe('ReclamationTasksComponent', () => {
  let component: ReclamationTasksComponent;
  let fixture: ComponentFixture<ReclamationTasksComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReclamationTasksComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReclamationTasksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
