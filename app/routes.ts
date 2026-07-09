import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/_index.tsx"),
  route("p/:id", "routes/p.$id.tsx"),
] satisfies RouteConfig;
