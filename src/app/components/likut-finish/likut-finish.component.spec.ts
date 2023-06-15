import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutFinishComponent } from './likut-finish.component';

describe('LikutFinishComponent', () => {
  let component: LikutFinishComponent;
  let fixture: ComponentFixture<LikutFinishComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LikutFinishComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LikutFinishComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
