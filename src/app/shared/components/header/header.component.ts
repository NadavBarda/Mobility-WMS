import { Component, EventEmitter, inject, Output, OnDestroy } from '@angular/core';
import { StoreService } from '@services/store.service';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TextService } from '@services/text.service';
import { NgClass } from '@angular/common';
import { RouterModule } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  standalone: true,
  imports: [NgClass, ReactiveFormsModule, RouterModule],
})
export class HeaderComponent implements OnDestroy {
  public _ss = inject(StoreService);
  public _text = inject(TextService);
  private _fb = inject(FormBuilder);

  @Output() readonly search = new EventEmitter<string>();

  form = this._fb.nonNullable.group({
    searchText: [''],
  });

  private destroy$ = new Subject<void>();

  constructor() {
    this.form.controls.searchText.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((value) => this.search.emit(value));
  }

  clearSearch() {
    this.form.controls.searchText.setValue('');
  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
