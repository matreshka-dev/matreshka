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
import { calculateSizeStyles } from '../../server/utils/calculate-styles';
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

  /** Flex узла `overlay-host`: тот же расчёт, что у хоста из {@link ServerComponent.calculateStyles}. */
  overlayHostFlexStyles = computed(() =>
    calculateSizeStyles({ flexItem: this.parent()?.properties?.flexItem }),
  );

  overlaysBeforeContent = computed(() =>
    sortOverlaysForDom(this.overlays(), 'before'),
  );

  overlaysAfterContent = computed(() =>
    sortOverlaysForDom(this.overlays(), 'after'),
  );

  parentClass = computed(() => this.parent()?.class ?? 'app');
  platform = computed(() => !this.parent());
}
