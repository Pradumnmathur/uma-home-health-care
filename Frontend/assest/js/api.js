/* Update API_BASE when the Express backend is deployed to its final URL. */
window.API_BASE = "http://127.0.0.1:5000/api";
window.apiRequest = async function (path, options = {}) {
  const config = {
    method: options.method || "GET", credentials: "include",
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) },
    ...(options.body ? { body: JSON.stringify(options.body) } : {})
  };
  const response = await fetch(`${window.API_BASE}${path}`, config);
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await response.json() : null;
  if (!response.ok) throw new Error(data?.message || `Request failed (${response.status})`);
  return data;
};