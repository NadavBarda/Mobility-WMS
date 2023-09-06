import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobilitydashbordFilterBoxComponent } from './mobilitydashbord-filter-box.component';

describe('MobilitydashbordFilterBoxComponent', () => {
  let component: MobilitydashbordFilterBoxComponent;
  let fixture: ComponentFixture<MobilitydashbordFilterBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MobilitydashbordFilterBoxComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MobilitydashbordFilterBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
