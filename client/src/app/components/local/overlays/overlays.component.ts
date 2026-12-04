import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  ViewEncapsulation,
} from '@angular/core';
import {
  ServerComponentConfig,
  type Overlay,
} from '../../server/server-component-config';
import {
  calculateOverlayHostClipStyles,
  calculateSizeStyles,
} from '../../server/utils/calculate-styles';
import { sortOverlaysForDom } from './overlay-dom-order';
import { OverlayHostComponent } from './overlay-host.component';

@Component({
  selector: 'app-overlays',
  imports: [forwardRef(() => OverlayHostComponent)],
  templateUrl: './overlays.component.html',
  styleUrl: './overlays.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverlaysComponent {
  /** Элементы слоя с якорями (страница, компонент или платформа). */
  overlays = input<ReadonlyArray<Overlay>>([]);

  /** Задан — основной контент в ng-content; префикс класса оверлея для якорных записей. */
  parent = input<ServerComponentConfig | undefined>(undefined);

  /**
   * Стили `.server-components-list__overlay-host`: flexItem как у родителя, плюс radius и
   * overflow:hidden — overlays siblings контента, без клипа на host BackdropBlur уходит за углы.
   */
  overlayHostStyles = computed(() => ({
    ...calculateSizeStyles({ flexItem: this.parent()?.properties?.flexItem }),
    ...calculateOverlayHostClipStyles({
      radius: this.parent()?.properties?.radius,
    }),
  }));

  overlaysBeforeContent = computed(() =>
    sortOverlaysForDom(this.overlays(), 'before'),
  );

  overlaysAfterContent = computed(() =>
    sortOverlaysForDom(this.overlays(), 'after'),
  );

  parentClass = computed(() => this.parent()?.class ?? 'app');
  platform = computed(() => !this.parent());
}
