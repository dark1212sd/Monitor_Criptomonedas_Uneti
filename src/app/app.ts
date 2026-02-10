import { Component, computed, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CryptoService } from './crypto';
import { AssetCardComponent } from './asset-card/asset-card';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, AssetCardComponent, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
// CAMBIO IMPORTANTE: Renombramos la clase de 'AppComponent' a 'App'
// para que coincida con lo que espera tu main.ts
export class App {
  private cryptoService = inject(CryptoService);

  alertThreshold = signal<number>(0);

  filteredAssets = computed(() => {
    return this.cryptoService.assets();
  });
}
