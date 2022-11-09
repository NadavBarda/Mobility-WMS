import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Location } from '@angular/common';

@Component({
  selector: 'app-clienthovoteach',
  templateUrl: './clienthovoteach.component.html',
  styleUrls: ['./clienthovoteach.component.css']
})
export class ClienthovoteachComponent implements OnInit {

  constructor(public _ss:StoreService,public router:Router,public _fb:FormBuilder, public _location:Location) { }

  public form:FormGroup
  public EachClientEachHov = this._ss.EachClientEachHov

  doesPDFExistInServer = false
  pdfFolderLookup = this._ss.CustomerInformation.PDFDirectory
  pdfFilepath

  public Admin

  ngOnInit(): void {

    window.scrollTo(0,0);

    if(localStorage.getItem("Admin")!==null){
      this.Admin = localStorage.getItem("Admin")
    }

    if(this._ss.CustNum === "10152.1"){
      this._ss.SeeArizot = false
    }

    if(this._ss.OneClientInfo === null){
      this.router.navigate(['clients'])
    }

    console.log({OneClientInfoDebt:this._ss.OneClientInfoDebt})
    console.log({EachClientEachHov:this.EachClientEachHov});

    this._ss.checkIfPDFExistInServer(this.pdfFolderLookup,this.EachClientEachHov?.[0]?.DocPicName).subscribe({next: (value:any)=> {
      this.doesPDFExistInServer = true
      this.pdfFilepath = this.formatStringWithEncodedSlashes(value.pdf)
    }})

    this.form = this._fb.group({
      Client_Name:["",Validators.required],
      Product_Name:["",Validators.required],
      Amount:["",Validators.required],
      Arizot:["",Validators.required],
      OrderBy:["",Validators.required],
      OrderByProducts:["",Validators.required],
      HearaForOrder:["",Validators.required],
      Anaha:["",Validators.required],
      Ahozim:["",Validators.required],
      TotalPrecentAllOrderSum:["",Validators.required],
      OrderType:["",Validators.required],
      OrderTypeBack:["",Validators.required],
      HearaForOrderProduct:["",Validators.required],
      AspakaDateForOrder:["",Validators.required],
      bonus:["",Validators.required],
      MahlakotType:["",Validators.required],

    }
  )

  // console.log({hovot:this._ss.OneClientInfoDebt});

  }

//==========================================================================================================================================================>
//NAVIGATIONS NAVIGATIONS NAVIGATIONS NAVIGATIONS NAVIGATIONS

public BackToClientHovot(){
  // this.router.navigate(['clienthovot'])
  this._location.back()
}

formatStringWithEncodedSlashes(str: string) {return str.replace(/\//g, '%2F').replace(/\\/g, '%5C')}

async downloadPDF(){
  const directory = 'R:\\rep\\2022'
  const filename = this.EachClientEachHov[0].DocPicName

  // const res = await fetch(`${this._ss.CustomerInformation.CustServer}/send-download-pdf-test`, {
  //   method:'POST',
  //   body:JSON.stringify({directory, filename}),
  //   headers:{"Content-Type":"application/json"}
  // })

    // const newBlob = new Blob([res.body], { type: "application/pdf" });

  //   var downloadURL = window.URL.createObjectURL(newBlob);
  //   var link = document.createElement('a');
  //   link.href = downloadURL;
  //   link.download = filename+'.pdf';
  //   link.click();

  //   console.log('all ok');


  // console.log(res);

  // this._ss.getPDFToDownload({directory,filename}).subscribe({next(value) {
  //   const newBlob = new Blob([value], { type: "application/pdf" });

  //   var downloadURL = window.URL.createObjectURL(newBlob);
  //   var link = document.createElement('a');
  //   link.href = downloadURL;
  //   link.download = filename+'.pdf';
  //   link.click();

  //   console.log('all ok');

  // },error:(err) => {
  //     console.log(err);
  // },})


}



//==========================================================================================================================================================>

  // burgerMenu = false;
  // burgerMenuNoScroll = false;
  // headerRelative = false;

  // showHideMenu(value: boolean): void {
  //   this.burgerMenu = value;

  //   if (value) {
  //     this.headerRelative = value;
  //     this.burgerMenuNoScroll = value;
  //   } else {
  //     setTimeout(() => {
  //       this.headerRelative = value;
  //       this.burgerMenuNoScroll = value;
  //     }, 1000);
  //   }
  // }
}
