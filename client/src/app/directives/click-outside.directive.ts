import { Directive, ElementRef, output } from '@angular/core';

@Directive({
  selector: '[clickOutside]',
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class ClickOutsideDirective {
  clickOutside = output();
  constructor(private elementRef: ElementRef<HTMLElement>) {}

  onDocumentClick(event: MouseEvent) {
    const target = event.target;
    if (
      !(target instanceof Node) ||
      !this.elementRef.nativeElement.contains(target)
    ) {
      this.clickOutside.emit();
    }
  }
}
