
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormBuilder } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { ServiceWorkerModule } from '@angular/service-worker';
import { compress } from 'lz-string';
import { environment } from 'src/environments/environment';
import { HomeComponent } from './../src/app/components/home/home.component';
import { CustomerInformationGolSahar } from './../src/mocks';
describe('home.cy.ts', () => {

  it('mounts', () => {
    cy.mount(HomeComponent,{
      imports: [HttpClientTestingModule, RouterTestingModule,     ServiceWorkerModule.register('ngsw-worker.js', {
  enabled: environment.production,
        // Register the ServiceWorker as soon as the application is stable
        // or after 30 seconds (whichever comes first).
        registrationStrategy: 'registerWhenStable:30000'
      }),],
      providers: [FormBuilder],
    }).then((wrapper) => {
      // console.log({ wrapper })

      localStorage.setItem('CustomerInformation', compress(JSON.stringify( CustomerInformationGolSahar)))
      
      wrapper.component._ss.CustomerInformation = CustomerInformationGolSahar
      console.log(wrapper.component._ss.CustomerInformation.CustNum);
      
      return cy.wrap(wrapper).as('angular')
    })


  })
})