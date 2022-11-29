import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import formatStringWithEncodedSlashes from '../Helpers/formatStringWithEncodedSlashes';
import { StoreService } from './store.service';

export type Cheque = {
  bank: number;
  branch: number;
  accountNumber: number;
  chequeNumber: number;
  dueDate: Date;
  amount: number;
};
@Injectable({
  providedIn: 'root'
})
export class ReceiptsService {

  receipts = []

  isWritingNewReceipt = false;

  chequesArray: Cheque[] = [];

  constructor(private _http:HttpClient, private _ss:StoreService) { }

  getAllReceipts(){
    return this._http.get(`${this._ss.CustomerInformation.CustServer}/mobil/get-all-receipts/`)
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


    return this._http.get(`${this._ss.CustomerInformation.CustServer}/mobil/get-all-receipts/${ClientId}${queries}`)
  }

}
