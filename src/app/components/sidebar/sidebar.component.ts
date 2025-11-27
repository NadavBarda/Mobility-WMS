import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

export interface MainMenuUser {
  name: string;
  agentId: string;
}

export interface MainMenuCustomer {
  imageDomain?: string;
  name: string;
}

export interface MainMenuText {
  mainTasks: string;
  homepage: string;
}

@Component({
  selector: 'app-sidebar', // <-- Renamed
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  // <-- Renamed
  @Input() isOpen: boolean = false;
  @Input() user: MainMenuUser;
  @Input() customer: MainMenuCustomer;
  @Input() text: MainMenuText;
  @Input() version: string;
  @Input() adminInfo: string;

  @Output() readonly mainTasksClick = new EventEmitter<void>();
  @Output() readonly homepageClick = new EventEmitter<void>();
}
