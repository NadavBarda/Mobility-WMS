export class FormattedLog {
	static log(args: { area: string; message: string; customStylings?: string | CSSStyleDeclaration }) {
		console.log(`%c[${args.area}]`, `color:lime;background:black;${args.customStylings || ''}`, ` ${args.message}`);
	}
}
