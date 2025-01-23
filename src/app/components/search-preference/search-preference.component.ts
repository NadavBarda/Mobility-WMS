import { Component, EventEmitter, inject, OnDestroy, OnInit, Output } from '@angular/core';
import { FormControl } from '@angular/forms';
import { delay, Observable, of, Subject, takeUntil } from 'rxjs';
import { BottomPopupService } from 'src/app/services/bottom-popup.service';
import { StorageService, TLS_KEYS } from 'src/app/services/storage.service';
import { StoreService } from 'src/app/services/store.service';

export type SearchPreferenceChoice = 'default' | 'rememberLast' | 'startFrom';
export type SearchOptions = '' | 'Name' | 'Code' | 'Barcode' | 'ItemExtra1';
type PreferencesList = { name: string; value: SearchPreferenceChoice };

@Component({
	selector: 'app-search-preference',
	templateUrl: './search-preference.component.html',
	styleUrls: ['./search-preference.component.scss'],
})
export class SearchPreferenceComponent implements OnInit, OnDestroy {
	@Output() readonly closeEvent = new EventEmitter();
	@Output() readonly preferenceSelectChanged = new EventEmitter<SearchOptions>();

	preferences: PreferencesList[] = [
		{ name: 'ללא העדפה', value: 'default' },
		{ name: 'זכור בחירה אחרונה', value: 'rememberLast' },
		{ name: 'לפי: ', value: 'startFrom' },
	];

	preferedChoice: SearchPreferenceChoice = 'default';

	preferenceRadioControl = new FormControl<SearchPreferenceChoice>('default');
	preferenceSelectControl = new FormControl<SearchOptions>('');

	savedValue$: Observable<string>;

	searchOptions: { value: SearchOptions; text: string }[] = [
		{ value: '', text: 'הכל' },
		{ value: 'Name', text: 'שם' },
		{ value: 'Code', text: 'קוד' },
		{ value: 'Barcode', text: 'ברקוד' },
	];

	destroy$ = new Subject<void>();
	private _ss = inject(StoreService);
	private _bottomPopup = inject(BottomPopupService);
	constructor(private _storage: StorageService) {}

	ngOnInit(): void {
		this.handleExtraInitialSearchOptions();
		this.populatePreference();
		this.handleInteractivity();
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();

		this._bottomPopup.dismiss();
	}

	populatePreference() {
		const stored = this._storage.getAndParseFromLocalstorage('searchPreference', { parseJSON: false });
		if (!stored) return;

		if (stored.includes('-') && stored.split('-')[0] === 'startFrom') {
			const [_, option] = stored.split('-');

			this.preferenceRadioControl.setValue('startFrom');
			this.preferenceSelectControl.setValue(option as SearchOptions);
			return;
		}

		this.preferenceRadioControl.setValue(stored as SearchPreferenceChoice);
	}

	handleExtraInitialSearchOptions() {
		if (this._ss.CustomerInformation.SearchExtraProductFilter === '1') {
			this.searchOptions.push({
				value: 'ItemExtra1',
				text: 'שם סינון',
			});
		}
	}

	handleInteractivity() {
		this.preferenceRadioControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(newValue => {
			if (newValue === 'startFrom') {
				this.preferenceSelectControl.setValue(this.preferenceSelectControl.value);
				return;
			}

			this.saveLocally(newValue, 'searchPreference');
		});
		this.preferenceSelectControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(newValue => {
			this.saveLocally(newValue, 'searchOption');
			this.preferenceSelectChanged.emit(newValue);
		});
	}

	saveLocally(newValue: string, key: 'searchPreference' | 'searchOption') {
		if (key === 'searchPreference') {
			this._storage.storeLocalDBUpdate(key, newValue);
		}

		if (key === 'searchOption') {
			this._storage.storeLocalDBUpdate('searchPreference', `startFrom-${newValue}`);
		}
		this._bottomPopup.show('הגדרת חיפוש עודכנה בהצלחה');
		return of(newValue).pipe(delay(200));
	}
}
