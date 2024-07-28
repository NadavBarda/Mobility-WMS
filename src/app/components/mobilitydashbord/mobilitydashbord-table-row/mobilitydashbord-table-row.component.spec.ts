import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobilitydashbordTableRowComponent } from './mobilitydashbord-table-row.component';

describe('MobilitydashbordTableRowComponent', () => {
  let component: MobilitydashbordTableRowComponent;
  let fixture: ComponentFixture<MobilitydashbordTableRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MobilitydashbordTableRowComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MobilitydashbordTableRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
