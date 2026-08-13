export function getUserResourceKey(username: string | null | undefined, resource: string, id: string): string {
  const safeUsername = (username ?? "anonymous").trim();
  const safeResource = resource.trim();
  const safeId = id.trim();

  if (!safeUsername || !safeResource || !safeId) {
    return `${safeResource}:${safeId || "unknown"}`;
  }

  return `${safeResource}:${safeUsername}:${safeId}`;
}

export function authorizeUserResourceAccess({
  username,
  resourceKey,
  resource,
  id,
}: {
  username: string | null | undefined;
  resourceKey: string;
  resource: string;
  id: string;
}): { authorized: boolean; status: 200 | 403 | 404 } {
  const safeUsername = (username ?? "anonymous").trim();
  const safeResource = (resource ?? "").trim();
  const safeId = (id ?? "").trim();

  if (!safeUsername || !safeResource || !safeId) {
    return { authorized: false, status: 403 };
  }

  const expectedKey = getUserResourceKey(safeUsername, safeResource, safeId);

  if (resourceKey === expectedKey) {
    return { authorized: true, status: 200 };
  }

  if (resourceKey.includes(`:${safeUsername}:`) || resourceKey.includes(`${safeResource}:${safeUsername}:`)) {
    return { authorized: false, status: 403 };
  }

  return { authorized: false, status: 404 };
}
