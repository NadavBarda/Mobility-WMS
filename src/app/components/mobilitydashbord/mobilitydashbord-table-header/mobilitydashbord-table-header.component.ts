import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'app-mobilitydashbord-table-header',
	templateUrl: './mobilitydashbord-table-header.component.html',
	styleUrls: ['./mobilitydashbord-table-header.component.scss'],
})
export class MobilitydashbordTableHeaderComponent {
	@Input() isDesktop: boolean;
	@Input() title: string;
	@Input() controlName: string;

	constructor() {}
}
