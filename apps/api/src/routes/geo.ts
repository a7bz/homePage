import { Hono } from "hono";
import type { Env } from "../db/client";

type CfGeo = {
  city?: string;
  region?: string;
  country?: string;
  latitude?: string;
  longitude?: string;
};

export const geoRoute = new Hono<{ Bindings: Env }>().get("/", (c) => {
  const cf = (c.req.raw as Request & { cf?: CfGeo }).cf;
  if (cf && cf.latitude && cf.longitude) {
    return c.json({
      found: true,
      source: "cloudflare",
      city: cf.city ?? cf.region ?? "",
      region: cf.region ?? "",
      country: cf.country ?? "",
      latitude: Number(cf.latitude),
      longitude: Number(cf.longitude),
    });
  }
  return c.json({ found: false, source: "none" });
});
