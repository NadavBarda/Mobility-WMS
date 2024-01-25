import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YaadGviaReportComponent } from './yaad-gvia-report.component';

describe('YaadGviaReportComponent', () => {
  let component: YaadGviaReportComponent;
  let fixture: ComponentFixture<YaadGviaReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ YaadGviaReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(YaadGviaReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
