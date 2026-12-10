import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { type AppPageMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/app/index';
import type { PageConfig } from '@matreshka/client-bff-protocol/types/page-config';
import { filter, map } from 'rxjs';
import { PostmanService } from '../services/postman.service';
import { isType } from '@matreshka/client-bff-protocol/messages/message';
import { BffToClientType } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type';

export const routeResolver: ResolveFn<PageConfig> = (route, state) => {
  const postman = inject(PostmanService);
  return postman.incomingMessage$.pipe(
    filter(
      (message): message is AppPageMessage => isType(BffToClientType.AppPage)(message),
    ),
    map((message) => message.payload),
  );
};
