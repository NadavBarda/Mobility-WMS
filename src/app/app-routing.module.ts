import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ClientcardComponent } from './components/clientcard/clientcard.component';
import { ClientsComponent } from './components/clients/clients.component';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { MobilitydashbordComponent } from './components/mobilitydashbord/mobilitydashbord.component';
import { PrivacyComponent } from './components/privacy/privacy.component';
import { ProductsComponent } from './components/products/products.component';
import { TeudaComponent } from './components/teuda/teuda.component';
import { HelpFormComponent } from './components/help-form/help-form.component';
import { PasswordForBypassComponent } from './components/password-for-bypass/password-for-bypass.component';
import { CanEnterPageGuard } from './Guards/can-enter-page.guard';
import { environment } from 'src/environments/environment';
import { CanLeaveTeudaPageGuard } from './Guards/can-leave-teuda-page.guard';
import { ClienthovotComponent } from './components/clienthovot/clienthovot.component';
import { ClienthovoteachComponent } from './components/clienthovoteach/clienthovoteach.component';
import { DohotBizoimAzmanotComponent } from './components/dohot-bizoim-azmanot/dohot-bizoim-azmanot.component';

const HOST = environment.production ? 'Mobility' : 'Localhost';

const routes: Routes = [
	{ path: '', component: LoginComponent },

	//c
	{ path: 'client-card', component: ClientcardComponent },
	{
		path: 'clients',
		title: `${HOST} - Clients`,
		children: [
			{ path: '', component: ClientsComponent },
			{ path: 'suppliers', title: `${HOST} - Supplier Clients`, component: ClientsComponent },
		],
	},
	{ path: 'client-hovot', component: ClienthovotComponent },
	{ path: 'client-hovot-each', component: ClienthovoteachComponent },

	//d
	{ path: 'dohot-bizoim-azmanot-b2b-to-agent', component: DohotBizoimAzmanotComponent },

	//h
	{ path: 'help', component: HelpFormComponent, title: `${HOST} - Help` },
	{ path: 'home', component: HomeComponent, title: `${HOST} - Home` },

	//l
	{ path: 'login', component: LoginComponent },

	//m
	{ path: 'mobilitydashbord', component: MobilitydashbordComponent, title: `${HOST} - Dashboard` },
	{ path: 'mobilitydashbord-B2B', component: MobilitydashbordComponent },
	{ path: 'mobilitydashbord-B2B-autolux', component: MobilitydashbordComponent },
	{ path: 'mobilitydashbord-likut', component: MobilitydashbordComponent, title: `${HOST} - Dashboard` },
	{ path: 'mobilitydashbord-truck-distribution-or-loading', component: MobilitydashbordComponent, title: `${HOST} - Dashboard` },

	//p
	{ path: 'privacy', component: PrivacyComponent },
	{ path: 'products', component: ProductsComponent, canActivate: [CanEnterPageGuard], title: `${HOST} - Products` },

	//t
	{ path: 'temporary-password', component: PasswordForBypassComponent },
	{ path: 'teuda', component: TeudaComponent, canActivate: [CanEnterPageGuard], canDeactivate: [CanLeaveTeudaPageGuard], title: `${HOST} - Teuda` },
	{
		path: 'teudot-for-confirm',
		children: [{ path: 'admin', component: MobilitydashbordComponent }],
	},

	//*
	{ path: '**', redirectTo: '' },
];

@NgModule({
	imports: [RouterModule.forRoot(routes)],
	exports: [RouterModule],
})
export class AppRoutingModule {}
