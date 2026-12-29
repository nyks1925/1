import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fetchFeed, fetchMutualActivities, fetchProfile, usernameTaken } from "./public-db.server";

function extractViewerUserId(ctx: unknown): string | undefined {
  const request = (ctx as { request?: Request }).request;
  const authHeader = request?.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return undefined;
  const token = authHeader.slice(7);
  try {
    const parts = token.split(".");
    if (parts.length === 3 && parts[1]) {
      const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf-8"));
      if (payload?.sub) return String(payload.sub);
    }
  } catch {
    // ignore jwt decode errors
  }
  return undefined;
}

export const getFeed = createServerFn({ method: "GET" }).handler(async () => fetchFeed());

export const getMutualActivities = createServerFn({ method: "GET" }).handler(async (ctx) =>
  fetchMutualActivities(extractViewerUserId(ctx)),
);

export const getShowReviews = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ tmdbId: z.number().int().positive() }).parse(d))
  .handler(async ({ data }) => fetchFeed(data.tmdbId));

export const getProfile = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ username: z.string().trim().min(1).max(40) }).parse(d))
  .handler(async (ctx) => fetchProfile(ctx.data.username, extractViewerUserId(ctx)));

export const checkUsernameTaken = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ username: z.string().regex(/^[a-z0-9_]{3,18}$/) }).parse(d))
  .handler(async ({ data }) => ({ taken: await usernameTaken(data.username) }));
