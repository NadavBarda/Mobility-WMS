import * as XLSX from 'xlsx';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { saveAs } from 'file-saver';

@Injectable({
	providedIn: 'root',
})
export class ExcelDataService {
	constructor(private http: HttpClient) {}

	exportToExcelWithTemplate(data: any[], fileName: string, fileUrl: string): void {
		console.log(data);

		this.http.get(fileUrl, { responseType: 'arraybuffer' }).subscribe(fileData => {
			const workbook = XLSX.read(fileData, { type: 'array' });

			const sheetName = workbook.SheetNames[0];
			const worksheet = workbook.Sheets[sheetName];
			const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
			range.s.r = 1;
			console.log(data);

			XLSX.utils.sheet_add_aoa(worksheet, data, { origin: { r: 1, c: 0 } });

			const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

			this.saveAsExcelFile(excelBuffer, fileName);
		});
	}

	private saveAsExcelFile(buffer: any, fileName: string): void {
		const data: Blob = new Blob([buffer], { type: 'application/octet-stream' });
		saveAs(data, `${fileName}.xlsx`);
	}
}
