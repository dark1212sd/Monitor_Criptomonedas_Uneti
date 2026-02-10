/// <reference lib="webworker" />

addEventListener('message', ({ data }) => {
  const { prices } = data; // Recibimos el array de precios históricos

  if (!prices || prices.length === 0) {
    postMessage({ average: 0, volatility: 0 });
    return;
  }

  // 1. Cálculo del Promedio Móvil (Media aritmética)
  const sum = prices.reduce((a: number, b: number) => a + b, 0);
  const average = sum / prices.length;

  // 2. Cálculo de Volatilidad (Desviación estándar poblacional)
  // Mide qué tanto varían los precios respecto al promedio
  const variance = prices.reduce((a: number, b: number) => a + Math.pow(b - average, 2), 0) / prices.length;
  const volatility = Math.sqrt(variance);

  // Devolvemos los resultados al hilo principal
  postMessage({ average, volatility });
});
