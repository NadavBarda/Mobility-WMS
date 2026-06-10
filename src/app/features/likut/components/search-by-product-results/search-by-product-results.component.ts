import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SearchByProductService } from '../../services/search-by-product.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { TabulatorTableComponent } from '../../../../shared/components/tabulator-table/tabulator-table.component';
import { ExcelService } from '@services/excel.service';

@Component({
  selector: 'app-search-by-product-results',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule, MatButtonModule, TabulatorTableComponent],
  templateUrl: './search-by-product-results.component.html',
  styleUrls: ['./search-by-product-results.component.scss'],
})
export class SearchByProductResultsComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  public searchByProductService = inject(SearchByProductService);
  private excelService = inject(ExcelService);
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const productId = params['ProductId'] || '';
      const start = params['start'] || '';
      const end = params['end'] || '';

      if (productId) {
        this.searchByProductService.fetchResults(productId, start, end);
      }
    });
  }

  exportToExcel(): void {
    const data = this.searchByProductService.results$.value;
    if (!data.length) return;

    const translatedData = data.map((row) => {
      const translatedRow: any = {};
      Object.keys(row).forEach((key) => {
        const translatedKey = this.searchByProductService.headerTranslations[key];
        if (translatedKey) {
          if (key === 'Count') {
            translatedRow[translatedKey] = this.searchByProductService.formatAction(row[key]);
          } else if (key === 'Tokef') {
            translatedRow[translatedKey] = this.searchByProductService.formatDate(row[key]);
          } else {
            translatedRow[translatedKey] = row[key];
          }
        }
      });
      return translatedRow;
    });

    this.excelService.downloadCustomExcel(translatedData, {
      filename: `איתור_פעולות_לפריט_${this.searchByProductService.searchParams.ProductId}`,
      sheetName: 'פעולות',
    });
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
