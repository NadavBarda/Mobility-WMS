import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReflectingArrowComponent } from './reflecting-arrow.component';

describe('ReflectingArrowComponent', () => {
  let component: ReflectingArrowComponent;
  let fixture: ComponentFixture<ReflectingArrowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReflectingArrowComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReflectingArrowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
