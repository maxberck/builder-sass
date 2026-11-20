export const LEAD_STATUSES = ["NEW", "CONTACTED", "CONVERTED"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
