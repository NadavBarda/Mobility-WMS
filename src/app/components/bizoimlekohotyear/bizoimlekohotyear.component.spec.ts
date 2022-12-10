import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BizoimlekohotyearComponent } from './bizoimlekohotyear.component';

describe('BizoimlekohotyearComponent', () => {
  let component: BizoimlekohotyearComponent;
  let fixture: ComponentFixture<BizoimlekohotyearComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BizoimlekohotyearComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BizoimlekohotyearComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
