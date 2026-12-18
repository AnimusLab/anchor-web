export const matches = (row: any, where: any): boolean =>
  Object.entries(where ?? {}).every(([key, value]: [string, any]) => {
    if (value && typeof value === "object" && !(value instanceof Date)) {
      if ("not" in value) return row[key] !== undefined && row[key] !== null && row[key] !== value.not;
      if ("gt" in value) return row[key] != null && row[key] > value.gt;
    }
    return row[key] === value;
  });

const table = (rows: any[], opts: { uniqueId?: boolean } = {}) => ({
  rows,
  findUnique: async ({ where }: any) => rows.find((row) => matches(row, where)) ?? null,
  findFirst: async ({ where, orderBy }: any = {}) => {
    const found = rows.filter((row) => matches(row, where));
    if (orderBy) found.reverse();
    return found[0] ?? null;
  },
  findMany: async ({ where }: any = {}) => rows.filter((row) => matches(row, where)),
  create: async ({ data }: any) => {
    if (opts.uniqueId && data.id && rows.some((row) => row.id === data.id)) throw Object.assign(new Error("unique"), { code: "P2002" });
    const row = { id: data.id ?? `row_${rows.length + 1}`, createdAt: new Date(), timestamp: new Date(Date.now() + rows.length), ...data };
    rows.push(row);
    return row;
  },
});

export function fakeDb(seed: Record<string, any[]> = {}) {
  const db: any = {
    locks: [] as string[],
    apiKey: table(seed.apiKey ?? []),
    telemetryEvent: table(seed.telemetryEvent ?? [], { uniqueId: true }),
    governanceIdentity: table(seed.governanceIdentity ?? []),
    governanceAccessRequest: table(seed.governanceAccessRequest ?? []),
    replayAccessLog: table(seed.replayAccessLog ?? []),
    ledgerEntry: table(seed.ledgerEntry ?? []),
    $queryRaw: async (_strings: TemplateStringsArray, ...values: any[]) => {
      db.locks.push(String(values[0]));
      return [];
    },
    $transaction: async (fn: (tx: any) => Promise<any>) => fn(db),
  };
  return db;
}