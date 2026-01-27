// // RequireAdmin.tsx
// import { Navigate, Outlet } from "react-router";
// import { useAuth } from "./authcontext";

// export default function RequireAdmin() {
//   const { loading, loggedIn } = useAuth();

//   // Terwijl we nog checken
//   if (loading) {
//     return <p>Authenticatie controleren...</p>;
//   }

//   // Niet ingelogd → naar login
//   if (!loggedIn) {
//     return <Navigate to="/login" replace />;
//   }

//   // Ingelogd → toon admin routes
//   return <Outlet />;
// }
