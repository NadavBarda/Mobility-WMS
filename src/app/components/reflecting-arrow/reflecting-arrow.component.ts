import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'app-reflecting-arrow',
	templateUrl: './reflecting-arrow.component.html',
	// styleUrls: ['./reflecting-arrow.component.scss'],
	styles: [
		`
			.arrow {
				position: absolute;
				height: 10px;
				width: 10px;
				right: -5px;
				top: 50%;
				transform: translateY(-50%);

				&.static {
					position: static;
					height: auto;
				}
			}
		`,
	],
})
export class ReflectingArrowComponent implements OnInit {
	@Input() direction: 'up' | 'down' = 'up';
	@Input() static = false;

	constructor() {}

	ngOnInit(): void {}
}
