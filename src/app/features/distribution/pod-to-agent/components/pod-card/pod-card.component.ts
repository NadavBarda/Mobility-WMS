import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PodToAgentResult } from '@interfaces/pod-to-agent';

@Component({
  selector: 'app-pod-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pod-card.component.html',
  styleUrls: ['./pod-card.component.scss'],
})
export class PodCardComponent implements OnInit {
  @Input() item!: PodToAgentResult;

  podStatusMessage: string = '';

  ngOnInit(): void {
    this.podStatusMessage = this.item.PODStatus === '1' ? 'סופק' : 'לא סופק';
  }

  get docTypeNumberString(): string {
    let res = '';
    if (this.item.DocTypeName) res += this.item.DocTypeName;
    if (res.length > 0) res += ' - ';
    if (this.item.docnum) res += this.item.docnum;
    return res;
  }

  get clientNameString(): string {
    let res = '';
    if (this.item.ClientID) res += this.item.ClientID;
    if (res.length > 0) res += ' - ';
    if (this.item.ClientName) res += this.item.ClientName;
    return res;
  }

  get locationString(): string {
    let res = '';
    if (this.item.city) res += this.item.city;
    if (res.length > 0) res += ' - ';
    if (this.item.Address) res += this.item.Address;
    return res;
  }
}
