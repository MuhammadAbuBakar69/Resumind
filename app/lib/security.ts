export const getUserResourceKey = (
  username?: string,
  resourceType = "resource",
  id = ""
): string => {
  const safeUsername = (username ?? "anonymous").trim() || "anonymous";
  const safeResourceType = (resourceType ?? "resource").trim() || "resource";
  const safeId = (id ?? "").trim();

  return `${safeUsername}:${safeResourceType}:${safeId}`;
};

export const getResourceLookupKeys = (
  username: string | undefined,
  resourceType = "resource",
  id = ""
): string[] => {
  const safeUsername = (username ?? "anonymous").trim() || "anonymous";
  const safeType = (resourceType ?? "resource").trim() || "resource";
  const safeId = (id ?? "").trim();

  return Array.from(new Set([
    `${safeUsername}:${safeType}:${safeId}`,
    `${safeType}:${safeUsername}:${safeId}`,
    `${safeType}:${safeId}`,
    `${safeId}`,
  ]));
};

export const findResourceEntryById = async (
  kv: { get: (key: string) => Promise<string | null | undefined>; list: (pattern: string, includeValue?: boolean) => Promise<any> },
  username: string | undefined,
  resourceType: string,
  id: string,
): Promise<string | null | undefined> => {
  for (const key of getResourceLookupKeys(username, resourceType, id)) {
    const value = await kv.get(key);
    if (value) return value;
  }

  const safeType = resourceType.trim() || "resource";
  const entries = await kv.list(`${safeType}:*`, true);
  if (!Array.isArray(entries)) return null;

  for (const entry of entries) {
    const key = entry?.key;
    if (typeof key !== "string" || !key.endsWith(`:${id}`)) continue;
    if (typeof entry.value === "string" && entry.value.trim()) return entry.value;
    const value = await kv.get(key);
    if (value) return value;
  }

  return null;
};

export const listUserResourceKeys = async (
  kv: { list: (pattern: string, includeValue?: boolean) => Promise<any> },
  username: string | undefined,
  resourceType: string,
  includeLegacy = true,
) => {
  const safeUsername = (username ?? "anonymous").trim() || "anonymous";
  const safeType = (resourceType ?? "resource").trim() || "resource";

  const patterns = [
    `${safeUsername}:${safeType}:*`,
    `${safeType}:${safeUsername}:*`,
    ...(includeLegacy ? [`${safeType}:*`] : []),
  ];

  const merged = await Promise.all(
    patterns.map(async (pattern) => {
      try {
        const result = await kv.list(pattern, true);
        return Array.isArray(result) ? result : [];
      } catch {
        return [] as any[];
      }
    })
  );

  const seen = new Set<string>();
  return merged.flat().filter((item: any) => {
    const key = item?.key ?? item;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export function safeJsonParse<T>(value: string | null | undefined): {
  success: true;
  value: T;
} | {
  success: false;
  value: null;
  error: unknown;
} {
  if (value === null || value === undefined || value.trim() === "") {
    return {
      success: false,
      value: null,
      error: new Error("Empty JSON payload"),
    };
  }

  try {
    return {
      success: true,
      value: JSON.parse(value) as T,
    };
  } catch (error) {
    return {
      success: false,
      value: null,
      error,
    };
  }
}
