import { InjectionToken, Type } from '@angular/core';
import type { ServerComponentWrapperComponent } from '../components/server/server-component-wrapper/server-component-wrapper.component';

/**
 * DI-токен для `ServerComponentWrapperComponent`.
 *
 * Runtime-импорт компонента здесь намеренно отсутствует (только `import type`),
 * чтобы `PopupService` не тянул ES-module цикл через wrapper → overlays → overlay-host.
 */
export const SERVER_COMPONENT_WRAPPER_COMPONENT = new InjectionToken<
  Type<ServerComponentWrapperComponent>
>('SERVER_COMPONENT_WRAPPER_COMPONENT');
