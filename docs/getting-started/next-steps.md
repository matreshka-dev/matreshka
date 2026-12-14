# Следующие шаги

**Цель:** пройти все основы Matreshka в порядке, в котором они понадобятся при
разработке приложения.

## Уже пройдено (onboarding)

1. [Обзор](overview.md)
2. [Локальная настройка](local-setup.md)
3. [Первое приложение](first-app.md)
4. [Состояние и события](state-and-events.md)

## Основной маршрут

Читайте главы последовательно: в конце каждой есть один следующий обязательный
шаг.

1. [Роутинг](../guides/routing.md) — параметры URL и guards
2. [Storage](../guides/storage.md) — клиентское состояние и данные для guards
3. [Context](../guides/context.md) — серверное состояние и `ContextRef`
4. [Conditions](../guides/conditions.md) — условный UI и действия
5. [Основы компонентов](../guides/components-basics.md) — дерево, `rules` и `forEach`
6. [События и действия](../guides/events-and-actions.md) — обработчики и клиентские действия
7. [Layout](../guides/layout.md) — `stack`, `grid`, `row`, `column` и `surface`
8. [Overlays](../guides/overlays.md) — слои и диалоги
9. [Cookbook](../recipes/cookbook.md) — практика после прохождения основ

## Не входят в основной маршрут

Эти разделы открывайте по мере задачи:

- [Клиент из npm](client-from-npm.md) — production-бандл `@matreshka/client-*`, sync и `config.json`;
- [Сборка и запуск Android / iOS](mobile-build-and-run.md) — Capacitor, эмулятор, live reload;
- [Обновление пакетов](updating.md) — контракт, dist-tag, BFF и клиент;
- [sync в local-действиях Context](../guides/context-local-sync.md) — `{ sync: false }` и client-only UI;
- [Reference](../reference/README.md) — полные каталоги API;
- [Architecture](../architecture/README.md) — протокол, доставка и reconnect;
- [Advanced](../advanced/README.md) — адресация инстансов и сложные сценарии;
- [Gateway](../gateway/README.md) — несколько BFF и единая точка входа;
- [Agent skills](../ai/agent-skills.md) — помощь AI-агенту при работе с Matreshka.

## Что дальше

**Следующий обязательный шаг:** [Роутинг](../guides/routing.md).
