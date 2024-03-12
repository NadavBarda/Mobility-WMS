import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-search-input',
  template: `
          <div class="client-details__block" style="    padding: 20px;
    border-bottom: 1px solid #E8E8E8;
    background-color: #FFFFFF;position:sticky;top:0; z-index:2">
						<div class="row justify-align-center" style="min-height: 104px">
							<mat-form-field dir="rtl" style="text-align:right; scale:1.6">
								<mat-label>חיפוש</mat-label>
								<input matInput dir="rtl" placeholder="חיפוש" [formControl]="searchControl" />
								<button mat-icon-button matSuffix [ngClass]="{'visible':searchControl.value}" 
									(click)="searchControl.reset()">
									<mat-icon color="error">cancel</mat-icon>
								</button>
							</mat-form-field>
						</div>
					</div>
          `,
  styles: [`
    button{
      opacity:0;
      transition: opacity 0.2s ease-out;

      &.visible{
        opacity:1;
        transition: opacity 0.1s ease-in-out;
      }
    }
  `]
})
export class SearchInputComponent implements OnInit {


  constructor() { }


  searchControl = new FormControl('', { nonNullable: true });
  // searchValueChanges = new EventEmitter<Observable<string>>();

  get valueChanges(): Observable<string> {
    return this.searchControl.valueChanges;
  }
  ngOnInit(): void {
    // this.searchValueChanges.emit(this.searchControl.valueChanges);
  }

}
