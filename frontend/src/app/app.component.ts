import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { WebsocketService } from './websocket.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <form (ngSubmit)="sendOrder()">
      <input [(ngModel)]="order.customer_name" name="name" placeholder="Imię" />
      <input [(ngModel)]="order.product" name="product" placeholder="Produkt" />
      <input [(ngModel)]="order.amount" name="amount" placeholder="Ilość" type="number" />
      <button type="submit">Wyślij</button>
    </form>

    @if (status) {
      <p>{{ status }}</p>
    }
  `,
})
export class AppComponent implements OnDestroy {
  order = { customer_name: '', product: '', amount: 0 };
  status = '';

  orderSub!: Subscription;
  wsSub!: Subscription;

  constructor(private http: HttpClient, private ws: WebsocketService) {}

  ngOnInit() {
    this.wsSub = this.ws.onMessage().subscribe(event => {
      if (event.type === 'order') {
        this.status = "Zamówienie zapisane w Supabase!";
      }
    });
  }

  sendOrder() {
    this.orderSub = this.http.post('http://localhost:3000/api/order', this.order).subscribe({
      next: () => (this.status = 'Zamówienie wysłane do kolejki... oczekiwanie na zapis'),
      error: () => (this.status = 'Błąd wysyłki'),
    });
  }

  ngOnDestroy() {
    this.wsSub?.unsubscribe();
    this.orderSub?.unsubscribe();
    this.ws.close();
  }
}
