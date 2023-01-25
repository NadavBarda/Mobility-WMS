import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupSalesAllComponent } from './group-sales-all.component';

describe('GroupSalesAllComponent', () => {
  let component: GroupSalesAllComponent;
  let fixture: ComponentFixture<GroupSalesAllComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GroupSalesAllComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroupSalesAllComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
