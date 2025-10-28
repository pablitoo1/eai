import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <form (ngSubmit)="sendOrder()">
      <input [(ngModel)]="order.customer_name" name="name" placeholder="Imię" />
      <input [(ngModel)]="order.product" name="product" placeholder="Produkt" />
      <input [(ngModel)]="order.amount" name="amount" type="number" />
      <button type="submit">Wyślij</button>
    </form>
    <p *ngIf="status">{{ status }}</p>
  `,
})
export class AppComponent {
  order = { customer_name: '', product: '', amount: 0 };
  status = '';

  constructor(private http: HttpClient) {}

  sendOrder() {
    this.http.post('http://localhost:3000/api/order', this.order).subscribe({
      next: () => (this.status = 'Zamówienie wysłane do kolejki...'),
      error: () => (this.status = 'Błąd wysyłki'),
    });
  }
}
