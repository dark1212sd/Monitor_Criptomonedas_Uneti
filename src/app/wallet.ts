import { Injectable, signal } from '@angular/core';

export interface Transaction {
  type: 'BUY' | 'SELL';
  symbol: string;
  amount: number;
  price: number;
  total: number;
  date: Date;
}

@Injectable({ providedIn: 'root' })
export class WalletService {
  balance = signal<number>(10000);
  holdings = signal<{[key: string]: number}>({});
  transactions = signal<Transaction[]>([]);

  buy(symbol: string, amount: number, price: number) {
    const cost = amount * price;
    if (this.balance() >= cost) {
      this.balance.update(b => b - cost);
      this.holdings.update(h => ({ ...h, [symbol]: (h[symbol] || 0) + amount }));
      this.addTransaction('BUY', symbol, amount, price, cost);
      return true;
    }
    return false;
  }

  sell(symbol: string, amount: number, price: number) {
    const currentHolding = this.holdings()[symbol] || 0;
    if (currentHolding >= amount) {
      const gain = amount * price;
      this.balance.update(b => b + gain);
      this.holdings.update(h => ({ ...h, [symbol]: currentHolding - amount }));
      this.addTransaction('SELL', symbol, amount, price, gain);
      return true;
    }
    return false;
  }

  private addTransaction(type: 'BUY' | 'SELL', symbol: string, amount: number, price: number, total: number) {
    this.transactions.update(t => [{ type, symbol, amount, price, total, date: new Date() }, ...t]);
  }
}
