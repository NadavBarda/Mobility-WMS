import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApexGraphDemosComponent } from './apex-graph-demos.component';

describe('ApexGraphDemosComponent', () => {
  let component: ApexGraphDemosComponent;
  let fixture: ComponentFixture<ApexGraphDemosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApexGraphDemosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApexGraphDemosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
