import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchPreferenceComponent } from './search-preference.component';

describe('SearchPreferenceComponent', () => {
  let component: SearchPreferenceComponent;
  let fixture: ComponentFixture<SearchPreferenceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SearchPreferenceComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SearchPreferenceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
