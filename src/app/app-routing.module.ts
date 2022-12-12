import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminComponent } from './components/admin/admin.component';
import { AdminactivComponent } from './components/adminactiv/adminactiv.component';
import { AdminbizoaazmanotComponent } from './components/adminbizoaazmanot/adminbizoaazmanot.component';
import { AdminbizoahevraComponent } from './components/adminbizoahevra/adminbizoahevra.component';
import { AdminbizoateudotComponent } from './components/adminbizoateudot/adminbizoateudot.component';
import { AdmincakeComponent } from './components/admincake/admincake.component';
import { AdmindohotproductsComponent } from './components/admindohotproducts/admindohotproducts.component';
import { BizoimlekohotyearComponent } from './components/bizoimlekohotyear/bizoimlekohotyear.component';
import { ClientactivComponent } from './components/clientactiv/clientactiv.component';
import { Clientactiv2Component } from './components/clientactiv2/clientactiv2.component';
import { Clientactiv3Component } from './components/clientactiv3/clientactiv3.component';
import { ClientcardComponent } from './components/clientcard/clientcard.component';
import { ClienthovotComponent } from './components/clienthovot/clienthovot.component';
import { ClienthovoteachComponent } from './components/clienthovoteach/clienthovoteach.component';
import { ClientsComponent } from './components/clients/clients.component';
import { ClientteudotComponent } from './components/clientteudot/clientteudot.component';
import { ClientteudoteachComponent } from './components/clientteudoteach/clientteudoteach.component';
import { DailyreportComponent } from './components/dailyreport/dailyreport.component';
import { DailyreporteachComponent } from './components/dailyreporteach/dailyreporteach.component';
import { DohbakaraComponent } from './components/dohbakara/dohbakara.component';
import { DohmechiraComponent } from './components/dohmechira/dohmechira.component';
import { DohotComponent } from './components/dohot/dohot.component';
import { DohotbizoimComponent } from './components/dohotbizoim/dohotbizoim.component';
import { DohotbizoimagentComponent } from './components/dohotbizoimagent/dohotbizoimagent.component';
import { DohotbizoimazmanotComponent } from './components/dohotbizoimazmanot/dohotbizoimazmanot.component';
import { DohotbizoimgviaComponent } from './components/dohotbizoimgvia/dohotbizoimgvia.component';
import { DohotbizoimlekohotComponent } from './components/dohotbizoimlekohot/dohotbizoimlekohot.component';
import { DohotdinamicagentComponent } from './components/dohotdinamicagent/dohotdinamicagent.component';
import { DohotlekohotComponent } from './components/dohotlekohot/dohotlekohot.component';
import { DohotlekohotbydateComponent } from './components/dohotlekohotbydate/dohotlekohotbydate.component';
import { DohotlekohothovotComponent } from './components/dohotlekohothovot/dohotlekohothovot.component';
import { DohotmotzarimComponent } from './components/dohotmotzarim/dohotmotzarim.component';
import { DohotmotzarimmlayComponent } from './components/dohotmotzarimmlay/dohotmotzarimmlay.component';
import { DohotmotzarimreverseComponent } from './components/dohotmotzarimreverse/dohotmotzarimreverse.component';
import { DohotteudotComponent } from './components/dohotteudot/dohotteudot.component';
import { DohotteudoteachComponent } from './components/dohotteudoteach/dohotteudoteach.component';
// import { GraphComponent } from './components/graph/graph.component';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { MismachimComponent } from './components/mismachim/mismachim.component';
import { MismachimeachComponent } from './components/mismachimeach/mismachimeach.component';
import { MobilitydashbordComponent } from './components/mobilitydashbord/mobilitydashbord.component';
import { PrivacyComponent } from './components/privacy/privacy.component';
import { ProductsComponent } from './components/products/products.component';
import { TeudaComponent } from './components/teuda/teuda.component';
import { AdminGoalsComponent } from './components/admin-goals/admin-goals.component';
import { AdminGoalsClientsComponent } from './components/admin-goals-clients/admin-goals-clients.component';
import { BarcodeReaderComponent } from './components/barcode-reader/barcode-reader.component';
import { DohotbizoimyaadimComponent } from './components/dohotbizoimyaadim/dohotbizoimyaadim.component';
import { AdminUsersComponent } from './components/admin-users/admin-users.component';
import { DohotAgentCategoriesPerformanceComponent } from './components/dohot-agent-categories-performance/dohot-agent-categories-performance.component';
import { ItemExtraReportComponent } from './components/item-extra-report/item-extra-report.component';
import { NewReceiptComponent } from './components/new-receipt/new-receipt.component';
import { HelpFormComponent } from './components/help-form/help-form.component';
import { SpecialsComponent } from './components/specials/specials.component';


const routes: Routes = [

  { path: "", component: LoginComponent },
  { path: "login", component: LoginComponent },
  { path: "admin", component: AdminComponent },
  { path: "home", component: HomeComponent },
  { path: 'help', component: HelpFormComponent },
  { path: "clientcard", component: ClientcardComponent },
  { path: "clients", component: ClientsComponent },
  { path: "teuda", component: TeudaComponent },
  { path: "products", component: ProductsComponent },
  { path: "clientteudot", component: ClientteudotComponent },
  { path: "clientteudoteach", component: ClientteudoteachComponent },
  {
    path: "clienthovot", component: ClienthovotComponent,
    // canDeactivate:[IsReceiptNotSavedGuard]
  },
  { path: "clienthovoteach", component: ClienthovoteachComponent },
  { path: "dohot", component: DohotComponent },
  { path: "dailyreport", component: DailyreportComponent },
  { path: "dailyreporteach", component: DailyreporteachComponent },
  { path: "dohotteudot", component: DohotteudotComponent },
  { path: "dohotmotzarim", component: DohotmotzarimComponent },
  { path: "dohotmotzarimmlay", component: DohotmotzarimmlayComponent },
  { path: "dohotlekohot", component: DohotlekohotComponent },
  { path: "dohotlekohothovot", component: DohotlekohothovotComponent },
  { path: "dohotlekohotbydate", component: DohotlekohotbydateComponent },
  { path: "dohotteudoteach", component: DohotteudoteachComponent },
  { path: "mobilitydashbord", component: MobilitydashbordComponent },
  {
    path: "graph",
    loadChildren: () => import('./modules/graph/graph.module').then(m => m.GraphModule)
  },
  { path: "dohotbizoim", component: DohotbizoimComponent },
  { path: "dohotbizoimagent", component: DohotbizoimagentComponent },
  { path: "dohotbizoimlekohot", component: DohotbizoimlekohotComponent },
  { path: "dohotbizoimgvia", component: DohotbizoimgviaComponent },
  { path: "dohotbizoimgvia-admin", component: DohotbizoimgviaComponent },
  { path: "mobilitydashbord", component: MobilitydashbordComponent },
  { path: "admin-goals", component: AdminGoalsComponent },
  { path: 'admin-goals-clients', component: AdminGoalsClientsComponent },
  { path: "adminbizoahevra", component: AdminbizoahevraComponent },
  { path: "adminbizoateudot", component: AdminbizoateudotComponent },
  { path: "dohmechira", component: DohmechiraComponent },
  { path: "dohbakara", component: DohbakaraComponent },
  { path: "dohotbizoimazmanot", component: DohotbizoimazmanotComponent },
  { path: "adminbizoaazmanot", component: AdminbizoaazmanotComponent },
  { path: "admindohotproducts", component: AdmindohotproductsComponent },
  { path: "admincake", component: AdmincakeComponent },
  { path: "clientactiv", component: ClientactivComponent },
  { path: "clientactiv2", component: Clientactiv2Component },
  { path: "clientactiv3", component: Clientactiv3Component },
  { path: "adminactiv", component: AdminactivComponent },
  { path: "bizoimlekohotyear", component: BizoimlekohotyearComponent },
  { path: "bizoimlekohotyear-admin", component: BizoimlekohotyearComponent },
  { path: "mismachim", component: MismachimComponent },
  { path: "mismachim-receipts", component: MismachimComponent },
  { path: "mismachimeach", component: MismachimeachComponent },
  { path: "dohotdinamicagent", component: DohotdinamicagentComponent },
  { path: "privacy", component: PrivacyComponent },
  { path: "dohotmotzarimreverse", component: DohotmotzarimreverseComponent },
  { path: 'barcode-reader', component: BarcodeReaderComponent },
  { path: 'dohotbizoimyaadim', component: DohotbizoimyaadimComponent },
  { path: 'admin-users', component: AdminUsersComponent },
  { path: 'dohot-agent-categories-performance', component: DohotAgentCategoriesPerformanceComponent },
  { path: 'item-extra-report-component', component: ItemExtraReportComponent },
  { path: 'new-receipt', component: NewReceiptComponent },
  { path: 'specials', component: SpecialsComponent },
  { path: "**", redirectTo: "" }

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
