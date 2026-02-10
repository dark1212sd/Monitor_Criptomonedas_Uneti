import { Injectable, signal, WritableSignal } from '@angular/core';
import { interval } from 'rxjs';
import { map } from 'rxjs/operators';

export interface CryptoAsset {
  id: string;
  name: string;
  price: number;
  history: number[]; // Guardamos el historial para el Worker
}

@Injectable({ providedIn: 'root' })
export class CryptoService {
  // Estado reactivo con Signals (Requisito técnico)
  private assetsSignal: WritableSignal<CryptoAsset[]> = signal(this.getInitialData());

  // Exponemos una señal de solo lectura para los componentes
  readonly assets = this.assetsSignal.asReadonly();

  constructor() {
    // Simulación de feed de datos cada 200ms (Requisito funcional)
    interval(200).pipe(
      map(() => this.simulatePriceChanges())
    ).subscribe(newAssets => {
      this.assetsSignal.set(newAssets);
    });
  }

  private simulatePriceChanges(): CryptoAsset[] {
    return this.assetsSignal().map(asset => {
      // Generamos una fluctuación aleatoria
      const change = (Math.random() - 0.5) * 5;
      let newPrice = asset.price + change;
      if (newPrice < 0) newPrice = 0.01; // Evitar precios negativos

      // Actualizamos historial (manteniendo los últimos 50 precios para el cálculo)
      const newHistory = [...asset.history, newPrice].slice(-50);

      return { ...asset, price: newPrice, history: newHistory };
    });
  }

  private getInitialData(): CryptoAsset[] {
    return [
      { id: 'btc', name: 'Bitcoin', price: 45000, history: [] },
      { id: 'eth', name: 'Ethereum', price: 3000, history: [] },
      { id: 'sol', name: 'Solana', price: 100, history: [] },
      { id: 'ada', name: 'Cardano', price: 0.5, history: [] },
      { id: 'dot', name: 'Polkadot', price: 7, history: [] },
    ];
  }
}
