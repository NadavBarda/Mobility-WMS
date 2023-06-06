import { Pipe, PipeTransform } from '@angular/core';
import { MsgType, text } from '../Interfaces/alerts';

@Pipe({
	name: 'msgTypeText',
})
export class MsgTypeTextPipe implements PipeTransform {
	transform(value: MsgType): typeof text[number]['text'] {
		return text[value].text;
	}
}
