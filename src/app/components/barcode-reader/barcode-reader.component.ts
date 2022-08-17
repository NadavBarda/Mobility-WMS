import { HttpClient } from "@angular/common/http";
import { Component, ViewChild, ElementRef, AfterContentChecked } from "@angular/core";
// import { getDocument, PDFDocumentLoadingTask, PDFDocumentProxy, PDFPageProxy,PDFWorker } from "pdfjs-dist";
// import { getDocument, GlobalWorkerOptions, PDFDocumentProxy, version } from 'pdfjs-dist';
// import { TypedArray } from "pdfjs-dist/types/src/display/api";

// import pdfjs from 'pdfjs-dist/build/pdf'
// import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.entry'


@Component({
  selector: 'app-barcode-reader',
  templateUrl: './barcode-reader.component.html',
  //   template:`
  //   <barcode-scanner-livestream
  //     type="code_128"
  //     (valueChanges)="onValueChanges($event)"
  //     (started)="(onStarted)"
  //   ></barcode-scanner-livestream>
  //   <div [hidden]="!barcodeValue">
  //     {{ barcodeValue }}
  //   </div>
  // `,
  styleUrls: ['./barcode-reader.component.scss']
})
export class BarcodeReaderComponent {

//   hasBarcodeDetector = '';
//   errors = '';
//   scanData = '';

//   // pdfDocTask: PDFDocumentLoadingTask
//   // pdfDoc: PDFDocumentProxy
//   // page:PDFPageProxy

//   constructor(private _http:HttpClient) {
//     this.hasBarcodeDetector = 'BarcodeDetector' in window ? 'true' : 'false';
//     // PDFWorker
//     const pdfWorkerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.js`;
//     GlobalWorkerOptions.workerSrc = pdfWorkerSrc;


//   }

//   res

//   async pdfToImageDataURLAsync(pdfCanvas: HTMLCanvasElement,input = "") {
//     const canvas = pdfCanvas,
//       ctx = canvas.getContext('2d') as CanvasRenderingContext2D

//       console.log(pdfCanvas)

//       const dummyPostBody = {
//         "TeudaSupplyDate": "01/08/22",
//         "TeudaNum": "165933785690600098",
//         "TeudaTotalSum": 101.9304,
//         "itemsArray": [{
//             "ProductId":"אנ18ק",
//             "ProductName":"אנטוריום 18 אדום קזנובה חדש גבוה פרח גדול",
//             "TeudaQuantity":1,
//             "TeudaPackQuantity":0,
//             "TeudaItemNetPrice":52,
//             "TeudaItemDiscount":0,
//             "TeudaTotalRow":52
//         }],
//         "DocType":11
//     }

//     const testURL = "https://foiegras.mobilityltd.net:6001/mobil/download-pdf"

//       // const data = await (await fetch(input.value)).arrayBuffer()

//       // const blobby = new Blob([data],{type: "application/pdf"})

//       this._http.post(testURL,dummyPostBody,{responseType:"arraybuffer"}).subscribe(async (res)=>{
//         this.res = res





//     const pdf: PDFDocumentProxy = await getDocument(this.res).promise;
//     const page = await pdf.getPage(1);

//     const viewport = page.getViewport({scale:1});

//       '165 933 785 690 600 098.pdf'

//     canvas.height = viewport.height;
//     canvas.width = viewport.width;

//     const renderContext = {
//       canvasContext: ctx,
//       viewport: viewport
//     };

//     const renderedPage = await page.render(renderContext).promise;
//     const buffer = canvas.toDataURL();
//     if (pdf != null) pdf.destroy();
//     return buffer;
//   })
//   }


//   async getPDF(pdfCanvas: HTMLCanvasElement) {
//   //   this.pdfDocTask = getDocument({ url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' })
//   //   this.pdfDoc = await this.pdfDocTask.promise
//   //   this.page = await this.pdfDoc.getPage(1);

//   //   const viewport = this.page.getViewport();

//   //   const height = viewport.height;
//   //   pdfCanvas.height = height


//   //   const width = viewport.width;
//   //   pdfCanvas.width = width

//   //   const render_context = {
//   //     canvasContext: pdfCanvas.getContext('2d'),
//   //     viewport: viewport
//   // };

//   // // wait for the page to render
//   // await this.page.render(render_context).promise


//   }

//   // async ngAfterContentChecked() {
//   //   try {
//   //     //@ts-ignore
//   //     const barcodeDetector = new BarcodeDetector();
//   //     this.videoSrc = await navigator.mediaDevices.getUserMedia({
//   //       video: { facingMode: 'environment' },
//   //     })
//   //     console.log(this.videoSrc)
//   //     // barcodeDetector.detect(this.image.nativeElement).then(detectedCodes => {
//   //     //     for (const barcode of detectedCodes) {
//   //     //         this.scanData += barcode.rawValue + '\n';
//   //     //     }
//   //     // });
//   // } catch (e) {
//   //     this.errors = e;
//   // }
//   // }

//   // videoSrc:MediaStream


//   async scan() {

//   }

//   //  scan() {
//   //   const images = document.querySelectorAll('img');
//   //   const pres = document.querySelectorAll('pre');
//   //   try {
//   //     pres[0].textContent += 'started\n';
//   //       let barcodeDetector = new BarcodeDetector();
//   //       pres[0].textContent += 'created and detecting\n';
//   //       barcodeDetector.detect(images[0]).then(detectedCodes => {
//   //       for (const barcode of detectedCodes) {
//   //         pres[0].textContent += barcode.rawValue  + '\n';
//   //       }}).catch((e) => {
//   //     pres[0].textContent += e + '\n';
//   //   });
//   //   } catch (e) {
//   //     pres[0].textContent += e + '\n';
//   //   }
//   // }
}
