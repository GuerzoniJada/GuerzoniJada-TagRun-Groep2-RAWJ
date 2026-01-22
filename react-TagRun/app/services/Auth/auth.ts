// auth.ts
export async function checkAdmin() {
  return fetch("/admin/check", {
    credentials: "include",
  });
}

export async function login(password: string) {
  return fetch("/admin/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
}

export async function logout() {
  return fetch("/admin/logout", {
    method: "POST",
    credentials: "include",
  });
}
