export function getFilteredTickets(tickets, {search = '', status = '', priority = '', sort = 'newest'} = {}) {
 const keyword = search.trim().toLowerCase();
 const visible = tickets.filter(ticket => {
  const matchesSearch = ticket.title.toLowerCase().includes(keyword) || ticket.description.toLowerCase().includes(keyword);
  return matchesSearch && (!status || ticket.status === status) && (!priority || ticket.priority === priority);
 });
 const direction = sort === 'newest' ? -1 : 1;
 return visible.sort((a,b) => direction * (new Date(a.createdAt) - new Date(b.createdAt)));
}
