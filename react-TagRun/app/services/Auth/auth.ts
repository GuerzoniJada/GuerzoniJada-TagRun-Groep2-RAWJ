// // auth.ts (original implementation kept for reference)
// const API_BASE = "http://172.30.248.104:8000";
// export async function checkAdmin(): Promise<boolean> {
//   try {
//     const res = await fetch(`${API_BASE}/admin/check`, { credentials: "include" });
//     if (!res.ok) { return false; }
//     const data = await res.json();
//     return data.logged_in === true;
//   } catch (error) {
//     console.error("Error checking admin status:", error);
//     return false;
//   }
// }
// export async function login(password: string): Promise<Response> {
//   return fetch(`${API_BASE}/admin/login`, {
//     method: "POST",
//     credentials: "include",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ password }),
//   });
// }
// export async function logout(): Promise<Response> {
//   return fetch(`${API_BASE}/admin/logout`, { method: "POST", credentials: "include" });
// }

// Bypassed implementations to always allow admin access
// export async function checkAdmin(): Promise<boolean> {
// 	return true;
// }

// export async function login(_password: string): Promise<Response> {
// 	return new Response(null, { status: 200 });
// }

// export async function logout(): Promise<Response> {
// 	return new Response(null, { status: 200 });
// }
