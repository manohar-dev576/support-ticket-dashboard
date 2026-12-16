import {getFilteredTickets, ticketsToCsv} from './ticket-utils.mjs';
// Support Ticket Dashboard: the tickets array is the source of truth.
"use strict";
const $ = id => document.getElementById(id);
const form = $("ticketForm");
const fields = ["title", "category", "priority", "description"];
const statuses = ["Open", "In Progress", "Resolved"];
const storageKey = "tickets";
let editingId = null;
let pageSize = 5;
let currentPage = 1;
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
 return getFilteredTickets(tickets, {
  search: $("search").value,
  status: $("statusFilter").value,
  priority: $("priorityFilter").value,
  sort: $("sortOrder").value
 });
}
function renderTickets() {
 updateCounts();
 // Search, filter and sort the complete dataset before selecting a page.
 const matches = getVisibleTickets();
 const pageCount = Math.ceil(matches.length / pageSize);
 currentPage = Math.max(1, Math.min(currentPage, pageCount));
 const start = (currentPage - 1) * pageSize;
 const end = Math.min(start + pageSize, matches.length);
 $("ticketList").replaceChildren();
 $("pagination").hidden = pageCount === 0;
 $("previousPage").disabled = currentPage <= 1;
 $("nextPage").disabled = currentPage >= pageCount;
 $("pageInfo").textContent = pageCount ? "Page " + currentPage + " of " + pageCount : "";
 if (!matches.length) {
  $("resultCount").textContent = "No matching tickets";
  $("ticketList").append(element("p", tickets.length ? "No tickets match your search or filters." : "No tickets available. Create a new ticket.", "empty-message"));
  return;
 }
 $("resultCount").textContent = "Showing " + (start + 1) + "–" + end + " of " + matches.length + " matching tickets";
 for (const ticket of matches.slice(start, end)) $("ticketList").append(makeTicketCard(ticket));
}
function resetPageAndRender() {
 currentPage = 1;
 renderTickets();
}
$("previousPage").addEventListener("click", () => {
 currentPage--;
 renderTickets();
});
$("nextPage").addEventListener("click", () => {
 currentPage++;
 renderTickets();
});
$("pageSize").addEventListener("change", () => {
 pageSize = Number($("pageSize").value);
 resetPageAndRender();
});
$("exportCsv").addEventListener("click", () => {
 // Export the whole filtered, sorted dataset, not only the displayed page.
 const csv = ticketsToCsv(getVisibleTickets());
 const url = URL.createObjectURL(new Blob([csv], {type:"text/csv;charset=utf-8"}));
 const link = document.createElement("a");
 link.href = url;
 link.download = "tickets.csv";
 document.body.append(link);
 link.click();
 link.remove();
 setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$("search").addEventListener("input", resetPageAndRender);
for (const id of ["statusFilter", "priorityFilter", "sortOrder"]) {
 $(id).addEventListener("change", resetPageAndRender);
}
$("clearFilters").addEventListener("click", () => {
 $("search").value = "";
 $("statusFilter").value = "";
 $("priorityFilter").value = "";
 $("sortOrder").value = "newest";
 resetPageAndRender();
});
renderTickets();
