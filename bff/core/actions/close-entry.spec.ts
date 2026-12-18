import { describe, expect, it } from "vitest";
import { Client, runWithClient } from "..";
import { button, text } from "../../components";
import { dialog, type Dialog } from "../../components/entries/dialog";
import { closeEntry } from "./close-entry";

function createClient(): Client {
  return new Client();
}

describe("close entry local action", () => {
  it("closeEntry вне entry-контекста сериализует базовый id", () => {
    const dlg = dialog({ content: [] });
    const action = closeEntry(dlg);
    expect(action.toJSON()).toEqual({
      class: "close-entry",
      payload: { target: dlg.id },
    });
  });

  it("dialog.local.close в дереве сериализует базовый id компонента", () => {
    const client = createClient();
    const dlg: Dialog = dialog({
      content: [
        () => button({ onClick: dlg.local.close() }, [text("Закрыть")]),
      ],
    });
    const config = runWithClient(client, () => dlg.serialize());
    const buttonConfig = config.properties.content[0];
    expect(buttonConfig.interactions?.click?.[0]).toEqual({
      class: "close-entry",
      payload: { target: dlg.id },
    });
  });

  it("instance.local.close сериализует id конкретного instance", () => {
    const client = createClient();
    const dlg = dialog({ content: [] });
    const instance = runWithClient(client, () => dlg.createInstance());

    expect(instance.local.close().toJSON()).toEqual({
      class: "close-entry",
      payload: { target: instance.id },
    });
  });
});
