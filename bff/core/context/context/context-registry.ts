import type { Client } from "../../session/client";
import type { AnyContext } from "./context";

type ContextClientBinding = {
  /** Клиенту уже отправляли ContextInitMessage */
  initSent: boolean;
};

type ContextRegistryEntry = {
  context: AnyContext;
  clients: Map<Client, ContextClientBinding>;
};

/** Глобальный реестр контекстов: lookup по id, привязки к клиентам, учёт init. */
const contextRegistry = new Map<string, ContextRegistryEntry>();

export function registerContext(context: AnyContext) {
  contextRegistry.set(context.id, {
    context,
    clients: new Map(),
  });
}

export function unregisterContext(contextId: string) {
  contextRegistry.delete(contextId);
}

export function getContextById(contextId: string): AnyContext | undefined {
  return contextRegistry.get(contextId)?.context;
}

export function getRegistryEntry(contextId: string) {
  return contextRegistry.get(contextId);
}

export function bindClient(context: AnyContext, client: Client): boolean {
  const entry = contextRegistry.get(context.id);
  if (!entry || entry.clients.has(client)) {
    return false;
  }
  entry.clients.set(client, { initSent: false });
  return true;
}

export function markInitSent(contextId: string, client: Client) {
  const binding = contextRegistry.get(contextId)?.clients.get(client);
  if (binding) {
    binding.initSent = true;
  }
}

export function isInitSent(contextId: string, client: Client) {
  return contextRegistry.get(contextId)?.clients.get(client)?.initSent ?? false;
}

export function unbindClient(contextId: string, client: Client) {
  const entry = contextRegistry.get(contextId);
  if (!entry) {
    return false;
  }
  entry.clients.delete(client);
  return entry.clients.size === 0;
}

export function isClientBound(contextId: string, client: Client): boolean {
  return getRegistryEntry(contextId)?.clients.has(client) ?? false;
}
