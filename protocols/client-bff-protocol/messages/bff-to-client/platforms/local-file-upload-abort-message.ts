import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type LocalFileUploadAbortMessage = Reliable<
  Targeted<Message<BffToClientType.LocalFileUploadAbort>>
>;

export function createLocalFileUploadAbortMessage(
  target: string,
): LocalFileUploadAbortMessage {
  return pingable<LocalFileUploadAbortMessage>({
    type: BffToClientType.LocalFileUploadAbort,
    target,
  });
}
