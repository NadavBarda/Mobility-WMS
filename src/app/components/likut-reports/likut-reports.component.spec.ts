import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutReportsComponent } from './likut-reports.component';

describe('LikutReportsComponent', () => {
  let component: LikutReportsComponent;
  let fixture: ComponentFixture<LikutReportsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LikutReportsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LikutReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
