// import { HttpClient } from '@angular/common/http';
// import { CustomerInformationGolSahar } from 'src/mocks';
// import { ReceiptsService } from './receipts.service';
// import { StoreService } from './store.service';

// describe('ReceiptsService', () => {
//   let service: ReceiptsService;
//   let _ss:StoreService;
//   let httpClientSpy:jasmine.SpyObj<HttpClient>;

//   beforeEach(() => {

//     httpClientSpy = jasmine.createSpyObj<HttpClient>('HttpClient', ['get']);
//     _ss = new StoreService(httpClientSpy);

//     service = new ReceiptsService(httpClientSpy,_ss)

//     _ss.CustomerInformation = CustomerInformationGolSahar
//   });

//   it('should be created', () => {
//     expect(service).toBeTruthy();
//   });

//   it('should get receipts', () => {
//     const receipts = service.getAllReceipts();
//     expect(receipts).toBeTruthy();
//   });

// });
