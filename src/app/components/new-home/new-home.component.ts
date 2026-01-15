import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeFacadeService } from './home-facade.service';
import { SideBarComponent } from 'src/app/shared/components/side-bar/side-bar.component';
import { HomeGridItemComponent } from 'src/app/shared/components/home-grid-item/home-grid-item.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { LOGO_TO_DISPLAY } from 'src/startup';
import { StoreService } from '@services/store.service';
import { SideBarItem } from '@interfaces/side-bar';
import { ProgressBarComponent } from 'src/app/shared/components/progress-bar/progress-bar.component';
import { decompress } from 'lz-string';

@Component({
  selector: 'app-new-home',
  templateUrl: './new-home.component.html',
  styleUrls: ['./new-home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    SideBarComponent,
    HomeGridItemComponent,
    MatIconModule,
    MatButtonModule,
    ProgressBarComponent,
  ],
})
export class NewHomeComponent implements OnInit {
  public facade = inject(HomeFacadeService);
  public storeService = inject(StoreService);

  public percentageForDaily: number = 100;
  public percentageForMonthly: number = 70;

  mobilityLogo = LOGO_TO_DISPLAY;

  ngOnInit(): void {
    this.facade.init();
    this.getCustomerInformation();
  }

  public handleItemClick(item: SideBarItem): void {
    if (item.action) {
      item.action();
    }
  }

  public trackByItems(index: number, item: SideBarItem): string {
    return item.name;
  }

  private getCustomerInformation() {
    this.facade.userInfo$.subscribe((res) => {
      console.log(res);
    });
    console.log(decompress(localStorage.getItem('AllClients')));
  }
}
