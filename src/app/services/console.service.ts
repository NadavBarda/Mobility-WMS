import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class ConsoleService {
	constructor() {}

	log(args: { area: string; message: string; customStylings?: string | CSSStyleDeclaration }) {
		console.log(`%c[${args.area}]`, `color:lime;background:black;${args.customStylings || ''}`, ` ${args.message}`);
	}
}
