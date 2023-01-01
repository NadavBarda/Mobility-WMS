import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { decompress } from 'lz-string';
import formatStringWithEncodedSlashes from '../Helpers/formatStringWithEncodedSlashes';
import { NewReceiptBody, NewReceiptBodyWithClientName } from '../Interfaces/new-receipt-body';
import { StoreService } from './store.service';


export type Cheque = {
  bank: number;
  branch: number;
  accountNumber: number;
  chequeNumber: number;
  dueDate: Date;
  amount: number;
  remark:string;
};
@Injectable({
  providedIn: 'root'
})
export class ReceiptsService {

  receipts = []

  isWritingNewReceipt = false;

  chequesArray: Cheque[] = [];

  receiptSent = false;

  sendingError = false;

  lastDocnumSent

  receiptsWaitingToBeSent:NewReceiptBodyWithClientName[] = []

  constructor(private _http:HttpClient, private _ss:StoreService) { }

  getAllReceipts(options){

    const params = {}

    if (!this._ss.CustomerInformation && localStorage.getItem('CustomerInformation')) {
      this._ss.CustomerInformation = JSON.parse(decompress(localStorage.getItem('CustomerInformation')))
    }
    if (!options.isAdmin){
      params['AgentID'] = this._ss.AgentIdConnected
    }

    return this._http.get(`${this._ss.CustomerInformation.CustServer}/mobil/get-all-receipts-trecipts/`,{params})
  }

  changeStatusOfReceipt(DocNum:string, TeudaStatus:number){

    return this._http.get(`${this._ss.CustomerInformation.CustServer}/mobil/trecipts-status/${DocNum}/${TeudaStatus}`)
  }

  deleteReceipt(DocNum:string){

      return this._http.get(`${this._ss.CustomerInformation.CustServer}/mobil/delete-from-trecipts/${DocNum}`)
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

  postNewReceipt(body:NewReceiptBody){

    return this._http.post(`${this._ss.CustomerInformation.CustServer}/mobil/post-new-receipt`,body)
  }

}
