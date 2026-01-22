import { type RouteConfig, route } from "@react-router/dev/routes";

export default [
  route("login", "routes/login.tsx"),
  route("profile", "routes/profile.tsx"),
  route("scoreboard", "routes/scoreboard.tsx"),

  // Admin login (PUBLIC)
  route("admin/login", "routes/admin/login.tsx"),

  // 404 Not Found
  route("*", "routes/404.tsx"),

  // Admin protected layout
  route("admin", "routes/admin/_layout.tsx", [
    route("scoreboard", "routes/adminscoreboard.tsx"),
    route("view", "routes/adminview.tsx"),
    route("checkpoints", "routes/checkpoints.tsx"),
    route("custom", "routes/custom.tsx"),
    route("custom-edit", "routes/admin/custom-edit.tsx"),
    route("team-vs-team", "routes/admin/team-vs-team.tsx"),
    route("games", "routes/games.tsx"),
    route("management-brace", "routes/management-brace.tsx"),
    route("management-users", "routes/management-users.tsx"),
    route("management-users-edit", "routes/admin/management-users-edit.tsx"),
    route("tvt", "routes/tvt.tsx"),
  ]),
] satisfies RouteConfig;
