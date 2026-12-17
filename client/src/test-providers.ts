import type { Provider } from '@angular/core';
import { SERVER_COMPONENT_WRAPPER_COMPONENT } from './app/tokens/server-component-wrapper-component';

/**
 * `PopupService` создаётся как root-сервис и требует компонент-обёртку.
 * В тестах, которые не открывают popover/dialog, достаточно заглушки.
 * Спека может перекрыть токен своим провайдером.
 */
const providers: Provider[] = [
  {
    provide: SERVER_COMPONENT_WRAPPER_COMPONENT,
    useValue: class {},
  },
];

export default providers;
