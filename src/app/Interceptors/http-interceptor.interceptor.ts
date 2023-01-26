import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpEventType
} from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable()
export class DownloadProgressInterceptor implements HttpInterceptor {

  constructor() {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // return next.handle(request);
    return next.handle(request).pipe(tap(
      event=>{
      if(event.type==HttpEventType.DownloadProgress){
      // this.serv.returnProgress(event.loaded/event.total);
      console.log({loaded: event.loaded, total:event.total});
      }
      if(event.type==HttpEventType.Response){
      console.log("Content downloaded completely");
      }
      if(event.type==HttpEventType.Sent){
      console.log("Request sent");
      }
    }
      ))

  }
}
