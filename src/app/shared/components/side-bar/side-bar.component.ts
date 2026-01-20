import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SideBarItem } from '@interfaces/side-bar';
import { MatIconModule } from '@angular/material/icon';
import { StoreService } from 'src/app/services/store.service';
import { LOGO_TO_DISPLAY } from 'src/startup';
import { MatButtonModule } from '@angular/material/button';
import { MenuButtonComponent } from 'src/app/components/menu-button/menu-button.component';
import { StorageService } from 'src/app/services/storage.service';
import { SideBarItemComponent } from './side-bar-item/side-bar-item.component';

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MenuButtonComponent,
    RouterModule,
    SideBarItemComponent,
  ],
  templateUrl: './side-bar.component.html',
  styleUrls: ['./side-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SideBarComponent {
  @Input() width: string = '250px';
  @Input() items: SideBarItem[] = [];

  homeItem: SideBarItem = { name: 'דף הבית', route: '/home', icon: 'home' };

  logOutItem: SideBarItem = {
    name: 'התנתק',
    icon: 'logout',
    action: () => this.logout(),
  };

  public store = inject(StoreService);
  private storageService = inject(StorageService);
  private router = inject(Router);
  public readonly fallbackLogo = LOGO_TO_DISPLAY;

  get customerInfo() {
    return this.store.CustomerInformation;
  }

  get companyLogoUrl(): string {
    return `${this.customerInfo?.CustImageDomain}/companylogo.jpg`;
  }

  get isSpecialCompanyVersion(): boolean {
    return this.customerInfo?.SpecificCompanyVersion === '1';
  }

  closeMenu(): void {
    this.store.closeMenu();
  }

  public async logout() {
    await this.storageService.clearAllSavedData();
    this.router.navigate(['login']);
  }
}
