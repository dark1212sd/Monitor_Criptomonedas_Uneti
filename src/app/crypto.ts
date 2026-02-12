import { Injectable, signal, WritableSignal } from '@angular/core';

export interface CryptoAsset {
  id: string;
  name: string;
  price: number;
  symbol: string; // Nueva propiedad para identificar el par en Binance
  history: number[];
}

// Definimos el tipo de estado posible
export type ConnectionState = 'CONNECTED' | 'DISCONNECTED' | 'RECONNECTING';

@Injectable({ providedIn: 'root' })
export class CryptoService {
  // 1. ACTUALIZA EL MAPA (Cambia 'maticusdt' por 'polusdt')
  private assetsMap: { [key: string]: string } = {
    'btcusdt': 'btc',
    'ethusdt': 'eth',
    'solusdt': 'sol',
    'adausdt': 'ada',
    'dotusdt': 'dot',
    'xrpusdt': 'xrp',
    'dogeusdt': 'doge',
    'ltcusdt': 'ltc',
    'linkusdt': 'link',
    'polusdt': 'matic' // 👈 CAMBIO: Escuchamos 'POL', pero guardamos ID 'matic' (para el icono)
  };

  // 2. Estado de los activos (Datos)
  private assetsSignal: WritableSignal<CryptoAsset[]> = signal([
    { id: 'btc', name: 'Bitcoin', symbol: 'btcusdt', price: 0, history: [] },
    { id: 'eth', name: 'Ethereum', symbol: 'ethusdt', price: 0, history: [] },
    { id: 'sol', name: 'Solana', symbol: 'solusdt', price: 0, history: [] },
    { id: 'ada', name: 'Cardano', symbol: 'adausdt', price: 0, history: [] },
    { id: 'dot', name: 'Polkadot', symbol: 'dotusdt', price: 0, history: [] },
    { id: 'xrp', name: 'Ripple', symbol: 'xrpusdt', price: 0, history: [] },
    { id: 'doge', name: 'Dogecoin', symbol: 'dogeusdt', price: 0, history: [] },
    { id: 'ltc', name: 'Litecoin', symbol: 'ltcusdt', price: 0, history: [] },
    { id: 'matic', name: 'Polygon', symbol: 'polusdt', price: 0, history: [] },
  ]);

  readonly assets = this.assetsSignal.asReadonly();

  // 3. NUEVO: Señal de Estado de Conexión (Lo que pediste)
  connectionStatus = signal<ConnectionState>('DISCONNECTED');

  private ws: WebSocket | null = null;

  constructor() {
    this.connectToBinance();
  }

  private connectToBinance() {
    this.connectionStatus.set('RECONNECTING');

    // Construimos la URL con todos los streams
    const streams = Object.keys(this.assetsMap).map(s => `${s}@trade`).join('/');
    this.ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);

    // --- Manejo de Eventos del WebSocket ---

    // Cuando se conecta
    this.ws.onopen = () => {
      console.log('Conectado a Binance');
      this.connectionStatus.set('CONNECTED');
    };

    // Cuando se pierde la conexión
    this.ws.onclose = () => {
      console.log('Desconectado de Binance');
      this.connectionStatus.set('DISCONNECTED');
      // Opcional: Intentar reconectar automáticamente después de 5 seg
      setTimeout(() => this.connectToBinance(), 5000);
    };

    // Cuando llega un error
    this.ws.onerror = (error) => {
      console.error('WebSocket Error:', error);
      this.connectionStatus.set('DISCONNECTED');
    };

    // Cuando llegan datos (Precios)
    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      // Estructura de Binance: message.data = { s: 'BTCUSDT', p: '45000.00' }
      if (message.data) {
        this.updateAsset(message.data.s.toLowerCase(), parseFloat(message.data.p));
      }
    };
  }

  private updateAsset(symbol: string, newPrice: number) {
    this.assetsSignal.update(currentAssets => {
      return currentAssets.map(asset => {
        // Buscamos el activo que coincida con el símbolo que llegó
        if (asset.symbol === symbol) {
          // Actualizamos historial (manteniendo últimos 50)
          const newHistory = [...asset.history, newPrice].slice(-50);
          return { ...asset, price: newPrice, history: newHistory };
        }
        return asset;
      });
    });
  }
}
