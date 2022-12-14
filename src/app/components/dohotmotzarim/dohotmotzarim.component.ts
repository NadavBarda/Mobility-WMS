import { Component, OnInit, HostListener, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormBuilder } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { decompress } from 'lz-string';

@Component({
  selector: 'app-dohotmotzarim',
  templateUrl: './dohotmotzarim.component.html',
  styleUrls: ['./dohotmotzarim.component.css']
})
export class DohotmotzarimComponent implements OnInit {

  history=history

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) { }


  ngOnInit(): void {

    window.scrollTo(0, 0);

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

  }
  public MoveToClients() {
    this.router.navigate(['clients'])
  }

  public BackToHome() {
    this.router.navigate(['home'])
  }

  public BackToDohot() {

    this.router.navigate(['dohot'])

  }

  public MoveToDohotMotzarimmlay() {

    this.router.navigate(['dohot-motzarim-mlay'])
  }

  public MoveTodohmechiraReverse() {

    this.router.navigate(['dohot-motzarim-reverse'])
  }

  public MoveTodohmechira() {

    this.router.navigate(['doh-mechira'])
  }

  public MoveToohbakara() {

    this.router.navigate(['doh-bakara'])
  }
  toogleInput = false;
  showFilterPopup = false;
  searchActive = false;
  showHideFilterPopup(value): void {
    this.showFilterPopup = value;
  }

  searchFocus(value): void {
    this.searchActive = value;
  }
}
