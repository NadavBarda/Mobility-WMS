import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobilitydashbordComponent } from './mobilitydashbord.component';

describe('MobilitydashbordComponent', () => {
  let component: MobilitydashbordComponent;
  let fixture: ComponentFixture<MobilitydashbordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MobilitydashbordComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MobilitydashbordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
