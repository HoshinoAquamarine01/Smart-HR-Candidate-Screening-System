
export function applyLean<T>(query: T): T {
  if (query && typeof (query as any).lean === 'function') {
    return (query as any).lean();
  }
  return query;
}
