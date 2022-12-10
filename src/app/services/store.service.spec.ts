import { HttpClientTestingModule } from "@angular/common/http/testing";
import { StoreService } from "./store.service";
import { TestBed } from "@angular/core/testing";
import { HttpClient } from "@angular/common/http";

describe('StoreService', () => {
    let service: StoreService;

    beforeEach(async () => {

        TestBed.configureTestingModule({
            providers: [
                { provide: HttpClient, useClass: HttpClientTestingModule}
            ]
        })

        service = TestBed.inject(StoreService);

    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    // it('should get products', () => {
    //     const products = service.GetAllProducts();
    //     expect(products).toBeTruthy();
    // }
    // );
});
