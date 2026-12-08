// Support Ticket Dashboard: the tickets array is the source of truth.
"use strict";
const $ = id => document.getElementById(id);
const form = $("ticketForm");
const fields = ["title", "category", "priority", "description"];
const statuses = ["Open", "In Progress", "Resolved"];
const storageKey = "tickets";
let editingId = null;
const samples = [
 {id:"T-001", title:"Login not working", category:"Technical", priority:"High", description:"Unable to login to the website.", status:"Open", createdAt:"2026-12-06T10:00:00Z"},
 {id:"T-002", title:"Payment issue", category:"Billing", priority:"Medium", description:"Payment was unsuccessful.", status:"In Progress", createdAt:"2026-12-07T10:00:00Z"},
 {id:"T-003", title:"Update profile", category:"General", priority:"Low", description:"Need to update profile information.", status:"Resolved", createdAt:"2026-12-08T10:00:00Z"}
];
function storageError() {
 $("storageMessage").textContent = "Browser storage is unavailable or invalid. Changes may not survive refresh.";
}
function loadTickets() {
 try {
  const saved = localStorage.getItem(storageKey);
  if (saved === null) {
   localStorage.setItem(storageKey, JSON.stringify(samples));
   return samples;
  }
  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed)) throw new Error("Invalid saved tickets");
  return parsed;
 } catch (error) {
  storageError();
  return [];
 }
}
let tickets = loadTickets();
function saveTickets() {
 try {
  localStorage.setItem(storageKey, JSON.stringify(tickets));
  $("storageMessage").textContent = "";
 } catch (error) { storageError(); }
}
function commitChange() {
 saveTickets();
 renderTickets();
}
function generateId() {
 let id;
 do {
  id = "T-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
 } while (tickets.some(ticket => ticket.id === id));
 return id;
}
function updateCounts() {
 $("totalCount").textContent = tickets.length;
 $("openCount").textContent = tickets.filter(t => t.status === "Open").length;
 $("progressCount").textContent = tickets.filter(t => t.status === "In Progress").length;
 $("resolvedCount").textContent = tickets.filter(t => t.status === "Resolved").length;
}
function clearError(id) {
 $(id + "Error").textContent = "";
 $(id).removeAttribute("aria-invalid");
}
function validateForm() {
 const messages = {title:"Please enter a valid title.", category:"Please select a category.", priority:"Please select a priority.", description:"Please enter a description."};
 let valid = true;
 for (const id of fields) {
  clearError(id);
  if (!$(id).value.trim()) {
   $(id + "Error").textContent = messages[id];
   $(id).setAttribute("aria-invalid", "true");
   valid = false;
  }
 }
 if (!valid) form.querySelector('[aria-invalid="true"]').focus();
 return valid;
}
for (const id of fields) {
 $(id).addEventListener("input", () => { if ($(id).value.trim()) clearError(id); });
}
function resetForm() {
 form.reset();
 fields.forEach(clearError);
 editingId = null;
 $("formHeading").textContent = $("submitButton").textContent = "Create Ticket";
 $("cancelEdit").hidden = true;
}
form.addEventListener("submit", event => {
 event.preventDefault();
 if (!validateForm()) return;
 const details = Object.fromEntries(fields.map(id => [id, $(id).value.trim()]));
 if (editingId !== null) {
  // Preserve the original ID, status and creation date.
  tickets = tickets.map(t => t.id === editingId ? {...t, ...details} : t);
 } else {
  tickets.push({id:generateId(), ...details, status:"Open", createdAt:new Date().toISOString()});
 }
 resetForm();
 commitChange();
});
function editTicket(id) {
 const ticket = tickets.find(t => t.id === id);
 if (!ticket) return;
 editingId = id;
 for (const field of fields) { $(field).value = ticket[field]; clearError(field); }
 $("formHeading").textContent = "Edit Ticket";
 $("submitButton").textContent = "Update Ticket";
 $("cancelEdit").hidden = false;
 $("title").focus();
}
$("cancelEdit").addEventListener("click", resetForm);
function changeStatus(id, status) {
 if (!statuses.includes(status)) return;
 const ticket = tickets.find(t => t.id === id);
 if (!ticket) return;
 ticket.status = status;
 commitChange();
}
function deleteTicket(id) {
 if (!confirm("Are you sure you want to delete this ticket?")) return;
 tickets = tickets.filter(t => t.id !== id);
 if (editingId === id) resetForm();
 commitChange();
}
// Use textContent rather than HTML injection for user-entered values.
function element(tag, text = "", className = "") {
 const node = document.createElement(tag);
 node.textContent = text;
 node.className = className;
 return node;
}
function makeTicketCard(ticket) {
 const card = element("article", "", "ticket");
 card.append(element("div", "ID: " + ticket.id, "ticket-id"), element("h3", ticket.title), element("p", "Category: " + ticket.category));
 const meta = element("div", "", "ticket-meta");
 meta.append(element("span", ticket.priority + " Priority", "badge priority-" + ticket.priority.toLowerCase()), element("span", ticket.status, "badge status-" + ticket.status.toLowerCase().replaceAll(" ", "-")));
 card.append(meta, element("p", ticket.description), element("p", "Created: " + new Date(ticket.createdAt).toLocaleString(), "ticket-date"));
 const select = element("select");
 select.id = "status-" + ticket.id;
 const label = element("label", "Change Status");
 label.htmlFor = select.id;
 for (const status of statuses) {
  const option = element("option", status);
  option.value = status;
  select.append(option);
 }
 select.value = ticket.status;
 select.addEventListener("change", () => changeStatus(ticket.id, select.value));
 const actions = element("div", "", "ticket-actions");
 const edit = element("button", "Edit");
 edit.type = "button";
 edit.addEventListener("click", () => editTicket(ticket.id));
 const remove = element("button", "Delete", "delete");
 remove.type = "button";
 remove.addEventListener("click", () => deleteTicket(ticket.id));
 actions.append(edit, remove);
 card.append(label, select, actions);
 return card;
}
function getVisibleTickets() {
 const keyword = $("search").value.trim().toLowerCase();
 const status = $("statusFilter").value;
 const priority = $("priorityFilter").value;
 const visible = tickets.filter(ticket => {
  const matchesSearch = ticket.title.toLowerCase().includes(keyword) ||
   ticket.description.toLowerCase().includes(keyword);
  const matchesStatus = !status || ticket.status === status;
  const matchesPriority = !priority || ticket.priority === priority;
  return matchesSearch && matchesStatus && matchesPriority;
 });
 const direction = $("sortOrder").value === "newest" ? -1 : 1;
 return visible.sort((a,b) => direction * (new Date(a.createdAt) - new Date(b.createdAt)));
}
function renderTickets() {
 updateCounts();
 const visible = getVisibleTickets();
 $("resultCount").textContent = "Showing " + visible.length + " of " + tickets.length + " tickets";
 $("ticketList").replaceChildren();
 if (!visible.length) {
  $("ticketList").append(element("p", tickets.length ? "No tickets match your search or filters." : "No tickets available. Create a new ticket.", "empty-message"));
  return;
 }
 for (const ticket of visible) $("ticketList").append(makeTicketCard(ticket));
}
$("search").addEventListener("input", renderTickets);
for (const id of ["statusFilter", "priorityFilter", "sortOrder"]) {
 $(id).addEventListener("change", renderTickets);
}
$("clearFilters").addEventListener("click", () => {
 $("search").value = "";
 $("statusFilter").value = "";
 $("priorityFilter").value = "";
 $("sortOrder").value = "newest";
 renderTickets();
});
renderTickets();
