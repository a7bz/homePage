import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { getRepository, readEnv, type Env } from "./db/client";
import { authRoute } from "./routes/auth";
import { categoriesRoute } from "./routes/categories";
import { geoRoute } from "./routes/geo";
import { projectsRoute } from "./routes/projects";
import { settingsRoute } from "./routes/settings";
import { socialsRoute } from "./routes/socials";
import { tracksRoute } from "./routes/tracks";

const app = new Hono<{ Bindings: Env }>().basePath("/api");

app.use("*", logger());
app.use("*", (c, next) =>
  cors({
    origin: readEnv(c.env, "CORS_ORIGIN")?.split(",") ?? "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    maxAge: 86400,
  })(c, next),
);

app.get("/health", (c) => c.json({ ok: true, driver: getRepository(c.env).driver }));
app.route("/auth", authRoute);
app.route("/categories", categoriesRoute);
app.route("/geo", geoRoute);
app.route("/projects", projectsRoute);
app.route("/settings", settingsRoute);
app.route("/socials", socialsRoute);
app.route("/tracks", tracksRoute);

export type AppType = typeof app;

export default app;
