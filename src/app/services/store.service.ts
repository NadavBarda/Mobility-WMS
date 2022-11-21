import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, Subscription } from 'rxjs';
import { AllProducts , AllGroupDiscounts , CustItemSales , CustomerInformationMobility , MlayRes , SQLError , SQLResponse , Submanagers , Users } from '../Interfaces/map-all-interfaces';
import { SQLErrorObject } from '../Interfaces/sqlerror';
// import { catchError, timeout } from 'rxjs/operators';
// import { of } from 'rxjs';

type ResponseFromExpress<T> = SQLResponse<T> | SQLError

// type LeanResponseFromExpress<T> = T[] | SQLErrorObject | SQLError | string


//? Don't want to use encodeURI(), looks ugly and harder to debug after. Might have to use eventually if no choice - instead of manually adding all possibilities...
const formatStringWithEncodedSlashes = (str: string) => str.replace(/\//g, '%2F').replace(/\\/g, '%5C')


@Injectable({
  providedIn: 'root'
})
export class StoreService {

  constructor(public http: HttpClient) { }

  public UserNameConnected
  public UserIdConnected
  public AgentIdConnected

  public OneClientInfo = null
  public DocTypeName = null
  public DocType = null
  public DocTypeShrion = null

  allDoctypeNames

  public OneClientInfoDebt
  public AllOrdersDetailsClient = null
  public TeudaNumForSeeTeudaInner
  public TeudotPerClient
  public EachClientEachOrder
  public EachClientEachHov

  public ProductInProductPage = null
  public ProductInProductSectionToGoBack = null
  public SpecPriceSs = null
  public VCust = null

  public ItemExtra = []

  public BackFromClientCard = false

  public TeudotDetails = null

  public TeudotDetailsEach
  public Teudot = null
  public TeudotAll = null
  public Betipul = 0
  public MivzaA = null

  public ClientFromDohot = 0

  public SearchStyle = 1

  public AllClientsTwoCompanys = []

  public SeeTotalPrice

  public ShowAshraiOnHovot

  public AllTeudotAgent

  public FromProductsToDohot = false

  public CompanyNumForDuplicate

  public OrderInProcess = false

  public VersionNumber = "V622.6"

  public SaveTeudotDohot = null

  public AdminCompanyTeudot = 1

  public NoObligoCheck = 0

  public CheckMinPrice = 0

  public HearotHeadForTeuda

  // hearotForTeuda = []
  selectHearotForTeuda = []

  public Heara1 = 0
  public Heara2 = 0
  public Heara3 = 0
  public Heara4 = 0
  public HearaNewOrder1 = ""
  public HearaNewOrder2 = ""
  public HearaNewOrder3 = ""
  public HearaNewOrder4 = ""
  public HearaNewOrder5 = ""

  public AllSavedMahlakot = null
  public SaveMainGroups = null

  public AllClientsHold = null

  public AllClientsHoldSearch = "חיפוש"
  public ClientForRETURN = "null"

  public BlockMlayParam3 = true
  public TeudaNumForMismachim
  public AllMismachimClient
  public SeeArizot = true

  public AutoMoveHovot = 0

  public AllProductsInfo = null
  public AllProductsPricess = null
  public ProductCompany = null

  public BackToProductsFromTeuda = null

  public BackToProductsFromTeudaSectionName = null

  //CustNum From AgentList
  public CustNum
  //CustomerInformation From Mobility
  public CustomerInformation = null

  public FilterMigvan = null

  public Mehironim = null

  public CompanyName = null
  public CompanyNum = null

  public ParamBitzoimClientCard = null
  public allGroupDiscounts = []

  valueAddedTax = 0

  adminBizoaSearchArrays: { DocArr?: string[], AgentArray?: string[] } = {}

  agentsOfSubmanager = []

  isMovingToDohot = false;

  shouldGetToAgentBizoa

  isLocalhost = location?.href?.includes('localhost')

   environmentApiUrl =  window?.location?.href?.split?.(':')?.[0] == 'http' && !this.isLocalhost ? environment.HTTP.api_url : environment.HTTPS.api_url


  isOnline = true
  onlineObs$: Observable<Event>
  // onlineSub = new Subscription()

  offlineObs$: Observable<Event>
  connectionChangeSub$ = new Subscription()

  currentlyChosenDebt

  allProductsSearchForTeudaCheck

  openDohotThirdOnAgent
  openDohotFourthOnAgent

  prefersHovotFullTableDesign = false

  receipts = []

  //===========================================================================================================================================>
  //Email
  public Email(body) {
    return this.http.post(this.environmentApiUrl + '/Email', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })

  }
  //===========================================================================================================================================>


  public isConnectionFastEnough() {
    return (window && window?.navigator && window.navigator['connection'] && window.navigator['connection']['downlink'] && window.navigator['connection']['downlink'] > 0.5) ?? true
  }


  padTroublesomeCharacterWithSlash(string: string) {
    return string.replaceAll('\\', '\\\\').replaceAll('\*', '\\\*').replaceAll('\+', '\\\+').replaceAll('\)', '\\\)').replaceAll('\(', '\\\(')
  }

  roundNumberTo2Decimals(num:number|string){
    return Intl.NumberFormat("en-US", {maximumFractionDigits: 2}).format(+num)
  }



  ////////////////////////////////
  //check CustNum User (0) ---> (בדיקת מספר חברה בשרת מוביליטי)

  public GetCustInfo(CustomerNumber) {

    return this.http.get<ResponseFromExpress<CustomerInformationMobility>>(this.environmentApiUrl + '/mobility/custinfo/' + CustomerNumber)

    //
    // return this.http.get("https://webclient.mobilityltd.net:3000"+'/mobility/custinfo/'+CustomerNumber)

  }
  //==============================================================================================================================================>

  //Login User (1) ---> (התחברות למערכת)

  public loginService(UserName, Password) {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/login/' + UserName + '/' + Password)
  }

  public loginServiceDisconnected(UserName) {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/logindisconnected/' + UserName)
  }

  //==============================================================================================================================================>

  //changed logged CONNECT (2) ---> ( שינוי התחברות ל 1 )

  public UpdateUserLoggedConnect(body) {
    return this.http.post(this.CustomerInformation.CustServer + '/mobil/changeconnlog', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })
  }

  //==============================================================================================================================================>

  //changed logged DISCONNECT (3) ---> ( שינוי התחברות ל 0 )

  public UpdateUserLogged(body) {
    return this.http.post(this.CustomerInformation.CustServer + '/mobil/changelogged', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })
  }

  // change password

  changeAgentPassword(body){

    return this.http.post(this.CustomerInformation.CustServer + '/mobil/users/change-password', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })
  }

  //==============================================================================================================================================>

  //GetAllClients (4) ---> (כל הלקוחות)

  public GetAllClients() {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/clients/' + this.AgentIdConnected)
  }

  //==============================================================================================================================================>

  //GetAllProducts (5) ---> (מוצרים לפתיחה על הדף)

  public GetAllProducts() {
    return this.http.get<ResponseFromExpress<AllProducts>>(this.CustomerInformation.CustServer + '/mobil/user/allproducts/' + this.AgentIdConnected)
  }

  public GetAllProductsandpricesnew() {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/allproductspricessnew/' + this.AgentIdConnected)
  }


  //==============================================================================================================================================>

  //GetAllProducts (6) ---> (כל המוצרים לאחר סינון)

  public GetVCust() {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/client/productsbyuser/' + this.OneClientInfo.ClientId + "/" + this.AgentIdConnected)
  }
  //==============================================================================================================================================>

  //GetAllProductsByNumberOfTimes (7) ---> (תדירות)

  public GetAllProductsnumoftimes() {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/products/byclientid/numoftimes/' + this.OneClientInfo.ClientId + "/" + this.AgentIdConnected + '/' + this.OneClientInfo.company)
  }

  //==============================================================================================================================================>

  //GetAllProductsByDocCreateDate (8) ---> (היסטוריה)

  public GetAllProductsdoccreatedate() {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/products/byclientid/doccreatedate/' + this.OneClientInfo.ClientId + "/" + this.AgentIdConnected + '/' + this.OneClientInfo.company)
  }

  //==============================================================================================================================================>

  //GetAllProductsByErp (9)  ---> (מוצרים חדשים)

  public GetAllProductserp() {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/products/byclientid/erp/' + this.OneClientInfo.ClientId + "/" + this.AgentIdConnected + '/' + this.OneClientInfo.company)
  }

  //==============================================================================================================================================>

  //GetllDocsType (10) ---> (סוגי תעודות)

  public GetDocsType() {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/docstype')
  }

  //==============================================================================================================================================>

  //GetAllClientChoosenDebt (11) ---> (טבלת מספר תעודות חובות)

  public GetOneClientInfoDebt(ClientId) {

    ClientId = formatStringWithEncodedSlashes(ClientId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/clients/one/debt/' + ClientId + "/" + this.AgentIdConnected + "/" + this.OneClientInfo.company)
  }

  public GetAllClientsInfoDebt() {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/clients/all/debt/' + this.AgentIdConnected)
  }

  //==============================================================================================================================================>

  //GetAllClientChoosenDebtEachDebt (12) ---> (טבלת חוב לכל תעודת חוב לפי מספר תעודה)

  public SeeOneHovTeudaService(ClientId, DocDocNum) {

    ClientId = formatStringWithEncodedSlashes(ClientId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/clients/one/debt/teuda/' + ClientId + '/' + DocDocNum + "/" + this.AgentIdConnected + "/" + this.OneClientInfo.company)
  }

  //==============================================================================================================================================>

  //GetAllTeudotForOneClient (13) ---> (כל התעדות)

  public GetAllTeudot() {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/teudot/' + this.AgentIdConnected + "/" + this.OneClientInfo.ClientId)
  }

  //==============================================================================================================================================>

  //VerifyClientTeudaNumberForOrder (14) ---> (בירור מספר תעודה)

  public GetUpdatedNewNumber(number) {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/client/numbernew/' + number)
  }

  //==============================================================================================================================================>

  //UpdateClientTeudaNumberPlusOne (15) ---> (שינוי מספר תעודה +1)

  public ChangeNumber(body) {
    return this.http.post(this.CustomerInformation.CustServer + '/mobil/changenumber', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })
  }

  //==============================================================================================================================================>

  //InsertItemsToTeuda (16) ---> (הכנסת ההזמנה לתעודה)

  public AllOrderString(body) {
    return this.http.post(this.CustomerInformation.CustServer + '/mobil/allorder', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })

  }

  public AllOrderStringExpended(body) {
    return this.http.post(this.CustomerInformation.CustServer + '/mobil/allorderexpended', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })

  }

  //==============================================================================================================================================>

  //get groups for products(17) ---> (קבלת מחלקות)

  public GetGroups() {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/productsgroups/' + this.AgentIdConnected)
  }

  //==============================================================================================================================================>

  //confirmed order(18) ---> ( אישור הזמנה)

  public CheckConfirmedOrder(number) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/client/confirmedorder/' + number)
  }

  //==============================================================================================================================================>

  //get spec prices(19) ---> (מחירים מיוחדים)

  public GetAllPrices() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/specprice/' + this.OneClientInfo.ClientId + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.company)
    // .pipe(timeout(10),catchError(e=>of(new HttpErrorResponse({error:'not found',status:404}))))

  }

  public GetAllPricesAll() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/specpriceall/' + this.AgentIdConnected)

  }

  public GetAllPricesDohot(ClientId, company) {

    ClientId = formatStringWithEncodedSlashes(ClientId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/specprice/' + ClientId + '/' + this.AgentIdConnected + '/' + company)

  }

  getCustItemSales(ProductId,company = 1){

    ProductId = formatStringWithEncodedSlashes(ProductId)


    return this.http.get<ResponseFromExpress<CustItemSales>>(this.CustomerInformation.CustServer + '/mobil/vcustitemsales-customers/' +ProductId+'/'+ this.AgentIdConnected + '/' + company)
    // http://localhost:1000/mobil/vcustitemsales/98/1

  }
  getCustItemSalesProducts(ClientId,company = 1){

    ClientId = formatStringWithEncodedSlashes(ClientId)


    return this.http.get<ResponseFromExpress<CustItemSales>>(this.CustomerInformation.CustServer + '/mobil/vcustitemsales-products/' +ClientId+'/'+ this.AgentIdConnected + '/' + company)


  }

  //==============================================================================================================================================>

  //comments(20) ---> (הערות)

  public GetHearotPerProduct(id: string) {

    id = formatStringWithEncodedSlashes(id)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/productcomments/' + id + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.company)

  }

  public GetHearotPerProductClients(id) {

    id = formatStringWithEncodedSlashes(id)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/productcommentsclients/' + id + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.company + '/' + this.OneClientInfo.ClientId)

  }

  //==============================================================================================================================================>
  //teudot per agent(21) ---> (תעודות לסוכן)

  public GetAllTeudotPerAgentReport() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/agentteudot/' + this.AgentIdConnected)

  }

  //==============================================================================================================================================>
  //teudot details per agent(22) ---> (  פרטי תעודות לסוכן  )

  public GetAllTeudotPerAgentReportDetails() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/detailsagentteudot/' + this.AgentIdConnected)

  }

  //==============================================================================================================================================>
  //mivza  per client(23) ---> (    מבצעים  )

  public Mivza() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/mivza/' + this.OneClientInfo.ClientId + "/" + this.AgentIdConnected + '/' + this.OneClientInfo.company)
    // .pipe(timeout(10000))

  }
  //==============================================================================================================================================>
  //get shirion(24) ---> (שריון)

  public GetAllPricesShirion() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/shirion/' + this.OneClientInfo.ClientId + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.company)

  }

  public GetAllPricesShirionAll() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/shirionall/' + this.AgentIdConnected)

  }
  //==============================================================================================================================================>
  //get companys(25) ---> (טבלת חברות)

  public GetComppanys() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/companys' + "/" + this.AgentIdConnected)

  }
  //==============================================================================================================================================>
  //get doctypes per client(26) ---> ( סוגי תעודות ללקוח)

  public GetDoTypePerClient(ClientId, company) {

    ClientId = formatStringWithEncodedSlashes(ClientId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/doctypesperclient' + "/" + ClientId + '/' + this.AgentIdConnected + '/' + company)

  }

  public GetDoTypePerClientAll() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/doctypesperclientall' + "/" + this.AgentIdConnected)

  }
  //==============================================================================================================================================>
  //get dOPen Checks per client(27) ---> ( צקים פתוחים ללקוח)

  public GetAllOpenChecksPerClient() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/checks' + "/" + this.OneClientInfo.ClientId + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.company)

  }
  //==============================================================================================================================================>
  //get dOPen Checks per client(27) ---> ( צקים פתוחים ללקוח)

  public GetSpecPricesForSave() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/specpricesforsave')

  }
  //==============================================================================================================================================>
  //mlay refresh  (28) ---> ( רענון מלאי  )

  public RefreshMlayService() {

    return this.http.get<ResponseFromExpress<MlayRes>>(this.CustomerInformation.CustServer + '/mobil/user/mlay/' + this.OneClientInfo.company)
  }

  public RefreshMlayServiceDefault1() {

    return this.http.get<ResponseFromExpress<MlayRes>>(this.CustomerInformation.CustServer + '/mobil/user/mlay/' + 1)
  }
  //==============================================================================================================================================>
  //Get Historya Parit(29) ---> ( היסטוריה פריט)

  public GetAllHistoryaParitClientService(ProductId) {

    ProductId = formatStringWithEncodedSlashes(ProductId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/historyaparit' + "/" + this.OneClientInfo.ClientId + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.company + '/' + ProductId)

  }
  //==============================================================================================================================================>
  //get bizoim(30) ---> (ביצועים סוכן)

  public GetBizoim() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimmonths' + '/' + this.AgentIdConnected)

  }

  getBizoimOfAgent(ag) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimmonths/' + ag)
  }
  //==============================================================================================================================================>
  //get bizoim lekohot(31) ---> (  ביצועים לקוחות)

  public GetBizoimLekohot() {


    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimlekohot' + '/' + this.AgentIdConnected)

  }

  public GetBizoimLekohotYear() {


    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimlekohotyear' + '/' + this.AgentIdConnected)

  }

   GetBizoimLekohotYearCustomAgent(agent=0) {


    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimlekohotyear' + '/' + agent)

  }

  getBizoimYaadim(cm = 1) {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/goals-agent-yaadim/' + this.AgentIdConnected + '/' + cm)
  }


  //==============================================================================================================================================>
  //get bizoim lekohot each(32) ---> ( כל אחד ביצועים לקוחות)

  public EachClientDohot(ClientId, Company, Month, Year, AgentId = this.AgentIdConnected) {

    ClientId = formatStringWithEncodedSlashes(ClientId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimeachclient' + '/' + ClientId + '/' + AgentId + '/' + Company + '/' + Month + '/' + Year)

  }


  public EachClientDohotYear(ClientId, Company, Year, AgentId = this.AgentIdConnected) {

    ClientId = formatStringWithEncodedSlashes(ClientId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimeachclientyear' + '/' + ClientId + '/' + AgentId + '/' + Company + '/' + Year)

  }

  //==============================================================================================================================================>
  //get one teudat(33) ---> (תעודה אחת)

  public GetOneTeudaDohot(number) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/oneteuda' + '/' + number)

  }

  //==============================================================================================================================================>
  //Historya Agent (34) ---> (היסטוריה סוכן)

  public GetAllTeudotAgentNew() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/agenthistory' + '/' + this.AgentIdConnected)

  }

  public GetAllTeudotAgentNewClient(ClientId) {

    ClientId = formatStringWithEncodedSlashes(ClientId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/agenthistoryclient' + '/' + this.AgentIdConnected + '/' + ClientId+(this.CompanyNum ? '?cm='+this.CompanyNum:''))

  }


  //==============================================================================================================================================>
  //Historya Agent teuda(35) ---> (היסטוריה סוכן תעודה)

  public GetOneTeudaAgentNew(DocDocNum, Company, AgentId = this.AgentIdConnected) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/teudahistory' + '/' + DocDocNum + '/' + Company + '/' + AgentId)

  }

  //==============================================================================================================================================>
  //changed admin true (36) ---> (הוספת מנהל דשבורד)

  public UpdateAdminOn(body) {
    return this.http.post(this.CustomerInformation.CustServer + '/mobil/adminon', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })
  }
  //==============================================================================================================================================>
  //changed admin false (37) ---> ( הורדת מנהל דשבורד)

  public UpdateAdminOff(body) {
    return this.http.post(this.CustomerInformation.CustServer + '/mobil/adminoff', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })
  }
  //==============================================================================================================================================>
  //changed order status admin (38) ---> ( שינוי סטטוס הזמנה ל 1 )

  public ConfirmOrderAdmin(body) {
    return this.http.post(this.CustomerInformation.CustServer + '/mobil/orderstatus', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })
  }
  //==============================================================================================================================================>
  //bizoim gvia etc (38) ---> ( ביצועים גבייה )
  public GetBizoimGvia() {


    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimgvia' + '/' + this.AgentIdConnected)

  }
   GetBizoimGviaCustomAgent(agent='0') {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimgvia' + '/' + agent)

  }

  public GetBizoimGviaYearSelected(Year) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimyear' + '/' + this.AgentIdConnected + '/' + Year)

  }
   GetBizoimGviaYearSelectedCustomAgent(Year,agent=0) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimyear' + '/' + agent + '/' + Year)

  }

  public GetBizoimGviaYearMonthSelected(Year, Month) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimmonth' + '/' + this.AgentIdConnected + '/' + Year + '/' + Month)

  }

   GetBizoimGviaYearMonthSelectedCustomAgent(Year, Month, agent=0) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/bizoimmonth' + '/' + agent + '/' + Year + '/' + Month)

  }

  //==============================================================================================================================================>
  //Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin
  //admin get sales all agents(40) ---> ( מנהל מכירות כל הסוכנים)

  public AdminAgentsSales(agents = []) {

    const agentsToQuery = addAgentsQuery(agents)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/adminagentssales?'+agentsToQuery)

  }

  //admin get sales all agents Second(41) ---> ( מנהל מכירות כל הסוכנים)

  public AdminAgentsSalesSecond(company, agents = []) {

    const agentsToQuery = addAgentsQuery(agents)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/adminagentssalessecond/' + company + '?'+agentsToQuery)

  }

  //admin get sales all agents Third(42) ---> ( מנהל מכירות כל הסוכנים)

  public AdminAgentsSalesThird(ag, company) {


    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/adminagentssalesthird' + '/' + ag + '/' + company)

  }

  //admin get sales all agents Third(42) ---> ( מנהל מכירות כל הסוכנים)

  public AdminAgentsSalesFourth(mm, YY, ag, cm) {


    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/adminagentssalesfourth' + '/' + mm + '/' + YY + '/' + ag + '/' + cm)

  }

  //==============================================================================================================================================>
  //Historya Agent (43) ---> (היסטוריה סוכן)

  public GetAllTeudotAdmin(Company, agents = []) {

    const agentsToQuery = addAgentsQuery(agents)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/adminhistory' + '/' + Company + '/?'+agentsToQuery)

  }


  //==============================================================================================================================================>

  //Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin Admin
  //==============================================================================================================================================>
  //itempack (44) ---> ( אריזות )
  public GetPackOptionsService(ProductId) {

    ProductId = formatStringWithEncodedSlashes(ProductId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/itempack' + '/' + ProductId + '/' + this.OneClientInfo.company)

  }
  //==============================================================================================================================================>
  //Main Groups (45) ---> (ראשי מחלקות )

  public GetMainGroups() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/maingroups' + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.company)

  }
  //==============================================================================================================================================>
  //Second Groups (46) ---> (תת מחלקות )

  public SecondGroup(mg) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/secondgroups' + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.company + '/' + mg)

  }

  public SecondGroupSecond() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/user/secondgroupssecond' + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.company)

  }
  //==============================================================================================================================================>
  //Second Groups (47) ---> (הזמנות סוכן )

  public GetAllOrdersOneAgent() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/client/getbitzoimorders/' + this.AgentIdConnected)

  }
  //==============================================================================================================================================>
  //ADMIN see agents per days  (48) ---> (הזמנות סוכן מנהל)

  public GetAgentsList(agents = []) {

    const agentsToQuery = addAgentsQuery(agents)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/client/adminseetotalagentsperday?'+agentsToQuery)

  }
  //==============================================================================================================================================>
  //ADMIN see agents per days one agent one date  (49) ---> (שלב 2 הזמנות סוכן מנהל)

  public GetSpecificAgentAndDayService(ag, td, cm) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/client/secondstepadminseetotalagentsperday' + '/' + ag + '/' + td + '/' + cm)

  }
  //==============================================================================================================================================>
  //ADMIN see agents per days one agent one date  (50) ---> (שלב 3 הזמנות סוכן מנהל)

  public GetOneAzmanaAgentAdmonDateService(tn) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/client/oneazamana' + '/' + tn)

  }
  //==============================================================================================================================================>
  //ADMIN get products (51) ---> (מנהל - מוצרים)

  public GetAdminProducts(agents = []) {

    const agentsToQuery = addAgentsQuery(agents)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/admingetproducts?'+agentsToQuery)

  }

  //==============================================================================================================================================>
  //ADMIN get numoftimes product - clients (52) ---> ( מנהל - מוצרים - לקוחות)

  public GetNumPfTimeAllClientsPerProductService(ProductId,agents = []) {

    const agentsToQuery = addAgentsQuery(agents)


    ProductId = formatStringWithEncodedSlashes(ProductId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/productnumoftimeclients' + '/' + ProductId +'?'+agentsToQuery)

  }
  //==============================================================================================================================================>
  //ADMIN get products teuda (53) ---> (מוצר - תעודה)

  public GetProductTeudaService(ProductId, ClientId) {

    ClientId = formatStringWithEncodedSlashes(ClientId)

    ProductId = formatStringWithEncodedSlashes(ProductId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/productteudaadmin' + '/' + ProductId + '/' + ClientId)

  }
  //==============================================================================================================================================>
  //ADMIN get products teuda (54) ---> (ביקורים מנהל)

  public GetAllReportsAdmin() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/bikoradmin')

  }

  public GetAllReportsAdminnew() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/abikoradminnew')

  }

  //ADMIN get products teuda (55) ---> (ביקורים סוכן)

  public GetAllReportsAgent() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/bikoragent' + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.ClientId + '/' + this.OneClientInfo.company)

  }

  public GetAllReportsAgentnew() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/bikoragentnew' + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.ClientId + '/' + this.OneClientInfo.company)

  }

  //reasons no sale (56) ---> (סיבות אי מכירה סוכן)

  public GetAllReportsAgentReasons() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/reasons' + '/' + this.AgentIdConnected + '/' + this.OneClientInfo.company)

  }

  //==============================================================================================================================================>
  //InsertItemsToTeuda (57) ---> (הכנסת ההזמנה לתעודה)

  public BikorConfirm(body) {
    return this.http.post(this.CustomerInformation.CustServer + '/mobil/bikorinsert', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })

  }

  public BikorConfirmnew(body) {
    return this.http.post(this.CustomerInformation.CustServer + '/mobil/abikorinsertnew', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })

  }
  //==============================================================================================================================================>
  //get Hearot teuda (58) ---> (הערות תעודה)
  public GetHearotForTeuda() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/hearotforteuda')

  }
  //==============================================================================================================================================>
  //get hovot by month and year  (59) ---> ( חובות שנה חודש)

  public HovotByMonth(company, clientid) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/yearmonthhovot/' + this.AgentIdConnected + '/' + company + '/' + clientid)

  }
  //==============================================================================================================================================>
  //get Hearot parit (60) ---> (הערות לפריט)

  public GetHearotPerProductClick(ProductId) {

    ProductId = formatStringWithEncodedSlashes(ProductId)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/hearotforparit/' + this.OneClientInfo.company + '/' + this.AgentIdConnected + '/' + ProductId)
  }
  //==============================================================================================================================================>
  //headers type dohot for agent (61) ---> (כותרות דוחות לסוכן)

  public DinamicDohotFirst() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/dohotdinamicagentheaders/' + this.AgentIdConnected)
  }
  //==============================================================================================================================================>
  //dohot for agent (62) ---> ( דוחות לסוכן)

  public DinamicDohotSecond(repn) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/dohotdinamicagent/' + this.AgentIdConnected + '/' + repn)
  }

  //==============================================================================================================================================>
  //heara select for teuda (63) ---> ( סלקט בערה לתעודה)

  public SelectHearot(company = this.OneClientInfo.company) {



    return this.http.get(this.CustomerInformation.CustServer + '/mobil/SelectHearot/' + this.AgentIdConnected + '/' + company)
  }

  public SelectHearotsupply() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/SelectHearotsupply/' + this.AgentIdConnected + '/' + this.OneClientInfo.company + '/' + this.OneClientInfo.ClientId)
  }
  //==============================================================================================================================================>
  //migvan(64) ---> (מגוון)
  public GetMigvanFilterNew() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/migvan/new/' + this.AgentIdConnected)

  }
  //==============================================================================================================================================>
  //prices(65) ---> (מחירונים)
  public GetPricesNew() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/prices/new/' + this.AgentIdConnected)

  }
  //==============================================================================================================================================>
  //prices(66) ---> (מסלולים)
  public GetMaslol() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/maslol/' + this.AgentIdConnected)

  }
  //==============================================================================================================================================>
  // =====> הנחות קבוצתיות לפי חברה

  public GetGroupDiscounts() {

    return this.http.get<SQLResponse<AllGroupDiscounts> | SQLError>(this.CustomerInformation.CustServer + '/mobil/user/allGroupDiscountsWithDiscount/' + this.AgentIdConnected)

  }

  getDiscountedItemsOnEntryToProducts() {
    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/user/allProductstoDiscounts/${this.OneClientInfo.ClientId}/${this.AgentIdConnected}/${this.OneClientInfo.company}`)
  }

  //==============================================================================================================================================>
  //Truck To Teuda(67) ---> (שיוך משאית לתעודה)
  public UpdateTDataOneStringTruck(body) {

    return this.http.post(this.CustomerInformation.CustServer + '/mobil/TruckToTeuda', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })

  }

  //Truck To Teuda(68) ---> (שיוך משאית לתעודות)
  public UpdateTDataOneStringTruckAll(body) {

    return this.http.post(this.CustomerInformation.CustServer + '/mobil/TruckToTeudaAll', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })

  }
  //==============================================================================================================================================>
  //Dohot Motzar Lekohot(69) ---> (דוחות מוצר לקוחות)

  public GetProductNumPerClients(id) {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/dohotmotzarlekohot/' + id + '/' + this.AgentIdConnected)

  }

  //==============================================================================================================================================>
  //Dohot Motzar Lekohot(69) ---> (דוחות מוצר לקוחות)

  public AgentsForAdmin() {

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/agentsforadmin/' + this.AgentIdConnected)

  }

  getItemExtraProducts(){
    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/get-product-extra-data/${this.AgentIdConnected}/${this.CompanyNum || 1}`)
  }


  getNumOfProductsPurchasedWithClient(){
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/get-count-per-client-products/' + this.AgentIdConnected)
  }

  getSecondPageOfDohMechira(ClientId){

    ClientId = formatStringWithEncodedSlashes(ClientId)

    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/get-sum-quantity-per-client-products-client/${this.AgentIdConnected}/${ClientId}`)
  }

    getFirstPageOfDohotMotzarimReverse(){
      return this.http.get(this.CustomerInformation.CustServer + '/mobil/get-sum-quantity-per-product/' + this.AgentIdConnected)
    }

  getDohotAgentCategoriesPerformance(){

    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/dohot-agent-categories-performance/${this.AgentIdConnected}/${this.CompanyNum || 1}`)
  }


  public getGoals(agents = []) {

    const agentsToQuery = addAgentsQuery(agents)

    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/admin-goals?`+agentsToQuery)
  }


  createPDFInIndex(body, str='') {

    const endpoint = str === 'hovot' ? 'pdf-debt-template-test':'pdf-template-test'

    return this.http.post(`${this.CustomerInformation.CustServer}/mobil/${endpoint}`, body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })

  }

  getPDFToDownload(body) {
    return this.http.post<Blob>(`${this.CustomerInformation.CustServer}/send-download-pdf-test`, body)
  }

  checkIfPDFExistInServer(directory,filename){
    return this.http.post(`${this.CustomerInformation.CustServer}/mobil/does-pdf-exist/`,{directory,filename},{

    }
    )
  }

  changeSupplyDateTeudaTable(body) {
    return this.http.patch(`${this.CustomerInformation.CustServer}/mobil/changeTeudaSupplyDateTeudaTable`, body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })
  }

  changeSupplyDateTDataOneString(body) {
    return this.http.patch(`${this.CustomerInformation.CustServer}/mobil/changeTeudaSupplyDateTDataOneStringTable`, body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })
  }

  checkIfImageExistInServer(file){
    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/get-image-download/${file}`)
  }

  getAllReceipts(){
    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/get-all-receipts/`)
  }

  getReceiptsFiltered(ClientId:string,AgentID?:string,company?:number){

    ClientId = formatStringWithEncodedSlashes(ClientId)

    let queries = ''

    if (AgentID || company){

      queries = '?'

      queries += AgentID ? `AgentID=${AgentID}` : ``

      const cm = `company=${company}`

      queries += company ? AgentID ? `&${cm}` : cm : ''
    }




    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/get-all-receipts/${ClientId}${queries}`)
  }
  //==============================================================================================================================================>
  //==============================================================================================================================================>
  //==============================================================================================================================================>
  //==============================================================================================================================================>
  //==============================================================================================================================================>
  //==============================================================================================================================================>
  //==============================================================================================================================================>
  //==============================================================================================================================================>
  //==============================================================================================================================================>
  //==============================================================================================================================================>
  //==============================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD
  public GetTeudotDashbord(agents = []) {

    const agentsToQuery = addAgentsQuery(agents)

    return this.http.get(this.CustomerInformation.CustServer + '/mobil/client/dashbord/?'+agentsToQuery)

  }

  getAdminAgents(){
    return this.http.get<ResponseFromExpress<Submanagers>>(this.CustomerInformation.CustServer+'/mobil/get-TAdminAgents/?admin='+this.AgentIdConnected)
  }

  public GetTeudotEach(TeudaNum) {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/' + TeudaNum)
  }

  public GetTeudotFirst(TeudaNum) {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/dash/' + TeudaNum)
  }

  public GetAllAgents(agents=[]) {

    const agentsToQuery = addAgentsQuery(agents)

    return this.http.get<ResponseFromExpress<Users>>(this.CustomerInformation.CustServer + '/mobil/user/all?'+agentsToQuery)
  }

  public GetProductsToEditTeuda(value) {
    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/editteuda/${value}`)
  }


  public postTeudaProductEdits(body) {
    return this.http.post(this.CustomerInformation.CustServer + '/mobil/Editme', body, {
      headers: { 'Content-type': 'application/json' },
      responseType: "text"
    })
  }
  public postTeudaStatusChange(value) {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/editteudastatus/' + value)
  }
  public postTeudaStatusChangeOnestring(value) {
    return this.http.get(this.CustomerInformation.CustServer + '/mobil/edit-teuda-status-onestring/' + value)
  }

  public deleteTeudaFromTeudaTable(teudaNum) {
    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/delete-teuda-from-teuda-table/${teudaNum}`)
  }
  public deleteTeudaFromOnestring(teudaNum) {
    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/delete-teuda-from-onestring-table/${teudaNum}`)
  }

  getObligoTeudaDashboard(){
    return this.http.get(`${this.CustomerInformation.CustServer}/mobil/get-teudot-obligo/`)

  }


  //DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD DASHBORD

  // //FROM HERE DOWN/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  // //FROM HERE DOWN/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  // //FROM HERE DOWN/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  // //FROM HERE DOWN/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  // //FROM HERE DOWN/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  // //check CustNum User (0) ---> (בדיקת מספר חברה בשרת מוביליטי)

  // public GetCustInfo(CustomerNumber){
  //   return this.http.get("http://Mobilityonchangesserver-env.eba-qyxv3pby.us-east-2.elasticbeanstalk.com"+'/mobility/custinfo/'+CustomerNumber)
  //  }

  burgerMenu = false;
  headerRelative = false;
  headerAbsolute = false;
  burgerMenuNoScroll = false;

  buttonWidth =  Math.min(window.innerWidth / 15, 30)

  //TODO might be shorter to list the secondary color pages
  shouldFillMainColor = ['home','dohot','admin','dohotbizoim','dohotlekohot','dohotmotzarim']

  openMenuAndAnimateButton(btn:HTMLButtonElement){

    const currentState = btn.getAttribute("data-state");
    const isClosed = (currentState ?? 'closed') === "closed"

    this.burgerMenu = isClosed

    if (isClosed) {
      btn.setAttribute("data-state", "opened");
      btn.setAttribute("aria-expanded", "true");
      this.headerRelative = this.headerAbsolute = this.burgerMenuNoScroll = isClosed;
    } else {
      btn.setAttribute("data-state", "closed");
      btn.setAttribute("aria-expanded", "false");
      setTimeout(() => {
        this.headerRelative = this.headerAbsolute = this.burgerMenuNoScroll = isClosed;
      }, 1000);
    }

  }

  closeMenu(){
    if (this.burgerMenu){
      this.burgerMenu = !this.burgerMenu
      const btn = document.querySelector('.hamburger-button')
      btn.setAttribute("data-state", "closed");
      btn.setAttribute("aria-expanded", "false");
      setTimeout(() => {
        this.headerRelative = this.headerAbsolute = this.burgerMenuNoScroll = false;
      }, 1000);
    }
  }
}


function addAgentsQuery(agents){
  let addendum = ''

  for (const agnt of agents) {
    if (addendum) addendum += '&'
    addendum += `agents=${agnt}`
  }

  return addendum
}


