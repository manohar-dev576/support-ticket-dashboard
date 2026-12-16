export function getFilteredTickets(tickets, {search = '', status = '', priority = '', sort = 'newest'} = {}) {
 const keyword = search.trim().toLowerCase();
 const visible = tickets.filter(ticket => {
  const matchesSearch = ticket.title.toLowerCase().includes(keyword) || ticket.description.toLowerCase().includes(keyword);
  return matchesSearch && (!status || ticket.status === status) && (!priority || ticket.priority === priority);
 });
 const direction = sort === 'newest' ? -1 : 1;
 return visible.sort((a,b) => direction * (new Date(a.createdAt) - new Date(b.createdAt)));
}

// Serialize the complete filtered and sorted list. Escape CSV quotes, commas
// and line breaks; neutralize values that spreadsheets could treat as formulae.
export function ticketsToCsv(tickets) {
 const fields = ['id', 'title', 'category', 'priority', 'description', 'status', 'createdAt'];
 const escapeCell = value => {
  let text = String(value ?? '');
  if (/^[\t\r\n]|^\s*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
 };
 return [fields.join(','), ...tickets.map(ticket => fields.map(field => escapeCell(ticket[field])).join(','))].join('\r\n') + '\r\n';
}
