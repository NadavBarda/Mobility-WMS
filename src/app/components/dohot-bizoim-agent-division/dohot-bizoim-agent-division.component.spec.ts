import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotBizoimAgentDivisionComponent } from './dohot-bizoim-agent-division.component';

describe('DohotBizoimAgentDivisionComponent', () => {
  let component: DohotBizoimAgentDivisionComponent;
  let fixture: ComponentFixture<DohotBizoimAgentDivisionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DohotBizoimAgentDivisionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DohotBizoimAgentDivisionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
