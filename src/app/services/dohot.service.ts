import { Injectable } from '@angular/core';
import { FormControl } from '@angular/forms';

@Injectable({
	providedIn: 'root',
})
export class DohotService {
	dohotLekohotHovotControl = new FormControl<{ AgentID: string; UserName: string }[]>([]);
	constructor() {}

	resetAll() {
		this.dohotLekohotHovotControl.reset([]);
	}
}
