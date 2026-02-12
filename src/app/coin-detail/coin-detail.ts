import { Component, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CryptoAsset } from '../crypto';
import { WalletService } from '../wallet';

@Component({
  selector: 'app-coin-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fade-in">

      <div class="bg-white w-full max-w-5xl h-[90vh] md:h-auto md:max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-slide-up ring-1 ring-slate-900/5">

        <div class="p-8 md:w-2/3 border-b md:border-b-0 md:border-r border-slate-100 bg-slate-50/50 flex flex-col">

          <div class="mb-6">
            <button (click)="close.emit()" class="group flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all text-slate-500 hover:text-slate-800">
               <svg class="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
               <span class="text-xs font-bold uppercase tracking-wider">Volver</span>
            </button>
          </div>

          <div class="flex justify-between items-start">
            <div class="flex items-center gap-4">
               <img [src]="'https://assets.coincap.io/assets/icons/' + asset.id + '@2x.png'" class="w-16 h-16 rounded-full shadow-lg bg-white p-1" onError="this.style.display='none'">
               <div>
                  <h2 class="text-4xl font-black text-slate-800 tracking-tight">{{ asset.name }}</h2>
                  <div class="flex items-center gap-2 mt-1">
                    <span class="px-2 py-0.5 rounded-md bg-slate-200 text-xs font-bold text-slate-600 tracking-wider">{{ asset.symbol | uppercase }}</span>
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span class="text-xs font-medium text-emerald-600">Conectado</span>
                  </div>
               </div>
            </div>
            <div class="text-right">
              <p class="text-5xl font-black text-slate-900 tracking-tighter">$ {{ asset.price | number:'1.2-2' }}</p>
            </div>
          </div>

          <div class="flex-1 w-full mt-8 bg-white rounded-2xl p-6 shadow-sm border border-slate-100 min-h-[300px]">
             <svg viewBox="0 0 100 40" class="w-full h-full overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="gradientBlue" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.2" />
                  <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
                </linearGradient>
              </defs>
              <polygon [attr.points]="getAreaPoints()" fill="url(#gradientBlue)" />
              <polyline [attr.points]="getLinePoints()" fill="none" stroke="#2563eb" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>
            </svg>
          </div>
        </div>

        <div class="p-8 md:w-1/3 bg-white flex flex-col justify-center relative shadow-[-10px_0_30px_rgba(0,0,0,0.02)]">
          <div class="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>

          <div class="mb-10">
            <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Saldo de Billetera</p>
            <p class="text-4xl font-black text-slate-800 tracking-tight">$ {{ wallet.balance() | number:'1.2-2' }}</p>
          </div>

          <div class="grid grid-cols-2 bg-slate-50 p-1.5 rounded-2xl mb-8 border border-slate-100">
            <button class="py-3 rounded-xl text-sm font-bold transition-all"
              [class]="mode() === 'BUY' ? 'bg-white text-blue-600 shadow-md transform scale-[1.02]' : 'text-slate-400 hover:text-slate-600'"
              (click)="mode.set('BUY')">COMPRAR</button>
            <button class="py-3 rounded-xl text-sm font-bold transition-all"
              [class]="mode() === 'SELL' ? 'bg-white text-red-600 shadow-md transform scale-[1.02]' : 'text-slate-400 hover:text-slate-600'"
              (click)="mode.set('SELL')">VENDER</button>
          </div>

          <div class="space-y-6">
            <div>
                <label class="flex justify-between text-xs font-bold text-slate-400 uppercase mb-3">
                  <span>Cantidad a operar</span>
                  <span class="text-blue-500 cursor-pointer hover:underline" (click)="amount.set(1)">Min: 1</span>
                </label>
                <div class="relative">
                  <input type="number" [(ngModel)]="amount"
                  class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-5 text-2xl font-bold text-slate-800 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder-slate-300"
                  placeholder="0.00">
                  <span class="absolute right-6 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">{{ asset.symbol | uppercase }}</span>
                </div>
            </div>

            <div class="flex justify-between items-center py-5 border-t border-slate-50">
              <span class="text-sm font-bold text-slate-400">Total Estimado</span>
              <span class="text-2xl font-black text-slate-900">$ {{ (amount() * asset.price) | number:'1.2-2' }}</span>
            </div>

            <button (click)="executeTransaction()"
              class="w-full py-5 rounded-2xl font-bold text-lg text-white shadow-xl hover:shadow-2xl transform hover:-translate-y-1 active:scale-95 transition-all flex justify-center items-center gap-3"
              [class]="mode() === 'BUY' ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : 'bg-gradient-to-r from-red-500 to-pink-600'"
              [disabled]="amount() <= 0">
              <span>{{ mode() === 'BUY' ? 'Confirmar Compra' : 'Confirmar Venta' }}</span>
              <svg class="w-5 h-5 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
            </button>

            @if (feedbackMessage()) {
              <div class="p-4 rounded-xl text-center text-sm font-bold animate-fade-in border"
                   [class]="isError ? 'bg-red-50 text-red-600 border-red-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'">
                {{ feedbackMessage() }}
              </div>
            }
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`.animate-fade-in { animation: fadeIn 0.3s ease-out; } .animate-slide-up { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1); } @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } } @keyframes slideUp { from { opacity: 0; transform: translateY(40px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }`]
})
export class CoinDetailComponent {
  @Input({ required: true }) asset!: CryptoAsset;
  @Output() close = new EventEmitter<void>();
  wallet = inject(WalletService);

  mode = signal<'BUY' | 'SELL'>('BUY');
  amount = signal<number>(0);
  feedbackMessage = signal<string>('');
  isError = false;

  executeTransaction() {
    const success = this.mode() === 'BUY'
      ? this.wallet.buy(this.asset.id, this.amount(), this.asset.price)
      : this.wallet.sell(this.asset.id, this.amount(), this.asset.price);

    if (success) {
      this.isError = false;
      this.feedbackMessage.set('Operación Exitosa 🚀');
      this.amount.set(0);
    } else {
      this.isError = true;
      this.feedbackMessage.set(this.mode() === 'BUY' ? 'Saldo Insuficiente 💸' : 'Fondos Insuficientes 📉');
    }
    setTimeout(() => this.feedbackMessage.set(''), 3000);
  }

  getLinePoints(): string { return this.generatePoints(this.asset.history); }
  getAreaPoints(): string { return `${this.generatePoints(this.asset.history)} 100,40 0,40`; }

  private generatePoints(prices: number[]): string {
    if (!prices.length) return '';
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;
    return prices.map((p, i) => {
      const x = (i / (prices.length - 1)) * 100;
      const y = 40 - ((p - min) / range) * 40;
      return `${x},${y}`;
    }).join(' ');
  }
}
