import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientWalkOrderComponent } from './client-walk-order.component';

describe('ClientWalkOrderComponent', () => {
  let component: ClientWalkOrderComponent;
  let fixture: ComponentFixture<ClientWalkOrderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClientWalkOrderComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientWalkOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
