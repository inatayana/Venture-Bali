/** Internal-only detail records for one vendor. Never sent to public APIs. */
export interface VendorRelations {
  contracts: Array<Record<string, unknown>>;
  payouts: Array<Record<string, unknown>>;
  incidents: Array<Record<string, unknown>>;
  performanceLogs: Array<Record<string, unknown>>;
  counts: {
    contracts: number;
    payouts: number;
    incidents: number;
    openIncidents: number;
    performanceLogs: number;
  };
}
