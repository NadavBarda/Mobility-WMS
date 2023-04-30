import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormBuilder } from '@angular/forms';
import { compress, decompress } from 'lz-string';
import { LoginResponse } from 'src/app/Interfaces/login-response';

export interface OneAllOrder {
  Stock: number;
  ProductId: string;
  Product_Name: string;
  Price: number;
  ItemBarcode: string;
  ItemPack: number;
  ItemPicName: string;
  BD: number;
  BP: number;
  BM: number;
  MinPrice: number;
  qt: number;
  BS: number;
  ArizotPrice: number;
  ChangePrice: number;
  TeudaQuantity: number;
  ChangeDiscount: number;
  TeudaPackQuantity: number;
  TeudaBonusQuantity: number;
  IfChangePriceOrDisc: number;
  TeudaBonusPackQuantity?: number;
  TeudaRemark?: string;
  TeudaRemark1?: string;
  TeudaRemark2?: string;
  TeudaRemark3?: string;
  TeudaRemark4?: string;
  TeudaRemark5?: string | number;
  Duplicate: string;
  TeudaItemRemark: string;
  DuplicateOrder: string;
  Ptve: string;
  YehidotPrice: number;
  PriceInInput: number;
  PermPrice: number;
  TeudaNum: string;
  TeudaCreateDate?: Date;
  PKD: number;
  CPP: number;
  StatusInsertItem?: string;
  TeudaTotalRow?: number;
}

@Component({
  selector: 'app-dailyreporteach',
  templateUrl: './dailyreporteach.component.html',
  styleUrls: ['./dailyreporteach.component.scss']
})
export class DailyreporteachComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public TeudotDetailsEach = this._ss.TeudotDetailsEach || []

  public AllOrder = []

  public PopDuplicate = false

  public ConfirmPop = false

  shouldHearotPopupShow = false

  agentInfo: LoginResponse = {}

  anyRemarksAtAll = false

  clientAllDocTypes

  DocTypePerClient = []

  AllDocTypesSave

  document = document



  // addressToDisplay = this._ss.OneClientInfo?.Address && this._ss.OneClientInfo?.CustCity
  // ? `${this._ss.OneClientInfo.Address}, ${this._ss.OneClientInfo.CustCity}`
  // : this._ss.OneClientInfo?.Address || this._ss.OneClientInfo?.CustCity || 'לא קיימת'

  ngOnInit(): void {

    if (!this._ss.valueAddedTax) {

      this._ss.valueAddedTax = (JSON.parse(decompress(localStorage.getItem('AllClients'))))[0].CustVat
    }

    window.scrollTo(0, 0);

    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }

    if (!this._ss.TeudotDetailsEach) {
      this.router.navigate(['daily-report'])
      return
    }


    this.agentInfo.ordon = Number(localStorage.getItem('ordon'))
    this.agentInfo.hazaon = Number(localStorage.getItem('hazaon'))
    this.agentInfo.reton = Number(localStorage.getItem('reton'))

    if (localStorage.getItem('AllDocTypesSave') !== null) {
      this.DocTypePerClient = []
      this.AllDocTypesSave = decompress(localStorage.getItem('AllDocTypesSave'))
      this.AllDocTypesSave = JSON.parse(this.AllDocTypesSave)

      const { Client_Id, TeudaCompany: company } = this.TeudotDetailsEach[0]

      for (let x = 0; x < this.AllDocTypesSave.length; x++) {
        if (this.AllDocTypesSave[x].Company == company && this.AllDocTypesSave[x].ClientID == Client_Id) {
          this.DocTypePerClient.push(this.AllDocTypesSave[x])
        }
      }
    }



    console.log({ TeudotDetailsEach: this.TeudotDetailsEach, DocTypePerClient: this.DocTypePerClient })

    // const allDocTypeLS = localStorage.getItem('AllDocTypesSave')

    // if (allDocTypeLS) {
    //   this.clientAllDocTypes = JSON.parse(decompress(localStorage.getItem('AllDocTypesSave')))
    //   console.log(this.clientAllDocTypes);
    // }


    const [{ TeudaRemark, TeudaRemark1, TeudaRemark2, TeudaRemark3, TeudaRemark4, TeudaRemark5 }] = this.TeudotDetailsEach
    this.remarksArr = [TeudaRemark, TeudaRemark1, TeudaRemark2, TeudaRemark3, TeudaRemark4, TeudaRemark5]
    this.anyRemarksAtAll = this.remarksArr.filter(rmrk => rmrk).length > 0


  }


  public BackToClientTeudot() {
    this.router.navigate(['daily-report'])
  }

  isRemarkPopupOpen = false
  remarksArr = []
  handleRemarksPopupChangeDisplay(val: boolean) {
    this.isRemarkPopupOpen = val

  }

  createPdfInServer() {
    const returnWithCurrency = (number) => Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(number)

    const { TeudaSupplyDate, TeudaNum, TeudaTotalSum, TeudaType: DocType, TeudaVat, TeudaTotalSumBeforeVat, TeudaTotalSumVat, Client_Name, Client_Id, TeudaAgent,User_Name,TuedaErpDocNum,TeudaRemark,TeudaRemark1,TeudaRemark2,TeudaRemark3,TeudaRemark4,TeudaRemark5 } = this.TeudotDetailsEach[0]
    const body = {
      TeudaSupplyDate, TeudaNum, DocType, TeudaVat, Client_Name, Client_Id, TeudaAgent,User_Name,TuedaErpDocNum,TeudaRemark,TeudaRemark1,TeudaRemark2,TeudaRemark3,TeudaRemark4,TeudaRemark5,
      TeudaTotalSum: returnWithCurrency(TeudaTotalSum),
      TeudaTotalSumBeforeVat: returnWithCurrency(TeudaTotalSumBeforeVat),
      TeudaTotalSumVat: returnWithCurrency(TeudaTotalSumVat),
      itemsArray: this.TeudotDetailsEach.map(teuda => ({
        ProductId: teuda.ProductId,
        ProductName: teuda.ProductName,
        TeudaQuantity: teuda.TeudaQuantity,
        TeudaPackQuantity: teuda.TeudaPackQuantity,
        TeudaItemNetPrice: returnWithCurrency(teuda.TeudaItemNetPrice),
        TeudaItemDiscount: teuda.TeudaItemDiscount || 0,
        TeudaTotalRow: returnWithCurrency(teuda.TeudaTotalRow),
        TeudaItemRemark: teuda.TeudaItemRemark,
      }))
    }
    this._ss.createPDFInIndex(body).subscribe((res: any) => {
      if (!res.err) { alert('קובץ PDF נוצר בהצלחה!') }
      else { alert('קרתה תקלה, אנא נסה שנית מאוחר יותר...') }
    },
      err => {
        alert('קרתה תקלה, אנא נסה שנית מאוחר יותר...')
      })
  }


  openDuplicatePopup(bool: boolean) {
    this.PopDuplicate = bool
  }

  public AskDuplicate() {
    this.PopDuplicate = true
  }

  public NoDuplicate() {

    this.PopDuplicate = false

  }

  public DuplicateOrder(Type) {

    this.AllOrder = []

    for (let x = 0; x < this._ss.TeudotDetailsEach.length; x++) {

      const order: OneAllOrder = {
        Stock: this._ss.TeudotDetailsEach[x].Stock,
        ProductId: this._ss.TeudotDetailsEach[x].ProductId,
        Product_Name: this._ss.TeudotDetailsEach[x].Product_Name,
        Price: this._ss.TeudotDetailsEach[x].Price,
        PermPrice: this._ss.TeudotDetailsEach[x].PermPrice,
        ItemPack: this._ss.TeudotDetailsEach[x].ItemPack,
        TeudaQuantity: this._ss.TeudotDetailsEach[x].TeudaQuantity,
        TeudaPackQuantity: this._ss.TeudotDetailsEach[x].TeudaPackQuantity,
        TeudaBonusQuantity: this._ss.TeudotDetailsEach[x].TeudaBonusQuantity,
        YehidotPrice: 0,
        ArizotPrice: 0,
        ItemBarcode: this._ss.TeudotDetailsEach[x].ItemBarcode,
        TeudaItemRemark: this._ss.TeudotDetailsEach[x].TeudaItemRemark,
        TeudaRemark: this.TeudotDetailsEach[x].TeudaRemark,
        ChangePrice: this._ss.TeudotDetailsEach[x].ChangePrice,
        ChangeDiscount: this._ss.TeudotDetailsEach[x].ChangeDiscount,
        ItemPicName: this._ss.TeudotDetailsEach[x].ItemPicName,
        BD: this._ss.TeudotDetailsEach[x].BD,
        BP: this._ss.TeudotDetailsEach[x].BP,
        BM: this._ss.TeudotDetailsEach[x].BM,
        BS: this._ss.TeudotDetailsEach[x].BS,
        MinPrice: this._ss.TeudotDetailsEach[x].MinPrice,
        qt: this._ss.TeudotDetailsEach[x].qt,
        PKD: this._ss.TeudotDetailsEach[x].PKD,
        CPP: this._ss.TeudotDetailsEach[x].CPP,
        Ptve: this._ss.VersionNumber,
        Duplicate: "false",
        DuplicateOrder: "true",
        IfChangePriceOrDisc: this._ss.TeudotDetailsEach[x].IfChangePriceOrDisc,
        PriceInInput: this._ss.TeudotDetailsEach[x].Price,
        TeudaNum: new Date().getTime() + "000" + this._ss.AgentIdConnected
      }

      if (this._ss.CustomerInformation.CopyRemark === '1') {
        order.TeudaRemark = this._ss.TeudotDetailsEach[x].TeudaRemark
        order.TeudaRemark1 = this._ss.TeudotDetailsEach[x].TeudaRemark1
        order.TeudaRemark2 = this._ss.TeudotDetailsEach[x].TeudaRemark2
        order.TeudaRemark3 = this._ss.TeudotDetailsEach[x].TeudaRemark3
        order.TeudaRemark4 = this._ss.TeudotDetailsEach[x].TeudaRemark4
        order.TeudaRemark5 = this._ss.TeudotDetailsEach[x].TeudaTotalSumBeforeVat

        if (this._ss.CustomerInformation.CustNum == '61') {
          order.TeudaRemark5 = this._ss.roundNumberTo2Decimals(+order.TeudaRemark5 / 0.7)
        }
      }


      this.AllOrder.push(order)

    }

    localStorage.setItem("AllOrder" + this.TeudotDetailsEach[0].Client_Id + Type + this._ss.CompanyNumForDuplicate, JSON.stringify(this.AllOrder))

    this.ConfirmPop = true
    this.PopDuplicate = false


  }

  public Exit() {

    this.ConfirmPop = false

  }

  public WatchOrderDuplicate() {

    this.router.navigate(['clients'])

  }

  getRemarkHeader(i: number) {
    switch (i) {
      case 0:
        return 'הערה ראשית'
      case 1:
        return 'הערה 1'
      case 2:
        return 'הערה 2'
      case 3:
        return 'הערה 3'
      case 4:
        return 'הערה 4'

      default:
        return 'הערה 5'
    }
  }

  // @ViewChild('toPrint', { static: true }) content: ElementRef;

  // public SavePDF(): void {
  //   const doc = new jsPDF();
  //   // console.log(doc.getFontList())
  //   doc.text("Hello!", 10, 10);

  //   doc.setFont('P5sMzZCDf9_T_10bxCF8jA');


  // doc.addFont('https://fonts.gstatic.com/s/arimo/v27/P5sMzZCDf9_T_10XxCF8jA.woff2', 'Arimo', 'normal', '500')
  // doc.setFont('Arimo')

  // doc.setFont('Arial')

  // doc.setR2L(true)

  // doc.text("שלום!", 10, 20);
  // doc.text("World!", 10, 30);
  // doc.save("a4.pdf");
  // const content:HTMLElement = this.content.nativeElement
  // content.style.display = 'block'
  // setTimeout(() => {

  // doc.html(content,{callback:()=>{
  //   // content.style.display = 'hidden'
  //   doc
  //   doc.save('a4.pdf')
  // },  autoPaging: 'text',x:0,y:0})

  // },0)

  //     // const DATA = this.content.nativeElement;
  //     // html2canvas(DATA).then(canvas => {
  //     //   const FILEURI = canvas.toDataURL()
  //     //   const doc: jsPDF = new jsPDF();
  //     //   doc.addImage(FILEURI, 'PNG', 0, 0, 820,3058.1875 )
  //     //   doc.save()

  //     // })
  //     // doc.html(DATA, {

  //     //    callback: (doc) => {
  //     //      doc.output("dataurlnewwindow");
  //     //    }
  //     // });


  //     const content = this.content.nativeElement;
  //     // const doc = new jsPDF({orientation:'p',unit:'px',format:'a4',hotfixes:['px_scaling']});
  //     // doc.html(content,{callback: function (doc) {
  //     //   doc.save();
  //     // }, x:0,y:0,width:400,windowWidth:820});

  //     // doc.save('test.pdf');

  //     // const options = {background: "white", height: this.content.nativeElement.clientHeight, width: this.content.nativeElement.clientWidth};

  //     html2canvas(this.content.nativeElement,{}).then((canvas) => {

  //       //Initialize JSPDF
  //       let doc = new jsPDF();
  //     //   //Converting canvas to Image
  //     //   canvas.toBlob(function(blob) {
  //     //     saveAs(blob, 'my_image.jpg');
  //     //   });
  //     let imgData = canvas.toDataURL();

  //     // this.saveAs(imgData, 'file-name.png');
  //     //Add image Canvas to PDF
  //     doc.addImage(imgData, 'PNG', 0, 0,800,3500);

  //     let pdfOutput = doc.output();
  //     // using ArrayBuffer will allow you to put image inside PDF
  //     let buffer = new ArrayBuffer(pdfOutput.length);
  //     let array = new Uint8Array(buffer);
  //     for (let i = 0; i < pdfOutput.length; i++) {
  //         array[i] = pdfOutput.charCodeAt(i);
  //     }

  //     // //Name of pdf
  //     const fileName = "example.pdf";

  //     // // Make file
  //     doc.save(fileName);

  //     });
  //   }

  //  public generatePdf(){
  //     setTimeout(() => {

  //     const content = this.content.nativeElement;

  //     html2canvas(content,{
  //               onclone: function(){
  //                 content.style.display = 'block';
  //               },scale: 2}).then(canvas => {

  //           //detect browser
  //           // let browserName = this.browserName;

  //           const paddingTop = 12;
  //           const imgWidth = 210;
  //           const pageHeight = 297;
  //           const imgHeight = canvas.height * 210 / canvas.width;
  //           let heightLeft = imgHeight;
  //           const pdf = new jsPDF('p', 'mm', 'a4');
  //           let position = paddingTop;

  //           const canvas4pdf = canvas.toDataURL("image/png");

  //           pdf.addImage(canvas4pdf , 'PNG', 0, position, imgWidth, imgHeight);
  //           heightLeft -= pageHeight;

  //           while(heightLeft > 1){
  //             position = heightLeft - imgHeight + paddingTop;
  //             pdf.addPage();
  //             pdf.addImage(canvas4pdf , 'PNG', 0, position, imgWidth, imgHeight);
  //             heightLeft -= pageHeight;
  //           }

  //           // pdf.setProperties({title:this.titleCaseWord(this.formType)});


  //           // if(browserName=='chrome'){
  //             //require blob for chrome view
  //             pdf.save()
  //           // }else{
  //           //   pdf.output('dataurlnewwindow');
  //           // }
  //     })
  //   }, 0)

  // }

  // public async printPDFWithPdfme() {
  //   const url = 'https://pdf-lib.js.org/assets/ubuntu/Ubuntu-R.ttf'
  //   const fontBytes = await fetch(url).then(res => res.arrayBuffer())

  //   const pdfDoc = await PDFDocument.create()

  //   // pdfDoc.registerFontkit(fontkit)
  //   const customFont = await pdfDoc.embedFont(fontBytes)

  //   const page = pdfDoc.addPage()

  //   const text = 'This is text in an embedded font!'
  //   const textSize = 35
  //   const textWidth = customFont.widthOfTextAtSize(text, textSize)
  //   const textHeight = customFont.heightAtSize(textSize)

  //   page.drawText(text, {
  //     x: 40,
  //     y: 450,
  //     size: textSize,
  //     font: customFont,
  //     color: rgb(0, 0.53, 0.71),
  //   })
  //   page.drawRectangle({
  //     x: 40,
  //     y: 450,
  //     width: textWidth,
  //     height: textHeight,
  //     borderColor: rgb(1, 0, 0),
  //     borderWidth: 1.5,
  //   })

  //   const pdfBytes = await pdfDoc.save()

  //   const blob = new Blob([pdfBytes.buffer], { type: 'application/pdf' });
  //   window.open(URL.createObjectURL(blob));
  //   //   const font:Font = {
  //   //     Arimo: {
  //   //       data: await fetch('assets/fonts/Arimo.ttf').then((res) => res.arrayBuffer()),
  //   //       fallback:true
  //   //     }
  //   //   }
  //   //   const options = {
  //   //     marginHorizontal:10,
  //   //     marginVertical:10
  //   //   }
  //   //   const template: Template = {
  //   //     basePdf: BLANK_PDF,

  //   //     schemas: [
  //   //       {
  //   //         a: {
  //   //           type: 'text',
  //   //           position: { x: 150 - options.marginHorizontal, y: 0 + options.marginVertical },
  //   //           width: 30,
  //   //           height: 10,
  //   //           alignment:'right'
  //   //         },
  //   //         b: {
  //   //           type: 'text',
  //   //           position: { x: 150 - options.marginHorizontal, y: 10  + options.marginVertical},
  //   //           width: 10,
  //   //           height: 10,
  //   //         },
  //   //         c: {
  //   //           type: 'text',
  //   //           position: { x: 150 - options.marginHorizontal, y: 20 + options.marginVertical },
  //   //           width: 10,
  //   //           height: 10,
  //   //         },
  //   //       },
  //   //     ],
  //   //   };
  //   //   const inputs = [{ a: 'מוביליטי', b: 'ב', c: 'ג' }];

  //   // generate({ template, inputs,options:{font} }).then((pdf) => {
  //   //   console.log(pdf);

  //   //   //Browser
  //   //    const blob = new Blob([pdf.buffer], { type: 'application/pdf' });
  //   //    window.open(URL.createObjectURL(blob));
  //   //    return pdf
  //   // })
  // }

}

