import { Component, inject, OnInit } from '@angular/core';
import { HeaderComponent } from '@components/likut/header/header.component';
import { SidebarComponent } from '@components/sidebar/sidebar.component';
import { LikutService } from '@services/likut.service';

@Component({
  selector: 'app-warehouse',
  imports: [HeaderComponent, SidebarComponent],
  templateUrl: './warehouse.component.html',
  styleUrls: ['./warehouse.component.scss'],
  standalone: true,
})
export class WarehouseComponent implements OnInit {
  public _likut = inject(LikutService);
  ngOnInit() {
    this._likut.refreshAllAdminTypes();
  }
  onSearch(query: string) {
    console.log('Search query received:', query);
  }

  protected handleBarcodePopupOpen() {}
}
