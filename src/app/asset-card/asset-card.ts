import { Component, Input, ChangeDetectionStrategy, OnInit, signal, OnChanges } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HighlightChangeDirective } from '../highlight-change';
import { CryptoAsset } from '../crypto';

@Component({
  selector: 'app-asset-card',
  standalone: true,
  imports: [CommonModule, HighlightChangeDirective, DecimalPipe, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [appHighlightChange]="asset.price"
      class="relative overflow-hidden p-6 rounded-2xl border border-slate-100 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 group"
      [class.ring-2]="isAlertActive()"
      [class.ring-red-500]="isAlertActive()"
    >
      <div class="flex justify-between items-start mb-2">
        <div class="flex items-center gap-3">
          <img [src]="'https://assets.coincap.io/assets/icons/' + asset.id + '@2x.png'"
               class="w-8 h-8 rounded-full shadow-sm"
               onError="this.style.display='none'">
          <div>
            <h3 class="text-lg font-bold text-slate-800 leading-tight">{{ asset.name }}</h3>
            <span class="text-xs font-bold text-slate-400 tracking-wider">{{ asset.symbol | uppercase }}</span>
          </div>
        </div>
      </div>

      <div class="mt-4">
        <div class="text-3xl font-bold text-slate-900 tracking-tight">
          $ {{ asset.price | number:'1.2-2' }}
        </div>
      </div>

      <div class="h-10 w-full mt-4 mb-4 opacity-90">
        <svg viewBox="0 0 100 30" class="w-full h-full overflow-visible" preserveAspectRatio="none">
          <polyline
            [attr.points]="getSparklinePoints()"
            fill="none"
            stroke="#2563eb"
            stroke-width="2"
            vector-effect="non-scaling-stroke"
            class="transition-all duration-300 drop-shadow-md"
          />
        </svg>
      </div>

      <div class="grid grid-cols-2 gap-3 mt-4">
        <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
          <p class="text-[10px] uppercase font-bold text-slate-400 mb-0.5">Promedio</p>
          <span class="text-sm font-semibold text-slate-700">$ {{ stats().average | number:'1.2-2' }}</span>
        </div>
        <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
          <p class="text-[10px] uppercase font-bold text-slate-400 mb-0.5">Volatilidad</p>
          <span class="text-sm font-semibold text-indigo-600">{{ stats().volatility | number:'1.4-4' }}</span>
        </div>
      </div>

      <div class="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
        <div class="flex flex-col">
          <label class="text-[10px] font-bold text-slate-400 uppercase">Mis {{ asset.symbol | uppercase }}</label>

          <input
            type="number"
            [ngModel]="quantity()"
            (ngModelChange)="quantity.set($event)"
            (click)="$event.stopPropagation()"
            class="w-20 bg-transparent border-b border-slate-300 focus:border-blue-600 outline-none text-sm text-slate-800 font-medium py-0.5 transition-colors placeholder-slate-300"
            placeholder="0.00"
            min="0"
          >
          </div>
        <div class="text-right">
             <label class="text-[10px] font-bold text-slate-400 uppercase">Valor</label>
             <p class="font-bold text-emerald-600 text-lg">
                $ {{ calculateTotal() | number:'1.2-2' }}
             </p>
        </div>
      </div>

    </div>
  `
})
export class AssetCardComponent implements OnInit, OnChanges {
  @Input({ required: true }) asset!: CryptoAsset;
  @Input() threshold: number = 0;

  quantity = signal<number>(0);
  stats = signal({ average: 0, volatility: 0 });
  private worker: Worker | undefined;

  ngOnInit() {
    if (typeof Worker !== 'undefined') {
      this.worker = new Worker(new URL('../app.worker', import.meta.url));
      this.worker.onmessage = ({ data }) => { this.stats.set(data); };
    }
  }

  ngOnChanges() {
    this.worker?.postMessage({ prices: this.asset.history });
  }

  calculateTotal(): number { return this.asset.price * this.quantity(); }
  isAlertActive(): boolean { return this.threshold > 0 && this.asset.price > this.threshold; }

  getSparklinePoints(): string {
    const prices = this.asset.history;
    if (!prices || prices.length < 2) return '';
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;
    return prices.map((price, index) => {
      const x = (index / (prices.length - 1)) * 100;
      const y = 30 - ((price - min) / range) * 30;
      return `${x},${y}`;
    }).join(' ');
  }
}
