// Offline self-test for mask(): no network. Exits 1 if any secret survives masking.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mask, maskText, buildPax } from './lib.mjs';

const key = fs.readFileSync(path.join(os.homedir(), '.ndc', 'ne9.key'), 'utf8').trim();
const pax = buildPax({ ADT: 1, CHD: 1 });
const sample = {
  reqHeaders: { 'x-api-key': key },
  req: { pnr: 'ABC123', bookingToken: 'tok_1234567890abcdefXYZ', ...pax },
  res: {
    tickets: { '7771234567890': { ticketNumber: '7771234567890', ticketStatus: 'Issued' } },
    voidTickets: [{ ticketNumber: '777-1234567891' }],
    passengers: [{ name: { first: 'Ahmed', last: 'Automation' } }],
    OriginalSupplierRequest: `<Agent pcc="ZZ99" AgentID="AG98765" u="bob" p="x"/> token tok_1234567890abcdefXYZ ticket 7771234567890 for Ahmed Automation key ${key}`,
  },
};
const out = JSON.stringify(mask(sample));
const leaks = [key, 'tok_1234567890abcdefXYZ', '7771234567890', '777-1234567891', 'Ahmed', 'Automation', 'ZZ99', 'AG98765', pax.passengersList.Pax1.travelDocument.documentNumber]
  .filter(s => out.includes(s));
const textLeaks = [key, 'Ahmed'].filter(s => maskText(`note ${key} Ahmed`).includes(s));
console.log(out.slice(0, 900));
console.log(leaks.length || textLeaks.length ? `LEAKS: ${[...leaks, ...textLeaks].map(s => s.slice(0, 4) + '...').join(', ')}` : 'MASK OK: no secret survived');
process.exit(leaks.length || textLeaks.length ? 1 : 0);
