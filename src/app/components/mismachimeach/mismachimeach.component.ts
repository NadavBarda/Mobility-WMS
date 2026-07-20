import { AfterViewInit, Component, Input, OnInit, ViewChild, inject } from '@angular/core';
import { DocTypesDbService } from 'src/app/shared/services/db/doc-types.service';
import { StoreService } from 'src/app/services/store.service';
import { ProductsDbService } from 'src/app/shared/services/db/products.service';
import { Router } from '@angular/router';
import { FormBuilder, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MismachimService } from 'src/app/services/mismachim.service';
import { TextService } from 'src/app/services/text.service';
import { EmailRadioValues } from '../teuda/teuda.component';
import { UserService } from 'src/app/services/user.service';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { decompress } from 'lz-string';
import { Order } from 'src/app/Interfaces/order';
import {
  Mismachim,
  MismachimEach,
  MismachimEachDuplicateResponse,
} from 'src/app/Interfaces/mismachim';
import { BehaviorSubject, combineLatest, map, Observable, startWith, Subject, take } from 'rxjs';
import { OrderState } from 'src/app/Interfaces/all-products';
import { SearchInputComponent } from '../search-input/search-input.component';
import {
  genericSearchingFunction,
  genericSearchingFunctionWithoutNullChecks,
} from 'src/app/Utility/functions';
import { Product } from 'src/app/Interfaces/product';
import { CommonModule } from '@angular/common';
import { CustImagePipe } from '../../Pipes/cust-image.pipe';
import { SharedModule } from 'src/app/modules/shared/shared.module';

type MismachimEachWithItemPicName = MismachimEach & { ItemPicName?: string };

@Component({
  selector: 'app-mismachimeach',
  standalone: true,
  imports: [CommonModule, SharedModule, SearchInputComponent, CustImagePipe],
  templateUrl: './mismachimeach.component.html',
  styleUrls: ['./mismachimeach.component.scss'],
})
export class MismachimeachComponent implements OnInit, AfterViewInit {
  @Input() mismachim: MismachimEach[] = [];
  @Input() productIDToScrollTo: string;
  @Input() doctypeName = '';
  @Input() Client_Name = '';
  @Input() Client_Id = '';
  @Input() ClientEmail = '';

  constructor(
    public _ss: StoreService,
    public router: Router,
    public _fb: FormBuilder,
    public _mismachim: MismachimService,
    public _text: TextService,
    public _user: UserService,
    public _device: DeviceInfoService,
    private productsDbService: ProductsDbService
  ) {}

  private docTypesDbService = inject(DocTypesDbService);

  public EachClientEachOrder: MismachimEachWithItemPicName[] = [];
  EachClientEachOrder$ = new BehaviorSubject<MismachimEachWithItemPicName[]>([]);

  @ViewChild(SearchInputComponent) searchInputComponent: SearchInputComponent;

  eachClientEachOrderDisplay$ = this.EachClientEachOrder$.asObservable();

  OneClientInfo = this._ss.OneClientInfo;

  get addressToDisplay(): string {
    const client = this.OneClientInfo || this._ss.OneClientInfo;
    if (client?.Address && client?.CustCity) {
      return `${client.Address}, ${client.CustCity}`;
    }
    return client?.Address || client?.CustCity || '';
  }

  doesPDFExistInServer = false;
  pdfFolderLookup = this._ss.CustomerInformation.PDFDirectory;
  pdfFilepath: string | null = null;

  history = history;

  showItemInPack = true;

  isEmailPickPopupOpen = false;

  clientHasEmail = false;

  windowWidth = window.innerWidth;

  emailRadios = new FormControl<EmailRadioValues>('custom');
  emailInput = new FormControl('', [Validators.required, Validators.email]);

  doctypes$ = new BehaviorSubject<MismachimEachDuplicateResponse[]>([]);
  doctypeNames$ = new BehaviorSubject<{ [doctype: string]: string }>({});
  doctypeDisplay$ = combineLatest([this.doctypes$, this.doctypeNames$]).pipe(
    map(([doctypes, doctypeNames]) =>
      Object.entries(doctypeNames).map(([doctype, doctypeName]) => ({
        doctype,
        doctypeName,
        lines: doctypes,
      }))
    )
  );
  anyDoctypesToDuplicate$ = this.doctypes$.pipe(map((doctype) => doctype.length > 0));

  canDuplicate = this._ss.CustomerInformation.CanDuplicateMismachim === '1';
  public PopDuplicate = false;
  public ConfirmPop = false;

  custImageServer = this._ss.CustomerInformation.CustImageDomain;
  allProducts$ = new BehaviorSubject<Product[]>([]);
  allProductsRecord$ = this.allProducts$.pipe(
    map((products) =>
      this._ss.AllProductsFromLocalStorageDictionaryByProductID
        ? this._ss.AllProductsFromLocalStorageDictionaryByProductID
        : products.reduce((acc, product) => ({ ...acc, [product.ProductId]: product }), {})
    )
  );

  isWholePage = location.pathname.includes('mismachim');
  showBackButton = this.isWholePage;

  ngOnInit(): void {
    if (this._ss.OneClientInfo === null && this.isWholePage) {
      this.router.navigate(['clients']);
      return;
    }

    this.Client_Name ||= this._ss.OneClientInfo?.Client_Name || '';
    this.Client_Id ||= this._ss.OneClientInfo?.ClientId || '';

    this.loadAllProducts();

    this.showItemInPack = this._ss.CustomerInformation.HideQuantityInPack !== '1';

    this.clientHasEmail =
      !!this.OneClientInfo?.CustEMail || !!this.OneClientInfo?.CustEmail || false;

    if (this.clientHasEmail) {
      this.emailRadios.setValue('client');
    }

    this.getEachClientEachOrder();
  }

  private async loadAllProducts() {
    // if (this._ss.AllProductsFromLocalStorage) {
    //   this.allProducts$.next(this._ss.AllProductsFromLocalStorage);
    //   return;
    // }

    // const allProducts = localStorage.getItem('AllProducts');

    // if (allProducts === null) {
    //   this.router.navigate(['clients']);
    //   return;
    // }

    // const parsed = JSON.parse(decompress(allProducts) ?? '[]');
    // this.allProducts$.next(parsed);
    // this._ss.AllProductsFromLocalStorage = parsed;
    // this._ss.createAllProductsDictionary();

    const products = await this.productsDbService.ensureProductsLoaded(this.router, this._ss, [
      'clients',
    ]);
    this.allProducts$.next(products as Product[]);
  }

  ngAfterViewInit(): void {
    if (this.productIDToScrollTo && window[this.productIDToScrollTo]) {
      const element = window[this.productIDToScrollTo] as HTMLElement;
      element.scrollIntoView({ behavior: 'auto', block: 'center' });
    }
    if (!this.searchInputComponent) return;
    this.eachClientEachOrderDisplay$ = combineLatest([
      this.EachClientEachOrder$,
      this.searchInputComponent.valueChanges.pipe(startWith('')),
      this.allProductsRecord$,
    ]).pipe(
      map(([eachClientEachOrder, productSearch, allProductsRecord]) => {
        if (!productSearch) {
          return eachClientEachOrder;
        }

        eachClientEachOrder = genericSearchingFunctionWithoutNullChecks(
          productSearch,
          eachClientEachOrder,
          ['DocItemName', 'DocItemCode']
        );

        for (const order of eachClientEachOrder) {
          order.ItemPicName ||= allProductsRecord[order.DocItemCode]?.ItemPicName;
        }

        return eachClientEachOrder;
      })
    );
  }

  getEachClientEachOrder() {
    if (this.mismachim.length) {
      this.EachClientEachOrder = this.mismachim;
      this.EachClientEachOrder$.next(this.EachClientEachOrder);
      this.Client_Name = this.EachClientEachOrder[0].Client_Name;
      this.Client_Id = this.EachClientEachOrder[0].DocCustCode;
      this.ClientEmail = '';
      this.markAndSetUpInitialValues();
      return;
    }

    this._ss
      .GetOneTeudaAgentNew(this._mismachim.chosenMismachParameters, this._ss.OneClientInfo.company)
      .subscribe((res) => {
        if (typeof res === 'string') {
          alert('ישנה תקלת תקשורת, אנא נסה שנית או מאוחר יותר.');
          return;
        }

        if (!res.recordset?.length) return;

        this.EachClientEachOrder = res.recordset;
        this.EachClientEachOrder$.next(this.EachClientEachOrder);

        this.markAndSetUpInitialValues();
      });
  }

  async markAndSetUpInitialValues() {
    this.markProductsWithItemPicName();

    if (
      this.Client_Id &&
      (!this.OneClientInfo ||
        String(this.OneClientInfo.ClientId || (this.OneClientInfo as any).CustID) !==
          String(this.Client_Id))
    ) {
      try {
        const allClientsLS = localStorage.getItem('AllClients');
        if (allClientsLS) {
          const parsedClients = JSON.parse(decompress(allClientsLS) || '[]');
          const found = parsedClients.find(
            (c: any) =>
              String(c.ClientId) === String(this.Client_Id) ||
              String(c.CustID) === String(this.Client_Id) ||
              String(c.CustId) === String(this.Client_Id)
          );
          if (found) {
            this.OneClientInfo = found;
          }
        }
      } catch (e) {
        console.error('Error hydrating client info from localStorage:', e);
      }
    }

    this.clientHasEmail =
      !!this.OneClientInfo?.CustEMail || !!this.OneClientInfo?.CustEmail || false;

    if (this.clientHasEmail) {
      this.emailRadios.setValue('client');
    }

    if (this.canDuplicate) {
      const { DocCustCode, AgentId, Company, DocCreateDate, DocDocNum, DocDocType } =
        this.EachClientEachOrder[0];
      this._ss
        .getAllDuplicateRowsForTeuda({
          Client_Id: DocCustCode,
          AgentId,
          company: Company,
          TeudaCreateDate: DocCreateDate,
          TeudaNum: DocDocNum,
        })
        .subscribe({
          next: (res) => {
            if (typeof res === 'string') {
              alert('ישנה תקלת תקשורת, אנא נסה שנית או מאוחר יותר.');
              return;
            }

            const relevantRows = res.recordset.filter((row) => row.TeudaType === DocDocType);

            this.doctypes$.next(relevantRows);
          },
          error: (err) => {
            console.error(err);
          },
        });
    }

    const clientInfo = this.EachClientEachOrder?.[0];

    const isDbEmpty = await this.docTypesDbService.isEmpty();

    if (clientInfo && !isDbEmpty) {
      const AllDocTypesSave = await this.docTypesDbService.getAllDocTypes();
      const { DocCustCode: Client_Id, Company: company } = clientInfo;

      const doctypeNames = AllDocTypesSave.reduce((acc, row) => {
        if (row.Company == company && row.ClientID == Client_Id) {
          acc[row.DocType] = row.DocName;
        }
        return acc;
      }, {});

      this.doctypeNames$.next(doctypeNames);
    }

    if (
      this._ss.CustomerInformation.CanSendEmail_AgentsSendInvoice &&
      this._ss.CustomerInformation.CanSendEmail_AgentsSendInvoice !== '0'
    ) {
      const agents = this._ss.CustomerInformation.CanSendEmail_AgentsSendInvoice.split('_');

      if (!agents.includes(this._ss.AgentIdConnected)) {
        return;
      }
    }

    if (
      this._ss.CustomerInformation.CanSendEmail &&
      this._ss.CustomerInformation.CanSendEmail.includes('4')
    ) {
      const docPicName =
        this.EachClientEachOrder?.[0]?.DocPicName || this.EachClientEachOrder?.[0]?.DocDocNum;
      if (docPicName) {
        this._ss.checkIfPDFExistInServer(this.pdfFolderLookup, docPicName).subscribe({
          next: (value: any) => {
            if (value && value.pdf) {
              this.doesPDFExistInServer = true;
              this.pdfFilepath = this.formatStringWithEncodedSlashes(value.pdf);
            } else {
              this.doesPDFExistInServer = false;
              this.pdfFilepath = null;
            }
          },
          error: () => {
            this.doesPDFExistInServer = false;
            this.pdfFilepath = null;
          },
        });
      }
    }

    this.doctypeName = this.EachClientEachOrder[0].DocTypeName ?? 'אסמכתא';
  }

  formatStringWithEncodedSlashes(str: string) {
    if (!str) return '';
    return str.replace(/\//g, '%2F').replace(/\\/g, '%5C');
  }

  handleClosePopup() {
    this.isEmailPickPopupOpen = this.emailSentSuccessfully = false;
  }

  loadingEmailSend = false;
  emailSentSuccessfully = false;

  handleSubmitEmail() {
    this.loadingEmailSend = true;

    let email = '';

    switch (this.emailRadios.value) {
      case 'client':
        email = this.OneClientInfo?.CustEmail || this.OneClientInfo?.CustEMail || '';
        break;
      case 'user':
        email = this._user.agentEmail$.value || '';
        break;
      case 'custom':
        email = this.emailInput.value || '';
        break;

      default:
        break;
    }

    if (!email) {
      alert('אנא הזן כתובת דוא"ל תקפה.');
      this.loadingEmailSend = false;
      return;
    }

    if (!this.pdfFilepath) {
      alert('קובץ ה-PDF אינו זמין לשליחה.');
      this.loadingEmailSend = false;
      return;
    }

    this._ss
      .sendPDFThroughEmail(
        email,
        this.pdfFilepath,
        this.EachClientEachOrder[0]?.DocDocNum || '',
        this.Client_Id || this.OneClientInfo?.ClientId || ''
      )
      .subscribe({
        next: (res) => {
          this.loadingEmailSend = false;
          this.emailSentSuccessfully = true;
        },
        error: (err) => {
          console.error('Error sending PDF through email:', err);
          alert('ישנה תקלת תקשורת, אנא נסה שנית או מאוחר יותר.');
          this.loadingEmailSend = false;
        },
      });
  }

  markProductsWithItemPicName() {
    this.allProductsRecord$.pipe(take(1)).subscribe((allProductsRecord) => {
      for (const product of this.EachClientEachOrder$.value) {
        product.ItemPicName ||= allProductsRecord[product.DocItemCode]?.ItemPicName;
      }
    });
  }

  public BackToMismachim() {
    this.router.navigate(['mismachim']);
  }

  public DuplicateOrder(
    Doc: typeof this.doctypeDisplay$ extends Observable<Array<infer T>> ? T : never
  ) {
    const AllOrder = [];

    const clientID = Doc.lines[0].Client_Id;
    const Type = Doc.doctype;
    const company = Doc.lines[0].Company;

    const newDate = new Date();

    for (let x = 0; x < Doc.lines.length; x++) {
      const original = Doc.lines[x];
      const order: Partial<Order> = {
        Stock: original.Stock,
        ProductId: original.ProductId,
        Product_Name: original.Product_Name,
        Price: original.NetPrice,
        PermPrice: original.PermPrice,
        ItemPack: original.ItemPack,
        TeudaQuantity: original.TeudaQuantity,
        TeudaPackQuantity: original.TeudaPackQuantity,
        TeudaBonusQuantity: original.TeudaBonusQuantity,
        YehidotPrice: original.TeudaQuantity * original.NetPrice,
        ArizotPrice: original.TeudaPackQuantity * original.ItemPack * original.NetPrice,
        NetPrice: original.NetPrice,
        ItemBarcode: original.ItemBarcode,
        TeudaItemRemark: '',
        TeudaRemark: '',
        ChangePrice: original.ChangePrice,
        ChangeDiscount: original.Discount,
        ItemPicName: original.ItemPicName,
        BD: original.BD,
        BP: original.BP,
        BM: original.BM,
        BS: original.BS,
        MinPrice: original.MinPrice,
        qt: original.qt,
        PKD: +original.PKD,
        CPP: original.CPP,
        Ptve: this._ss.VersionNumber,
        TeudaTotalRow: original.NetPrice * original.TotalQty,
        Duplicate: 'false',
        DuplicateOrder: 'true',
        IfChangePriceOrDisc: OrderState.changedBothDiscountAndPrice,
        PriceInInput: original.PriceInInput,
        TeudaNum: newDate.getTime() + '000' + this._ss.AgentIdConnected,
        TeudaCreateDate: newDate.toISOString(),
        TeudaNumDupFrom: original.TeudaNum,
      };

      AllOrder.push(order);
    }

    localStorage.setItem('AllOrder' + clientID + Type + company, JSON.stringify(AllOrder));

    this.ConfirmPop = true;
    this.PopDuplicate = false;
  }

  public Exit() {
    this.ConfirmPop = false;
  }

  public WatchOrderDuplicate() {
    this.router.navigate(['clients']);
  }

  async handleSendByWhatsApp() {
    const custServer = this._ss.CustomerInformation.CustServer;
    const url = custServer + '/mobil/download-image/' + this.pdfFilepath;
    await this.downloadAndSharePdf(url, `Doc_${this.EachClientEachOrder[0]?.DocDocNum}.pdf`);
  }

  async downloadAndSharePdf(pdfUrl: string, fileName = 'document.pdf') {
    try {
      const response = await fetch(pdfUrl);
      const blob = await response.blob();

      const file = new File([blob], fileName, {
        type: 'application/pdf',
      });

      // Check browser support
      if ((navigator as any).canShare && (navigator as any).canShare({ files: [file] })) {
        await navigator.share({
          title: 'PDF Document',
          text: 'Please find the attached PDF',
          files: [file],
        });
      } else {
        // Fallback: download only
        this.downloadBlob(blob, fileName);
      }
    } catch (error) {
      console.error('Error downloading or sharing PDF:', error);
      alert('שגיאה בהורדת המסמך');
    }
  }

  downloadBlob(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }
}
