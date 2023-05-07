import { Pipe, PipeTransform } from '@angular/core';
import { MsgType } from '../Interfaces/alerts';

export const text = ['ללא שימוש', 'כניסה לתעודה', 'אחרי טעינת בוקר', 'לחיצה על מוצר', 'לחיצה על לקוח', 'פוש למכשיר'].map((t, i) => ({ text: t, val: i }));
@Pipe({
	name: 'msgTypeText',
})
export class MsgTypeTextPipe implements PipeTransform {
	transform(value: MsgType): typeof text[number]['text'] {
		return text[value].text;
	}
}
