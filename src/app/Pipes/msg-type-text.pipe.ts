import { Pipe, PipeTransform } from '@angular/core';
import { MsgType } from '../Interfaces/alerts';

export const text = [
	'', // 'ללא שימוש',
	'כניסה לתעודה',
	'אחרי טעינת בוקר',
	'מעבר לסיום תעודה',
	'', //  'לחיצה על מוצר',
	'', //  'לחיצה על לקוח',
	'', //   'פוש למכשיר',
	'כניסה לתעודה משעה מסויימת',
].map((text, i) => ({ text, val: String(i) }));
@Pipe({
	name: 'msgTypeText',
})
export class MsgTypeTextPipe implements PipeTransform {
	transform(value: MsgType): typeof text[number]['text'] {
		return text[value].text;
	}
}
