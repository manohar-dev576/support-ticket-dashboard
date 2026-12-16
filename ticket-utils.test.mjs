import test from 'node:test';
import assert from 'node:assert/strict';
import {getFilteredTickets, ticketsToCsv} from './ticket-utils.mjs';
const tickets = [
 {id:1,title:'Login problem',description:'Account access',status:'Open',priority:'High',createdAt:'2026-12-08'},
 {id:2,title:'Payment',description:'LOGIN required',status:'Resolved',priority:'High',createdAt:'2026-12-10'},
 {id:3,title:'Website',description:'Login button',status:'Open',priority:'Low',createdAt:'2026-12-09'},
 {id:4,title:'Printer',description:'Paper jam',status:'Open',priority:'High',createdAt:'2026-12-07'}
];
const ids = list => list.map(t => t.id);
test('Case-insensitive title and description search', () => assert.deepEqual(ids(getFilteredTickets(tickets,{search:' LoGiN '})).sort(),[1,2,3]));
test('Combined search, status and priority', () => assert.deepEqual(ids(getFilteredTickets(tickets,{search:'login',status:'Open',priority:'High'})),[1]));
test('No matches', () => assert.deepEqual(getFilteredTickets(tickets,{search:'missing'}),[]));
test('Newest and oldest sorting', () => {assert.deepEqual(ids(getFilteredTickets(tickets,{sort:'newest'})),[2,3,1,4]);assert.deepEqual(ids(getFilteredTickets(tickets,{sort:'oldest'})),[4,1,3,2]);});
test('Original order preserved', () => {const original=ids(tickets);for(const sort of ['newest','oldest']) {getFilteredTickets(tickets,{sort});assert.deepEqual(ids(tickets),original);}});
test('CSV preserves selected order and escapes commas, quotes, and newlines', () => {
 const rows = [{id:'2',title:'A, "quoted" title',description:'Line 1\nLine 2'}, {id:'1',title:'Other'}];
 const csv = ticketsToCsv(rows);
 assert.equal(csv, 'id,title,category,priority,description,status,createdAt\r\n"2","A, ""quoted"" title","","","Line 1\nLine 2","",""\r\n"1","Other","","","","",""\r\n');
});
test('CSV with no results contains only the header and neutralizes formula-like text', () => {
 assert.equal(ticketsToCsv([]), 'id,title,category,priority,description,status,createdAt\r\n');
 assert.match(ticketsToCsv([{title:'=1+1'}]), /"'=1\+1"/);
});
