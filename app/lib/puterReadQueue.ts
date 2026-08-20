type ReadTask<T> = () => Promise<T>;

const maxConcurrentReads = 2;
let activeReads = 0;
const pendingReads: Array<() => void> = [];

const runNextRead = () => {
  if (activeReads >= maxConcurrentReads || pendingReads.length === 0) return;

  const next = pendingReads.shift();
  if (!next) return;
  activeReads += 1;
  next();
};

export const queuedPuterRead = async <T>(read: ReadTask<T>): Promise<T> => {
  await new Promise<void>((resolve) => {
    pendingReads.push(resolve);
    runNextRead();
  });

  try {
    return await read();
  } finally {
    activeReads -= 1;
    runNextRead();
  }
};

export const isExpectedPuterReadError = (error: any): boolean => {
  const message = String(error?.message || error?.error || "").toLowerCase();
  return error?.status === 404 ||
    error?.status === 429 ||
    error?.code === "ENOENT" ||
    error?.code === "subject_does_not_exist" ||
    error?.code === "too_many_requests" ||
    message.includes("404") ||
    message.includes("file or directory not found") ||
    message.includes("too many concurrent requests");
};

export const readWithRetry = async <T>(read: ReadTask<T>, retries = 2): Promise<T> => {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await queuedPuterRead(read);
    } catch (error) {
      if (attempt >= retries || !isExpectedPuterReadError(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
    }
  }
};
