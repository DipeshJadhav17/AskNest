export async function api(path, body, method = body ? "POST" : "GET") {
  const res = await fetch(`http://localhost:3000/api${path}`, {
    method,
    credentials: "include", // sends the login cookie
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.err || "Request failed");
  return data;
}
