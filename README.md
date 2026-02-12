# 🚀 Crypto Exchange Simulator & Real-Time Monitor

![Angular](https://img.shields.io/badge/Angular-17+-dd0031.svg?style=flat&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg?style=flat&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38bdf8.svg?style=flat&logo=tailwind-css)
![RxJS](https://img.shields.io/badge/RxJS-7.0-B7178C.svg?style=flat&logo=reactivex)

Plataforma de monitoreo financiero de alto rendimiento que procesa feeds de precios en tiempo real vía WebSockets y simula operaciones de trading. Diseñada con una arquitectura reactiva basada en **Angular Signals** y **Web Workers** para cálculos intensivos sin bloqueo de UI.

---

## 🌟 Características Principales

### 📡 Núcleo en Tiempo Real
* **Conexión WebSocket (Binance API):** Actualización de precios en vivo (tick-by-tick) sin *polling*.
* **Detección de Conectividad:** Indicador visual de estado (Conectado / Reconectando / Desconectado) con reconexión automática.

### ⚡ Rendimiento y Optimización
* **Web Workers:** Los cálculos estadísticos (Promedio Móvil y Volatilidad) se ejecutan en un hilo secundario (background thread) para mantener la UI a 60fps constantes.
* **Change Detection OnPush:** Renderizado optimizado que solo actualiza el DOM cuando las referencias de los datos cambian.
* **Signals & Computed:** Uso de la reactividad granular de Angular 17 para derivar estados (filtros, totales de billetera) sin suscripciones manuales excesivas.

### 💼 Simulador de Trading (Wallet)
* **Gestión de Cartera:** Sistema ficticio con saldo inicial ($10,000 USD).
* **Operaciones:** Compra y venta en tiempo real con validación de fondos y tenencias.
* **Cálculo Dinámico:** Valorización instantánea de los activos basada en el precio de mercado actual.

### 🎨 UI/UX "Fintech Moderno"
* **Diseño Limpio:** Interfaz estilo banco digital (Light Mode) con Tailwind CSS.
* **Sparklines SVG:** Gráficos de línea ultraligeros generados matemáticamente en el cliente (sin librerías pesadas de charts).
* **Feedback Visual:** Directivas personalizadas que animan los cambios de precio (flash verde/rojo) y validación de formularios.

---
### Flujo de Datos
1.  **Binance WS** emite un precio.
2.  `crypto.ts` actualiza la **WritableSignal**.
3.  El componente detecta el cambio y envía el historial al **Web Worker**.
4.  El Worker calcula volatilidad/promedio y devuelve el resultado.
5.  La UI se actualiza vía **OnPush**.

---

## 🛠 Instalación y Ejecución

Asegúrate de tener instalado Node.js y Angular CLI.

1.  **Clonar el repositorio:**
    ```bash
    git clone https://github.com/dark1212sd/Monitor_Criptomonedas_Uneti
    cd crypto-monitor
    ```

2.  **Instalar dependencias:**
    ```bash
    npm install
    ```

3.  **Ejecutar servidor de desarrollo:**
    ```bash
    ng serve
    ```

4.  **Abrir en el navegador:**
    Navega a `http://localhost:4200`

---

## 🧩 Conceptos Técnicos Implementados

### 1. Angular Signals
Se utilizaron Signals para reemplazar el manejo de estado tradicional con `BehaviorSubject`.
* `filteredAssets = computed(() => ...)`: Filtra la lista de monedas automáticamente cuando cambia el término de búsqueda o llegan nuevos precios.

### 2. Web Workers
Para cumplir con el requisito de "no bloquear el hilo principal", el cálculo de la volatilidad estándar se delegó:
```typescript
// app.worker.ts
addEventListener('message', ({ data }) => {
  // Cálculos matemáticos complejos...
  postMessage({ average, volatility });
});
```
###  📷 Interfaz grafica
### 1. Dashboard
![img_1.png](img_1.png)

### 2. Selecciòn de Criptomoneda

![img_2.png](img_2.png)


