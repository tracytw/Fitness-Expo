import { createClient } from "@sanity/client";

// client for queries
const config = {
  projectId: "c6xeriju",
  dataset: "production",
  useCdn: true, // set to `false` to bypass the edge cache
  apiVersion: "2025-02-06",
};

// admin client for mutations
const adminConfig = { ...config, token: process.env.SANITY_API_EDITOR_TOKEN };

export const client = createClient(config);
export const adminClient = createClient(adminConfig);
