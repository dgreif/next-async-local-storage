import { AsyncLocalStorage } from "node:async_hooks";
import { cache } from "react";

const storage = new AsyncLocalStorage<string>();

export function getRequestId() {
  const store = storage.getStore();

  if (!store) {
    throw new Error("No request ID found in AsyncLocalStorage");
  }

  return store;
}

export function runWithRequestId<T>(requestId: string, fn: () => T): T {
  return storage.run(requestId, fn);
}

async function generateRequestId() {
  // fake async operation to generate a request ID
  await new Promise((resolve) => setTimeout(resolve, 10));
  return Math.random().toString(36).substring(2, 10);
}

export function withRequestContext<T, U>(
  fn: (props: U) => T
): (props: U) => Promise<T> {
  return async (props: U) => {
    const requestId = await cache(generateRequestId)();
    return storage.run(requestId, () => fn(props));
  };
}
