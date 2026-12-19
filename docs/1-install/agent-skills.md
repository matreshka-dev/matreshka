# Agent Skills

[Agent Skills](https://skills.sh/) — небольшие инструкции для AI-агентов в Cursor и других редакторах. Набор скиллов matreshka подсказывает агенту соглашения фреймворка: как работать с контекстами и ссылками на их поля, строить раскладку, маршруты, всплывающие слои и формы и каких ошибок избегать при отправке страницы клиенту.

Скиллы не заменяют документацию. Агент подключает их по одному, когда правит код BFF и задача совпадает с описанием скилла. Полный список с описаниями — в [репозитории agents--skill](https://github.com/matreshka-dev/agents--skill).

## Пример

В корне проекта на matreshka выполните:

```bash
npx skills add matreshka-dev/agents--skill
```

Только для Cursor:

```bash
npx skills add matreshka-dev/agents--skill --agent cursor
```

Утилита скачивает репозиторий со скиллами и копирует их в `.agents/skills/`. В зависимости от настроек она также кладёт их в папку скиллов вашего агента.

Другие полезные команды:

```bash
# обновить установленные скиллы
npx skills update

# найти другие скиллы
npx skills find matreshka

# поставить только выбранные скиллы
npx skills add matreshka-dev/agents--skill --skill context-init-in-boot prefer-context-ref-in-ui
```

## Какой скилл за что отвечает

Таблицы ниже помогают понять, какой скилл сработает в той или иной задаче. Подробности — в `SKILL.md` каждого скилла.

### Контексты и отправка страницы

| Задача                                                         | Скилл                                                                    |
| -------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Новый `Context`: когда он уничтожается, нужен ли `persistent`  | `context-plan-destroy-on-create`                                         |
| Общий кэш на весь процесс (`persistent: true`)                 | `context-plan-destroy-on-create`                                         |
| `context.get()` в `content()` или `overlays()`                 | `context-init-in-boot`                                                   |
| Реактивный интерфейс без лишнего `init()`                      | `prefer-context-ref-in-ui`, `context-init-in-boot`                       |
| Подстановка значений в строки и `link`                         | `context-ref-in-strings`                                                 |
| Уничтожение контекста вместе со страницей или диалогом         | `context-destroy-with-entry`                                             |
| Счётчик или корзина в общей оболочке приложения                | `client-scoped-context-for-shared-ui`                                    |
| JWT или tenant, которые нужны до построения страницы           | `storage-vs-context`, `route-guard-return-undefined`                     |
| Подписка на `watch()`                                          | `context-subscribe-take-until-destroy`                                   |
| Zod-схема для полей ввода                                      | `context-zod-draft-not-live-strict`                                      |
| Zod-проверка данных из недоверенных источников                 | `context-validate-untrusted-sources`                                     |
| `{ sync: false }`, состояние только на клиенте, индикатор загрузки | `context-local-sync-false`, `instant-ui-set-context-value`           |

### Интерфейс, списки, страницы и диалоги

| Задача                                                          | Скилл                                                                    |
| --------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Жизненный цикл страницы и диалога, анимации входа и выхода      | `entry-lifecycle-on-enter-leave`                                         |
| Индикатор загрузки на кнопке                                    | `rules-not-conditions-for-loading-ui`, `prevent-duplicate-form-submit`   |
| Списки `forEach`                                                | `foreach-stable-track`, `strict-context-ref`, `context-value-ref-in-api` |
| Общий хелпер или метод, который принимает ссылку на значение    | `context-value-ref-in-api`                                               |
| Не передавать весь контекст ради одного значения                | `prefer-context-value-ref`                                               |
| Типизация ссылок на странице (контекст и путь)                  | `strict-context-ref`                                                     |
| Функция принимает `Context` или `ContextRef`                    | `preserve-context-generics`                                              |
| «Или» и «и» в условиях                                          | `when-oneof-vs-when-any`                                                 |
| Один компонент в двух местах, `animate`                         | `create-instance-before-serialize`                                       |
| Ошибка «color token not found»                                  | `register-color-tokens`                                                  |

### События, формы, переходы

| Задача                                        | Скилл                                                      |
| --------------------------------------------- | ---------------------------------------------------------- |
| Отправка формы по Enter                       | `form-submit-shared-handler`                               |
| Показ ошибок асинхронных обработчиков         | `return-server-action-promise`                             |
| Авторизация и проверки в `ServerAction`       | `server-action-validate-in-handler`                        |
| Мгновенное переключение или загрузка на клиенте | `instant-ui-set-context-value`, `context-local-sync-false` |
| Ссылка или программный переход                | `link-vs-navigate`                                         |
| Диалог или меню у кнопки                      | `dialog-vs-popover-platform`                               |

### Раскладка

| Задача                                               | Скилл                                                                                                     |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `grow` и `basis` во flex-раскладке                   | `flex-item-in-stack`                                                                                      |
| Письмо справа налево, безопасные зоны, привязка слоёв | `layout-start-end-not-left-right`, `safe-area-for-page-dialog-overlays`, `safe-area-with-fixed-flex-item` |
| Таблица с колонками                                  | `table-layout-with-grid-subgrid`                                                                          |
| Плавающая кнопка на странице                         | `page-overlays-method-vs-set-overlays`                                                                    |

## Скиллы и разделы документации

Скиллы покрывают те же темы, что и [Основные понятия](../2-concepts/README.md):

- [Контексты](../2-concepts/context.md) — скиллы `context-*` и `storage-vs-context`. Состояние только на клиенте — [Локальные изменения контекста](../3-api/context-local-sync.md), сценарии уничтожения — [Уничтожение контекстов](../advanced/context-destroy-scenarios.md).
- [Условия](../2-concepts/conditions.md) — `when-oneof-vs-when-any`, `rules-not-conditions-for-loading-ui`.
- [События и действия](../2-concepts/events-and-actions.md) — формы, `instant-ui-set-context-value`, `return-server-action-promise`.
- [Раскладка](../2-concepts/layout.md) и [всплывающие слои](../2-concepts/overlays.md) — скиллы о раскладке, безопасных зонах и слоях.
- [Роутинг](../2-concepts/routing.md) — `route-guard-return-undefined`, `link-vs-navigate`.
- [Рецепты](../3-api/recipes/cookbook.md) — готовые решения типовых задач.

## Дальше

- [Основные понятия](../2-concepts/README.md) — как устроено приложение на matreshka.
