import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgentSalesProductsQuantitiesDatesComponent } from './agent-sales-products-quantities-dates.component';

describe('AgentSalesProductsQuantitiesDatesComponent', () => {
  let component: AgentSalesProductsQuantitiesDatesComponent;
  let fixture: ComponentFixture<AgentSalesProductsQuantitiesDatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AgentSalesProductsQuantitiesDatesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AgentSalesProductsQuantitiesDatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
