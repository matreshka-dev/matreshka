import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileDownloadCsvContentMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MobileDownloadCsvContent,
      {
        filename: string;
        content: string[][];
      }
    >
  >
>;

export type MobileDownloadCsvContentPayload =
  MobileDownloadCsvContentMessage["payload"];

export function createMobileDownloadCsvContentMessage(
  target: string,
  payload: MobileDownloadCsvContentPayload,
): MobileDownloadCsvContentMessage {
  return pingable<MobileDownloadCsvContentMessage>({
    type: BffToClientType.MobileDownloadCsvContent,
    target,
    payload,
  });
}
