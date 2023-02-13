import { Component, NgZone, PLATFORM_ID, Inject, OnDestroy, AfterViewInit } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

// import * as am4core from '@amcharts/amcharts4/core';
// import * as am4charts from '@amcharts/amcharts4/charts';
// import am4themes_animated from '@amcharts/amcharts4/themes/animated';

@Component({
	selector: 'app-barcode-reader',
	// templateUrl: './barcode-reader.component.html',
	template: ` <div id="chartdiv" style="width: 300px; height: 100%"></div> `,
	styleUrls: ['./barcode-reader.component.scss'],
})
export class BarcodeReaderComponent implements OnDestroy, AfterViewInit {
	// private chart: am4charts.PieChart3D;

	// constructor(@Inject(PLATFORM_ID) private platformId: Object, private zone: NgZone) {}

	// browserOnly(f: () => void) {
	// 	if (isPlatformBrowser(this.platformId)) {
	// 		this.zone.runOutsideAngular(() => {
	// 			f();
	// 		});
	// 	}
	// }

	ngAfterViewInit() {
	// 	this.browserOnly(() => {
	// 		am4core.useTheme(am4themes_animated);

	// 		let chart = am4core.create('chartdiv', am4charts.PieChart3D);
	// 		chart.hiddenState.properties.opacity = 0; // this creates initial fade-in

	// 		chart.legend = new am4charts.Legend();

	// 		chart.data = [
	// 			{
	// 				country: 'Lithuania',
	// 				litres: 501.9,
	// 			},
	// 			{
	// 				country: 'Czech Republic',
	// 				litres: 301.9,
	// 			},
	// 			{
	// 				country: 'Ireland',
	// 				litres: 201.1,
	// 			},
	// 			{
	// 				country: 'Germany',
	// 				litres: 165.8,
	// 			},
	// 			{
	// 				country: 'Australia',
	// 				litres: 139.9,
	// 			},
	// 			{
	// 				country: 'Austria',
	// 				litres: 128.3,
	// 			},
	// 			{
	// 				country: 'UK',
	// 				litres: 99,
	// 			},
	// 			{
	// 				country: 'Belgium',
	// 				litres: 60,
	// 			},
	// 			{
	// 				country: 'The Netherlands',
	// 				litres: 50,
	// 			},
	// 		];

	// 		let series = chart.series.push(new am4charts.PieSeries3D());
	// 		series.dataFields.value = 'litres';
	// 		series.dataFields.category = 'country';

	// 		this.chart = chart;

   //    // setTimeout(() => {
   //      const g = document.querySelector('[aria-labelledby="id-66-title"]')

   //      if (g){
   //        g.remove()
   //      }
   //    // }, 0);
	// 	});
	}

	ngOnDestroy() {
	// 	// Clean up chart when the component is removed
	// 	this.browserOnly(() => {
	// 		if (this.chart) {
	// 			this.chart.dispose();
	// 		}
	// 	});
	}
}
