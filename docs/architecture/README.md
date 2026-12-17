# Архитектура matreshka

Этот раздел описывает внутреннее устройство matreshka: какие сущности участвуют в обмене сообщениями, как устроен runtime, где находятся ограничения in-memory модели и какие компромиссы заложены в транспортный слой.

## Что читать в первую очередь

1. [`protocol.md`](protocol.md) — общий wire-format сообщений и основные message groups.
2. [`platform-actions.md`](platform-actions.md) — философия platform-action: обязательный ответ клиента (результат или ack).
3. [`context-lifecycle.md`](context-lifecycle.md) — жизненный цикл Context на BFF и клиенте, `context-destroy`, holds.
4. [`context-create-factory.md`](context-create-factory.md) — зачем нужен `createContext`, compile-time связка `schema` и `data`, и почему это не только задача класса `Context`.
5. [`context-ref-type-naming.md`](context-ref-type-naming.md) — модель типов вокруг `ContextRef` и правила нейминга.
6. [`context-update-delivery.md`](context-update-delivery.md) — `Observable<ContextUpdateDelivery>`, прогресс `delivered` и receipt по клиентам.
7. [`context-diff.md`](context-diff.md) — как BFF строит partial tree: `$remove`, `$move`, `$insert`, `$set` и частичное обновление.
8. [`client-rendering.md`](client-rendering.md) — как клиент загружает контексты, проверяет conditions и монтирует компоненты.
9. [`message-delivery.md`](message-delivery.md) — надёжная доставка, подтверждения получения, retry, дедупликация и RTT/ping.
10. [`operations.md`](operations.md) — reconnect, lifecycle клиента, эксплуатационные ограничения и best practices.
11. [`mobile-client-ota.md`](mobile-client-ota.md) — Cap iOS/Android: как клиент обновляется «по воздуху» из npm — виды обновлений, временный и основной бандл, коды ошибок, диагностика.

## Карта архитектурных документов

- [`protocol.md`](protocol.md) — базовая форма сообщения, `target`, основные типы обмена между BFF и клиентом.
- [`platform-actions.md`](platform-actions.md) — request/response платформы, результат или пустой ack, отслеживание и цепочки после завершения.
- [`context-lifecycle.md`](context-lifecycle.md) — создание, sync, destroy на BFF; holds и `pendingDestroy` на клиенте.
- [`context-create-factory.md`](context-create-factory.md) — роль `createContext` как compile-time слоя поверх runtime-класса `Context`.
- [`context-ref-type-naming.md`](context-ref-type-naming.md) — роли типов вокруг `ContextRef`: path-aware, extractor, value-only ref и naming-конвенции.
- [`context-update-delivery.md`](context-update-delivery.md) — server-side доставка `Context` updates, накопительный `delivered` и reliable receipt.
- [`context-diff.md`](context-diff.md) — partial tree: `$remove`, `$move`, `$insert`, `$set` и выбор более короткого JSON.
- [`client-rendering.md`](client-rendering.md) — `ContextHub`, `ComponentHub`, `ready$`, `display$`, conditions, rules и реакция на `change$`.
- [`overlay-dom-order.md`](overlay-dom-order.md) — порядок overlays в DOM вокруг основного контента для корректной tab order без настроек на BFF.
- [`message-delivery.md`](message-delivery.md) — детальная схема механизма надёжной отправки и обработки сообщений.
- [`operations.md`](operations.md) — как ведёт себя runtime при disconnect, reconnect, рестарте процесса и multi-instance deployment.
- [`mobile-client-ota.md`](mobile-client-ota.md) — native OTA (Over-The-Air) `@matreshka/client-ios` / `client-android`: критичные и фоновые обновления, `markReady`, повторы при смене сети.
- [Политика версий пакетов](../reference/versioning.md) — semver, `protocolVersion`, каскад релизов (не wire-format, а релизная дисциплина).
- [`notes.md`](notes.md) — **черновик**, не часть onboarding.

## Что не входит в этот раздел

Практика написания страниц, компонентов и контекстов — в [getting started](../getting-started/overview.md) и [guides](../guides/README.md).
