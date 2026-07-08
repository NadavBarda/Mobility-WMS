export type TotalAgentPerDay = {
  ag: string;
  agn: string;
  sum1: number;
  td: string;
  cm: number;
};

export type AgentPerDay = {
  cl: string;
  cn: string;
  sum1: number;
  tn: string;
  dn: string;
};

export type AgentPerDayWithSingleDay = {
  it: string;
  itn: string;
  qt: number;
  pk: number;
  unt: number;
  bns: number;
  net?: number;
  prc: number;
  dsc: number;
  rem: string;
};

export type TeudaFromAllTeudot = {
  TeudaNum: string;
  TeudaType: number;
  Client_Id: string;
  TeudaCreateDate: string;
  ProductId: string;
  TeudaLineNum: number;
  ProductName: string;
  TeudaQuantity: number;
  TeudaPackQuantity: number;
  TeudaBonusQuantity: number;
  TeudaBonusPackQuantity: number;
  TeudaPrice: number;
  TeudaItemNetPrice: number;
  TeudaItemProfit: number;
  TeudaItemDiscount: number;
  TeudaItemRemark: string;
  TeudaRemark: string;
  TeudaTotalRow: number;
  TeudaTotalSumBrouto: number;
  TeudaTotalSumBeforeVat: number;
  TeudaTotalSumVat: number;
  TeudaTotalSum: number;
  TeudaProfit: number;
  TeudaSupplyDate: string;
  TeudaVat: number;
  TeudaDiscount: number;
  TeudaAgent: string;
  CartId: number;
  Client_Name: string;
  Amount: number;
  Arizot: number;
  User_Name: string;
  TeudaStatus: number;
  PrintStatus: number;
  EmailStatus: number;
  CustEmail: string;
  RecordId: number;
  TeudaNumDupFrom: string;
  TuedaErpDocNum: string;
  TeuddaErpErrMessage: string;
  TeudaRemark1: string;
  TeudaRemark2: string;
  TeudaRemark3: string;
  TeudaRemark4: string;
  TeudaRemark5: string;
  TeudaDeliveryAddr: string;
  TeudaDeliveryCity: string;
  TeudaRef: string;
  TeudaCompany: number;
  TeudaUnitPerPack: number;
  IfChangePriceOrDisc: number;
  TotalLines: number;
  PicName: string;
  Stock: number;
  Latitude: string;
  Longitude: string;
  ItemPack: number;
};

export type TDataOneStringTeuda = {
  DATAString: string;
  TeudaNum: string;
  TeudaType: number;
  AgentID: string;
  TeudaDate: string;
  Status: number;
  Client_Name: string;
  TeudaTotalSum: number;
  TotalLines: number;
  TeudaRemark: string;
  Company: number;
  TeudaNewNum: string;
  TruckNum: string;
};

export type SeeOneHov = {
  AgentId: string;
  DocCustCode: string;
  DocDocNum: string;
  DocDocType: number;
  DocCreateDate: string;
  DocItemCode: string;
  DocLineNum: number;
  DocItemName: string;
  DocQuantity: number;
  DocPackQuantity: number;
  DocPrice: number;
  DocDiscount: number;
  DocItemRemark: string;
  DocRemark: string;
  DocTotalRow: number;
  DocTotalSum: number;
  DocTotalSumVat: number;
  DocSupplyDate: string;
  DocOrderBy: number;
  DocPicName: string;
  Company: number;
  DocTypeName: string;
  Client_Name: string;
};

export type GetAllPrices = {
  IC: string;
  qt: number;
  ClientId: string;
  NumOfTimes: number;
  DocPrice: number;
  DocDiscount: number;
  docquantity: number;
  discount: number;
  company: number;
  Stock: number;
  Product_Name: string;
  ProductId: string;
  BP: number;
  BD: number;
  BS: number;
  SpecByLevel: number;
  IDGR: string;
  BM: number;
  ItemBarcode: string;
  IGC: string;
  ItemPack: number;
  ItemPicName: string;
  MinPrice: number;
  Price: number;
  RE: string;
  BB: number;
  ItemExtra1: string;
  PKD: number;
  CPP: number;
  NetPrice: number;
  DocNetPrice: number;
  DocCreateDateDisplay: string;
};

export type AgentGoals = {
  AgentCode: string;
  AgentName: string;
  Year: string;
  Month: string;
  Yaad: null | number;
  Yaad2: null | number;
  Tot: number;
  Ltot: number;
};

export type AdminAgentsSalesSecond = {
  ag: string;
  YY: number;
  tot: number;
  ltot: number;
  ahuz: number;
  cm: number;
};

export interface AdminAgentsSalesThird extends AdminAgentsSalesSecond {
  mm: number;
}

export type BIReports = Record<string, string | number>;

export type VisitsPlannedVsUnplanned = {
  ActivityID: string;
  OwnerAgentID: string;
  AgentName: string;
  ClientID: string;
  docdate: string;
  company: number;
  clientname: string;
  TeudaTotalSumBeforeVat: number;
  Remark: string;
  ResDesc: string;
  ResonID: string;
  PicName?: string;
  IfNotPlaned: typeof visistsPlannedVsUnplannedStatuses[number];
};

export const visistsPlannedVsUnplannedStatuses = ['0', '1', '2', '3'] as const;

export type BanksList = {
  Bank_Name: string;
  Bank_Code: number;
  Branch_Name: string;
  Branch_Code: number;
};

export type HovotHeaders = {
  AgentId: string;
  DebtCustCode: string;
  DebtDocNum: string;
  DebtDocType: number;
  DebtDocCreateDate: Date;
  DebtDocToPayDate: Date;
  DebtDocTotal: number;
  DebtDocOpenToPay: number;
  DebtRemark: string;
  DebtColor: string;
  Company: number;
  DocTypeName?: any;
};

export type ProductCommentSelect = {
  itm: string;
  rem: string;
  cm: number;
  ag: string;
  teudatype?: number;
};

export interface Reasons {
  ag: string;
  cm: string;
  rid: string;
  rds: string;
  pic: number;
  rem: number;
}

export type YaadGvia = {
  cm: string;
  agentid: string;
  yy: number;
  mm: number;
  tothov: number;
  gviathismonth: number;
  ahuzgvia: number;
  agentname: string;
};

export type DailyReportEachTeuda = {
  Stock: number;
  ProductId: string;
  Product_Name: string;
  Price: number;
  ItemPack: number;
  ItemBarcode: string;
  ItemPicName: string;
  BD: number;
  BP: number;
  BM: number;
  MinPrice: number;
  qt: number;
  BS: number;
  PKD: number;
  CPP: number;
  ChangePrice: number;
  ChangeDiscount: number;
  YehidotPrice: number;
  ArizotPrice: number;
  TeudaQuantity: number;
  TeudaPackQuantity: number;
  TeudaBonusQuantity: number;
  IfChangePriceOrDisc: number;
  TeudaBonusPackQuantity: number;
  TeudaRemark: string;
  TeudaItemRemark: string;
  Duplicate: string;
  DuplicateOrder: string;
  PermPrice: number;
  PriceInInput: number;
  Ptve: string;
  StatusInsertItem: string;
  TeudaNum: string;
  TeudaCreateDate: string;
  TeudaTotalRow: number;
  CPPTotalRow: number;
  TeudaType: number;
  Client_Id: string;
  TeudaLineNum: number;
  ProductName: string;
  TeudaPrice: number;
  TeudaItemNetPrice: number;
  TeudaItemProfit: number;
  TeudaItemDiscount: number;
  TeudaTotalSumBrouto: number;
  TeudaTotalSumBeforeVat: number;
  TeudaTotalSumVat: number;
  TeudaTotalSum: number;
  TeudaProfit: number;
  TeudaSupplyDate: string;
  TeudaVat: number;
  TeudaDiscount: number;
  TeudaAgent: string;
  CartId: number;
  Client_Name: string;
  Arizot: number;
  Amount: number;
  User_Name: string;
  TeudaStatus: string;
  PrintStatus: string;
  EmailStatus: string;
  CustEmail: string;
  TeudaNumDupFrom: string;
  TuedaErpDocNum: string;
  TeuddaErpErrMessage: string;
  TeudaRemark1: string;
  TeudaRemark2: string;
  TeudaRemark3: string;
  TeudaRemark4: string;
  TeudaRemark5: string;
  TeudaDeliveryAddr: string;
  TeudaDeliveryCity: string;
  TeudaRef: string;
  TeudaCompany: number;
  TeudaUnitPerPack: number;
  TotalLines: number;
  PicName: string;
  Longitude: string;
  Latitude: string;
  TeudaTypeName: string;
  Tve: string;
  Sent: string;
  hasSendDiscount1: boolean;
  TeudaDate: string;
};

export type VisitClient = {
  VisitID: string;
  ClientID: string;
  CreateDate: string;
  ResonID: string;
  Remark: string;
  ClientName: string;
  company: number;
  Latitude: string;
  Longitude: string;
  ResDesc: string;
  AgentID: string;
  VisitTimeZone: string;
  DATAString: string;
};

export type DashbordTeudot = {
  TeudaNum: string;
  TeudaType: number;
  AgentID: string;
  TeudaDate: string;
  Status: number;
  TeudaStatus: number;
  Client_Name: string;
  TeudaTotalSum: number;
  TotalLines: number;
  TeudaRemark: string;
  Company: number;
  TeudaNewNum: string;
  TuedaErpDocNum: string;
  Num1: string;
  Type1: number;
  TeudaShowDate: string;
  TeudaShowTime: string;
  Color?: string;
  TeudaProfit?: number;
  SupplyDate?: string;
  TeudaSupplyDate?: string;
  TeudaTypeName?: string;
  TeudaDeliveryCity?: string;
  CompanyName?: string;
  TruckNum?: string;
  PrintStatus?: number;
};

export interface ClientExtraData {
  AgentID: string;
  ClientID: string;
  HeadLineStr: string;
  DataLineStr: string;
  IfUrl: string;
  orderby: number;
  company: number;
  InternalUrl: string;
}

export type OpenOrdersResponse = {
  ClientId: string;
  ClientName: string;
  OrderNum: string;
  OrderType: number;
  OrderTypeName: string;
  OrderDate: string;
  ProductId: string;
  ProductName: string;
  Quantitiy: number;
  Price: number;
  Discount: number;
  AgentId: string;
  Company: string;
};

export type TeudotHistoryResponse = {
  AgentId: string;
  Client_Name: string;
  dtorder: string;
  DocRemark: string;
  DocCustCode: string;
  DocDocNum: string;
  DocDocType: number;
  DocCreateDate: string;
  DocTotalSum: number;
  DocTotalSumVat: number;
  DocSupplyDate: string;
  Company: number;
  DocTypeName: string;
  DocDriver?: string;
  DocPicName?: string;
};

export type VanSalePrintHistory = {
  TeudaNum: string;
  ClientName: string;
  PDFDate: string;
  PDFFile: string;
};

export type AllocationsReportResponse = {
  agent: string;
  agentname: string;
  productid: string;
  productname: string;
  fromdate: string;
  todate: string;
  muktze: number;
  nutzal: number;
  yetra: number;
  status: string;
};
