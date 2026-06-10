import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SearchByProductService } from '../../services/search-by-product.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { TabulatorTableComponent } from '../../../../shared/components/tabulator-table/tabulator-table.component';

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

  goBack(): void {
    this.router.navigate(['/home']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
