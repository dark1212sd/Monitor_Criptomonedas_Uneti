import { Component, computed, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CryptoService, CryptoAsset } from './crypto';
import { AssetCardComponent } from './asset-card/asset-card';
import { CoinDetailComponent } from './coin-detail/coin-detail'; // 👈 CORREGIDO (sin .component)
import { WalletService } from './wallet'; // 👈 CORREGIDO (sin .service)

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, AssetCardComponent, CoinDetailComponent, FormsModule, CommonModule], // Agregar CoinDetailComponent
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private cryptoService = inject(CryptoService);
  wallet = inject(WalletService); // Inyectamos Wallet para mostrar saldo global

  connectionStatus = this.cryptoService.connectionStatus;
  alertThreshold = signal<number>(0);
  searchTerm = signal<string>('');

  // SEÑAL PARA LA MONEDA SELECCIONADA (Controla el Modal)
  selectedAsset = signal<CryptoAsset | null>(null);

  filteredAssets = computed(() => {
    const assets = this.cryptoService.assets();
    const term = this.searchTerm().toLowerCase();
    if (!term) return assets;
    return assets.filter(asset =>
      asset.name.toLowerCase().includes(term) ||
      asset.id.toLowerCase().includes(term)
    );
  });

  // Método para abrir el modal
  selectAsset(asset: CryptoAsset) {
    this.selectedAsset.set(asset);
  }
}
