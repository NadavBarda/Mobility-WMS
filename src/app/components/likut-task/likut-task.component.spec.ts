import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutTaskComponent } from './likut-task.component';

describe('LikutTaskComponent', () => {
  let component: LikutTaskComponent;
  let fixture: ComponentFixture<LikutTaskComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LikutTaskComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LikutTaskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
