const STATUSES = ["New", "Contacted", "In Discussion", "Converted", "Closed"];
const showMessage = (id, msg, error = false) => { const el = document.getElementById(id); if (el) { el.textContent = msg; el.className = error ? "form-message error" : "form-message"; } };
async function requireAdmin() { try { await window.apiRequest("/admin/me"); return true; } catch { if (!location.pathname.endsWith("login.html")) location.href = "login.html"; return false; } }
document.addEventListener("DOMContentLoaded", () => {
    const login = document.getElementById("admin-login-form");
    if (login) login.addEventListener("submit", async e => { e.preventDefault(); showMessage("login-message", ""); const button = login.querySelector("button"); button.disabled = true; try { const body = Object.fromEntries(new FormData(login)); await window.apiRequest("/admin/login", { method: "POST", body }); location.href = "dashboard.html"; } catch (err) { showMessage("login-message", err.message, true); } finally { button.disabled = false; } });
    document.getElementById("logout-btn")?.addEventListener("click", async () => { try { await window.apiRequest("/admin/logout", { method: "POST" }); } finally { location.href = "login.html"; } });
    if (document.getElementById("enquiry-rows")) loadDashboard();
    if (document.getElementById("enquiry-detail")) loadEnquiryDetail();
    document.getElementById("refresh-btn")?.addEventListener("click", loadDashboard);
    document.getElementById("status-filter")?.addEventListener("change", loadDashboard);
});
async function loadDashboard() {
    if (!await requireAdmin()) return; const tbody = document.getElementById("enquiry-rows"); showMessage("dashboard-message", "");
    try {
        const result = await window.apiRequest("/admin/enquiries"); const enquiries = result.enquiries || [];
        document.getElementById("total-count").textContent = enquiries.length;
        document.getElementById("new-count").textContent = enquiries.filter(x => x.status === "New").length;
        document.getElementById("discussion-count").textContent = enquiries.filter(x => x.status === "In Discussion").length;
        document.getElementById("converted-count").textContent = enquiries.filter(x => x.status === "Converted").length;
        const filter = document.getElementById("status-filter").value; const rows = enquiries.filter(x => !filter || x.status === filter);
        tbody.innerHTML = rows.length ? rows.map(x => `<tr><td>${escapeHtml(x.name)}</td><td>${escapeHtml(x.phone)}</td><td>${escapeHtml(x.service)}</td><td>${formatDate(x.created_at)}</td><td><span class="status-pill">${escapeHtml(x.status)}</span></td><td><a class="row-action" href="enquiry-details.html?id=${encodeURIComponent(x.id)}">View →</a></td></tr>`).join("") : '<tr><td class="empty-row" colspan="6">No enquiries found.</td></tr>';
    } catch (err) { showMessage("dashboard-message", err.message, true); tbody.innerHTML = '<tr><td class="empty-row" colspan="6">Could not load enquiries. Check backend connection.</td></tr>'; }
}
async function loadEnquiryDetail() {
    if (!await requireAdmin()) return; const id = new URLSearchParams(location.search).get("id"); const box = document.getElementById("enquiry-detail");
    if (!id) { box.textContent = "No enquiry ID was provided."; return; }
    try {
        const result = await window.apiRequest(`/admin/enquiries/${encodeURIComponent(id)}`); const x = result.enquiry;
        box.innerHTML = `<div class="detail-grid">${detail("Name", x.name)}${detail("Phone", x.phone)}${detail("Service", x.service)}${detail("Location", x.location)}${detail("Preferred start date", x.preferred_start_date || "Not provided")}${detail("Received", formatDate(x.created_at))}${detail("Message / requirements", x.message, "detail-wide")}</div><div class="detail-controls"><label>Status<select id="detail-status">${STATUSES.map(s => `<option ${x.status === s ? 'selected' : ''}>${s}</option>`).join("")}</select></label><button id="save-status" class="btn btn-primary btn-small">Update Status</button><a class="btn btn-outline btn-small" href="tel:${encodeURIComponent(x.phone)}">Call customer</a></div>`;
        document.getElementById("save-status").addEventListener("click", async () => { try { await window.apiRequest(`/admin/enquiries/${encodeURIComponent(id)}`, { method: "PATCH", body: { status: document.getElementById("detail-status").value } }); showMessage("detail-message", "Enquiry status updated."); } catch (err) { showMessage("detail-message", err.message, true); } });
    } catch (err) { box.textContent = err.message; showMessage("detail-message", err.message, true); }
}
function detail(label, value, cls = "") { return `<div class="detail-item ${cls}"><span>${label}</span><p>${escapeHtml(value ?? "")}</p></div>`; }
function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function formatDate(value) { if (!value) return "—"; const d = new Date(value); return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString(); }
