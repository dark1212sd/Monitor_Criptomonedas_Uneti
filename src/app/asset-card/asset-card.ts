import { Component, Input, ChangeDetectionStrategy, OnInit, signal, OnChanges } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { HighlightChangeDirective } from '../highlight-change';
import { CryptoAsset } from '../crypto';

@Component({
  selector: 'app-asset-card',
  standalone: true,
  imports: [CommonModule, HighlightChangeDirective, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [appHighlightChange]="asset.price"
      class="p-6 rounded-2xl border-2 border-gray-700 bg-gray-800 text-white shadow-xl hover:scale-105 transition-transform"
      [class.border-yellow-400]="isAlertActive()"
    >
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-xl font-bold">{{ asset.name }}</h3>
        <span class="text-sm text-gray-400">{{ asset.id | uppercase }}</span>
      </div>

      <div class="text-3xl font-mono font-bold mb-2">
        $ {{ asset.price | number:'1.2-2' }}
      </div>

      <div class="h-8 w-full mt-2 mb-4 opacity-70">
        <svg viewBox="0 0 100 30" class="w-full h-full overflow-visible" preserveAspectRatio="none">
          <polyline
            [attr.points]="getSparklinePoints()"
            fill="none"
            stroke="#60a5fa"
            stroke-width="2"
            vector-effect="non-scaling-stroke"
            class="transition-all duration-300"
          />
        </svg>
      </div>
      <div class="text-xs text-gray-400 grid grid-cols-2 gap-2 mt-4">
        <div class="bg-gray-700/50 p-2 rounded">
          <p>Promedio</p>
          <span class="text-blue-300">$ {{ stats().average | number:'1.2-2' }}</span>
        </div>
        <div class="bg-gray-700/50 p-2 rounded">
          <p>Volatilidad</p>
          <span class="text-purple-300">{{ stats().volatility | number:'1.4-4' }}</span>
        </div>
      </div>
    </div>
  `
})
export class AssetCardComponent implements OnInit, OnChanges {
  @Input({ required: true }) asset!: CryptoAsset;
  @Input() threshold: number = 0;

  stats = signal({ average: 0, volatility: 0 });
  private worker: Worker | undefined;

  ngOnInit() {
    if (typeof Worker !== 'undefined') {
      this.worker = new Worker(new URL('../app.worker', import.meta.url));
      this.worker.onmessage = ({ data }) => {
        this.stats.set(data);
      };
    }
  }

  ngOnChanges() {
    this.worker?.postMessage({ prices: this.asset.history });
  }

  isAlertActive(): boolean {
    return this.threshold > 0 && this.asset.price > this.threshold;
  }

  // 👇 2. PEGA LA LÓGICA AQUÍ (dentro de la clase) 👇
  getSparklinePoints(): string {
    const prices = this.asset.history;
    // Si no hay historial suficiente, no dibujamos nada
    if (!prices || prices.length < 2) return '';

    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;

    // Mapeamos los precios a coordenadas SVG (100 de ancho x 30 de alto)
    return prices.map((price, index) => {
      // X va de 0 a 100
      const x = (index / (prices.length - 1)) * 100;
      // Y va de 30 a 0 (invertido porque en SVG Y=0 es arriba)
      const y = 30 - ((price - min) / range) * 30;
      return `${x},${y}`;
    }).join(' ');
  }
}
