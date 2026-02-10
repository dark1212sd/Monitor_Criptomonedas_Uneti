import { Directive, ElementRef, Input, OnChanges, Renderer2, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[appHighlightChange]',
  standalone: true
})
export class HighlightChangeDirective implements OnChanges {
  @Input('appHighlightChange') price!: number;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['price'] && !changes['price'].isFirstChange()) {
      const prev = changes['price'].previousValue;
      const curr = changes['price'].currentValue;

      // Lógica visual con Tailwind CSS
      // Si sube: fondo verde suave y borde verde
      // Si baja: fondo rojo suave y borde rojo
      const isGain = curr > prev;
      const bgClass = isGain ? 'bg-green-500/20' : 'bg-red-500/20';
      const borderClass = isGain ? 'border-green-500' : 'border-red-500';

      this.addClasses([bgClass, borderClass, 'transition-colors', 'duration-300']);

      // Quitamos el efecto después de 300ms (efecto flash)
      setTimeout(() => {
        this.removeClasses([bgClass, borderClass]);
      }, 300);
    }
  }

  private addClasses(classes: string[]) {
    classes.forEach(c => this.renderer.addClass(this.el.nativeElement, c));
  }

  private removeClasses(classes: string[]) {
    classes.forEach(c => this.renderer.removeClass(this.el.nativeElement, c));
  }
}
