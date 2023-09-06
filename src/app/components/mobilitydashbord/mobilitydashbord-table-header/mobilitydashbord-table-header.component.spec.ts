import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobilitydashbordTableHeaderComponent } from './mobilitydashbord-table-header.component';

describe('MobilitydashbordTableHeaderComponent', () => {
  let component: MobilitydashbordTableHeaderComponent;
  let fixture: ComponentFixture<MobilitydashbordTableHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MobilitydashbordTableHeaderComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MobilitydashbordTableHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
