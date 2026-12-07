import { MediaKind } from "@matreshka/client-bff-protocol/enums/media-kind";
import type {
  LocalFileUploadProgress,
  LocalFileUploadResponse,
} from "./local-file";

export type LocalFileUploadEvent =
  | LocalFileUploadProgress
  | LocalFileUploadResponse;

export type LocalFileUploadOptions = {
  url: string;
  fieldName?: string;
  headers?: Record<string, string>;
  fields?: Record<string, string>;
};

export type LocalFileInit = {
  id: string;
  url: string;
  type: string;
  size: number;
  name: string;
  lastModified: number;
  duration?: number;
  kind?: MediaKind;
};
