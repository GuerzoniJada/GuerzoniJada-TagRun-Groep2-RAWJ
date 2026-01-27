import { type RouteConfig, route } from "@react-router/dev/routes";

export default [
  route("login", "routes/login.tsx"),
  route("profile", "routes/profile.tsx"),
  route("scoreboard", "routes/scoreboard.tsx"),
  
  // Admin routes
  route("admin/scoreboard", "routes/adminscoreboard.tsx"),
  route("admin/view", "routes/adminview.tsx"),
  route("admin/checkpoints", "routes/checkpoints.tsx"),
  route("admin/login", "routes/admin/login.tsx"),
  route("admin/custom", "routes/custom.tsx"),
  route("admin/custom-edit", "routes/admin/custom-edit.tsx"),
  route("admin/team-vs-team", "routes/admin/team-vs-team.tsx"),
  route("admin/games", "routes/games.tsx"),
  route("admin/management-brace", "routes/management-brace.tsx"),
  route("admin/management-users", "routes/management-users.tsx"),
  route("admin/management-users-edit", "routes/admin/management-users-edit.tsx"),
  route("admin/tvt", "routes/tvt.tsx"),
  route("admin/401", "routes/admin/401.tsx"),
  
  // Error pages
  route("404", "routes/404.tsx"),
] satisfies RouteConfig;