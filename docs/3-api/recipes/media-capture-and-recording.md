# Захват и запись медиа

С BFF можно записывать голос, камеру и экран, выбирать устройство в интерфейсе и проигрывать результат. Нужные методы есть на `Platform`: `getUserMedia`, `getDisplayMedia`, `createRecording`, а для воспроизведения — `createAudio` и `createVideo`. Сигнатуры — в [справочнике платформ](../platforms.md).

## Как это устроено

```text
getUserMedia / getDisplayMedia → MediaStreamRef (поток живёт на клиенте)
createRecording({ streams })   → Recording: start / pause / resume / stop
stop()                         → LocalFile (файл на клиенте, url = blob:…)
дальше                         → createAudio / createVideo / file.upload / downloadFile
```

- Сам медиапоток на BFF не передаётся. BFF получает `MediaStreamRef` с идентификатором и метаданными треков.
- После `recording.stop()` треки потока не останавливаются. Когда поток больше не нужен, вызовите `stream.stop()`. Файл освобождается через `file.destroy()`.
- `getDisplayMedia` и первый вызов `getUserMedia` требуют разрешения пользователя и действия пользователя, поэтому вызывайте их из обработчика нажатия.

## Голосовое сообщение

Задача: по кнопке записать голос с микрофона по умолчанию, остановить запись, прослушать её локально и при желании загрузить на сервер.

```ts
import { button, number, Page, text } from "@matreshka/bff/components";
import { createContext, when } from "@matreshka/bff/core";
import {
  currentClientPlatform,
  type LocalFile,
  type MediaStreamRef,
  type Recording,
} from "@matreshka/bff/platforms";
import { firstValueFrom } from "rxjs";

type VoiceState = {
  status: string;
  duration: number;
  error?: string;
};

export class VoiceChatPage extends Page {
  private mic?: MediaStreamRef;
  private recording?: Recording;
  private result?: LocalFile;

  private readonly context = createContext({
    data: async (): Promise<VoiceState> => ({ status: "idle", duration: 0 }),
  });

  async boot() {
    await this.context.init();
  }

  protected title() {
    return "Голосовое сообщение";
  }

  protected content() {
    return [
      text(this.context.ref("status")),
      number(this.context.ref("duration")),
      button(
        {
          onClick: () => void this.startRecording(),
          conditions: [when.equals(this.context.ref("status"), "idle")],
        },
        [text("Записать")],
      ),
      button(
        {
          onClick: () => void this.finishRecording(),
          conditions: [when.equals(this.context.ref("status"), "recording")],
        },
        [text("Стоп")],
      ),
      button(
        {
          onClick: () => void this.playPreview(),
          conditions: [when.equals(this.context.ref("status"), "ready")],
        },
        [text("Прослушать")],
      ),
      button(
        {
          onClick: () => void this.reset(),
          conditions: [when.equals(this.context.ref("status"), "ready")],
        },
        [text("Сбросить")],
      ),
    ];
  }

  private async startRecording() {
    const platform = currentClientPlatform();
    this.context.set({ status: "recording", duration: 0, error: undefined });

    try {
      this.mic = await firstValueFrom(platform.getUserMedia({ audio: true }));
      this.recording = await firstValueFrom(
        platform.createRecording({
          streams: this.mic,
          onTimeUpdate: ({ payload }) => {
            this.context.set({ duration: payload.duration });
          },
          onError: ({ payload }) => {
            this.context.set({ status: "error", error: payload.message });
          },
        }),
      );
      await firstValueFrom(this.recording.start());
    } catch (error) {
      this.context.set({
        status: "error",
        error: error instanceof Error ? error.message : String(error),
      });
      await this.cleanupStreams();
    }
  }

  private async finishRecording() {
    if (!this.recording) return;

    try {
      this.result = await firstValueFrom(this.recording.stop());
      this.context.set({
        status: "ready",
        duration: this.result.duration ?? 0,
      });
      // Дальше: this.result.upload({ url }) или
      // currentClientPlatform().downloadFile(this.result.url, this.result.name)
    } catch (error) {
      this.context.set({
        status: "error",
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      await firstValueFrom(this.recording.destroy());
      this.recording = undefined;
      await this.cleanupStreams();
    }
  }

  private async playPreview() {
    if (!this.result) return;

    const platform = currentClientPlatform();
    const audio = await firstValueFrom(
      platform.createAudio({ src: this.result.url }),
    );
    await firstValueFrom(audio.play());
  }

  private async reset() {
    if (this.result) {
      await firstValueFrom(this.result.destroy());
      this.result = undefined;
    }
    this.context.set({ status: "idle", duration: 0, error: undefined });
  }

  private async cleanupStreams() {
    if (this.mic) {
      await firstValueFrom(this.mic.stop());
      this.mic = undefined;
    }
  }
}
```

`recording.stop()` и выбор файла в `filePicker` возвращают один тип — `LocalFile`. У записи дополнительно есть `duration` и `kind`.

`text` показывает только строки, поэтому число выводится компонентом `number`. Схема у контекста не нужна: все поля меняет сервер, а клиент их только читает.

## Выбор конкретного микрофона

Задача: если микрофонов несколько, показать список и писать с выбранного.

Пока пользователь не дал разрешения, названия устройств (`label`) часто пустые. Короткий вызов `getUserMedia({ audio: true })` с последующим `stop()` заполняет их:

```ts
import { AudioInputDevice, type Platform } from "@matreshka/bff/platforms";
import { firstValueFrom } from "rxjs";

async function listMicrophones(platform: Platform) {
  const warm = await firstValueFrom(platform.getUserMedia({ audio: true }));
  await firstValueFrom(warm.stop());

  const devices = await firstValueFrom(platform.enumerateDevices());
  return devices.filter(
    (device): device is AudioInputDevice => device instanceof AudioInputDevice,
  );
}

async function recordFromDevice(platform: Platform, mic: AudioInputDevice) {
  const stream = await firstValueFrom(
    platform.getUserMedia({ audio: { deviceId: { exact: mic.deviceId } } }),
  );

  const recording = await firstValueFrom(
    platform.createRecording({ streams: stream }),
  );
  await firstValueFrom(recording.start());

  // … позже
  const file = await firstValueFrom(recording.stop());
  await firstValueFrom(recording.destroy());
  await firstValueFrom(stream.stop());
  return file;
}
```

В интерфейсе обычно кладут `deviceId` и `label` в контекст, рисуют список кнопками и в `onClick` вызывают `recordFromDevice` с выбранным устройством. Для камеры то же самое с `VideoInputDevice` и `getUserMedia({ video: { deviceId: { exact } } })`.

## Пауза и продолжение

Задача: работать как диктофон. Длительность считается только по времени записи — паузу клиент не учитывает.

```ts
button(
  {
    onClick: () => {
      void firstValueFrom(this.recording!.pause()).then(() => {
        this.context.set({ status: "paused" });
      });
    },
    conditions: [when.equals(this.context.ref("status"), "recording")],
  },
  [text("Пауза")],
);

button(
  {
    onClick: () => {
      void firstValueFrom(this.recording!.resume()).then(() => {
        this.context.set({ status: "recording" });
      });
    },
    conditions: [when.equals(this.context.ref("status"), "paused")],
  },
  [text("Продолжить")],
);
```

После `stop()` на том же `Recording` можно снова вызвать `start()`: клиент создаст новый `MediaRecorder` на тех же потоках. Если потоки уже остановлены, сначала снова вызовите `getUserMedia`.

## Видеозаметка с камеры

Задача: записать короткий ролик с камеры и проиграть его через `createVideo`.

```ts
import { MediaKind } from "@matreshka/bff/platforms";

const platform = currentClientPlatform();

const camera = await firstValueFrom(
  platform.getUserMedia({ audio: true, video: { facingMode: "user" } }),
);

const recording = await firstValueFrom(
  platform.createRecording({ streams: camera }),
);
await firstValueFrom(recording.start());

// …
const file = await firstValueFrom(recording.stop());
await firstValueFrom(recording.destroy());
await firstValueFrom(camera.stop());

if (file.kind === MediaKind.Video) {
  const video = await firstValueFrom(platform.createVideo({ src: file.url }));
  await firstValueFrom(video.play());
}
```

`kind` результата зависит от того, есть ли в исходных потоках видеодорожки, а не только от `mimeType`.

## Запись экрана

Задача: записать экран или окно, которое пользователь выбирает в системном окне браузера.

`getDisplayMedia` не использует `enumerateDevices`: источник выбирает сам пользователь. Вызов нужен сразу после действия пользователя.

```ts
button({ onClick: () => void this.recordScreen() }, [text("Записать экран")]);

private async recordScreen() {
  const platform = currentClientPlatform();

  try {
    const screen = await firstValueFrom(
      platform.getDisplayMedia({ video: true, audio: true }),
    );
    // audio: true — системный звук вкладки или экрана, если браузер его отдаёт

    const recording = await firstValueFrom(
      platform.createRecording({ streams: screen }),
    );
    await firstValueFrom(recording.start());
    this.screen = screen;
    this.recording = recording;
  } catch (error) {
    this.context.set({
      status: "error",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
```

Если пользователь закрыл окно выбора, `Observable` завершается ошибкой — покажите её в интерфейсе.

## Экран и микрофон в одном файле

Задача: записать видео с экрана и голос с микрофона. Клиент объединяет дорожки в один поток перед записью.

```ts
import { combineLatest, firstValueFrom } from "rxjs";

const platform = currentClientPlatform();

const [screen, mic] = await firstValueFrom(
  combineLatest([
    platform.getDisplayMedia({ video: true, audio: false }),
    platform.getUserMedia({ audio: true }),
  ]),
);

const recording = await firstValueFrom(
  platform.createRecording({
    streams: [screen, mic],
    // mimeType: "video/webm;codecs=vp9,opus", // можно не указывать
  }),
);
await firstValueFrom(recording.start());

// …
const file = await firstValueFrom(recording.stop());
await firstValueFrom(recording.destroy());
await firstValueFrom(screen.stop());
await firstValueFrom(mic.stop());

const video = await firstValueFrom(platform.createVideo({ src: file.url }));
await firstValueFrom(video.play());
```

В браузере без matreshka это выглядело бы так:

```js
const screen = await navigator.mediaDevices.getDisplayMedia({ video: true });
const microphone = await navigator.mediaDevices.getUserMedia({ audio: true });
const stream = new MediaStream([
  ...screen.getVideoTracks(),
  ...microphone.getAudioTracks(),
]);
const recorder = new MediaRecorder(stream);
```

## Только захват потока, без записи

Задача: открыть микрофон или камеру для своей логики, например для предпросмотра.

```ts
const mic = await firstValueFrom(
  platform.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true },
  }),
);

console.log(mic.id, mic.tracks);
// Когда поток больше не нужен:
await firstValueFrom(mic.stop());
```

`mic.tracks` — снимок метаданных на момент открытия потока (`kind`, `label`, `settings`), а не живой объект.

## Ошибки

| Ситуация                             | Что происходит                                       |
| ------------------------------------ | ---------------------------------------------------- |
| Пользователь отказал в разрешении    | `getUserMedia` или `getDisplayMedia` завершается ошибкой |
| Пользователь закрыл окно выбора экрана | `getDisplayMedia` завершается ошибкой              |
| Нет устройства или неверный `deviceId` | `getUserMedia` завершается ошибкой                 |
| `start` без открытых потоков         | `recording.start` завершается ошибкой                |
| `stop`, когда запись не шла          | `recording.stop` завершается ошибкой                 |

```ts
try {
  await firstValueFrom(platform.getUserMedia({ audio: true }));
} catch (error) {
  this.context.set({
    status: "error",
    error: error instanceof Error ? error.message : String(error),
  });
}
```

Обработчик `onError` в `createRecording` ловит ошибки самого `MediaRecorder`, а не отказ в разрешении при `getUserMedia`.

## Порядок освобождения ресурсов

Рекомендуемый порядок после записи:

1. `recording.stop()` — получить `LocalFile` для прослушивания, загрузки или скачивания.
2. `recording.destroy()` — закрыть сессию записи. Сам файл при этом не освобождается.
3. `stream.stop()` для каждого `MediaStreamRef`.
4. `file.destroy()` — освободить файл на клиенте, когда он больше не нужен.

При отключении клиента сессии на BFF закрываются, но явный `stop()` на потоке после успешного сценария остаётся задачей приложения.

## Дальше

- [Платформы](../platforms.md) — сигнатуры `getUserMedia`, `createRecording`, `createAudio`, `createVideo`, `enumerateDevices`.
- [Команды платформы](../../architecture/platform-actions.md) — подтверждения и потоковые сессии команд.
- [Рецепты](cookbook.md) — короткие решения других задач.
