// Public identifiers of the Resend resources (not secrets).
export const SEGMENT_ID = "6730b924-3dfc-44f8-8ce5-019e56269aa1";

export const TOPIC_KEYS = ["weekly", "monthly", "research"] as const;
export type TopicKey = (typeof TOPIC_KEYS)[number];

export const TOPICS: Record<TopicKey, { id: string; label: string }> = {
  weekly: { id: "377da336-5c64-4dda-9e1b-b47861bf69c7", label: "Weekly dispatch" },
  monthly: { id: "1945f25b-6cbb-4d27-9af9-89d6c17106f7", label: "Monthly report" },
  research: { id: "dca26682-338f-41f7-9c44-eaa979454c94", label: "Research articles" }
};

export const FROM = "predictiontools.directory Support <support@predictiontools.directory>";
export const SITE_ORIGIN = "https://predictiontools.directory";

/** Confirmation links are valid for 48 hours. */
export const TOKEN_TTL_SECONDS = 48 * 60 * 60;
