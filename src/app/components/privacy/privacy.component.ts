import { Component, OnInit, HostListener, Inject, ViewChild } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { compress, decompress } from 'lz-string';

@Component({
  selector: 'app-privacy',
  templateUrl: './privacy.component.html',
  styleUrls: ['./privacy.component.scss']
})
export class PrivacyComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public form: FormGroup

  public Privacy = true

  ngOnInit(): void {


  }

  public MoveToLogin() {
    this.router.navigate(['login'])
  }

}
