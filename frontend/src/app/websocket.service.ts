import { Injectable } from '@angular/core';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  private socket$: WebSocketSubject<any>;

  constructor() {
    this.socket$ = webSocket("ws://localhost:3001");
  }

  onMessage(): Observable<any> {
    return this.socket$.asObservable();
  }

  close() {
    this.socket$.complete();
  }
}
