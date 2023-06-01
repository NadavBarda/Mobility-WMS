import { Pipe, PipeTransform } from '@angular/core';
import { MsgType } from '../Interfaces/alerts';

export const text = [
	'', // 'ללא שימוש',
	'התראה בהזמנת לקוח',
	'התראה לסוכן',
	'לפני סיום הזמנה',
	'כניסה לכרטיס לקוח',
	'', //  'לחיצה על מוצר',
	'', //   'פוש למכשיר',
	'התראה בהזמנת לקוח - מתוזמנת',
	'לפני סיום הזמנה - מתוזמנת',
].map((text, i) => ({ text, val: String(i) }));
@Pipe({
	name: 'msgTypeText',
})
export class MsgTypeTextPipe implements PipeTransform {
	transform(value: MsgType): typeof text[number]['text'] {
		return text[value].text;
	}
}
