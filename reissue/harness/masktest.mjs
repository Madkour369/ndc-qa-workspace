// Offline self-test for mask(): no network, no real key needed.
// Run: NDC_API_KEY=<any dummy> node masktest.mjs   (the dummy key is used as the "secret" that must not survive)
// Since 2026-12-06 mask() redacts CREDENTIALS ONLY; staging payload data must stay raw.
// Exits 1 if a credential survives OR if a payload field was masked.
import { mask, maskText, buildPax } from './lib.mjs';

const key = (process.env.NDC_API_KEY || '').trim();
if (key.length < 8) { console.error('set NDC_API_KEY to a dummy value of 8+ chars'); process.exit(2); }
const pax = buildPax({ ADT: 1, CHD: 1 });
const doc = pax.passengersList.Pax1.travelDocument.documentNumber;
const sample = {
  reqHeaders: { 'x-api-key': key, Authorization: 'Bearer abcDEF1234567890ghijKLMN', CorrelationId: 'c-1' },
  req: { pnr: 'ABC123', gdsPNR: 'RX1223ABC123X', offerId: 'RX1223-OFFER-42', bookingToken: 'tok_1234567890abcdefXYZ', personalAccessToken: 'pat_zzzzzzzzzzzz', password: 'hunter2!', ...pax },
  res: {
    tickets: { '7771234567890': { ticketNumber: '7771234567890', ticketStatus: 'Issued' } },
    emdTickets: [{ emdNumber: '7779876543210' }],
    voidTickets: [{ ticketNumber: '777-1234567891' }],
    passengers: [{ name: { first: 'Ahmed', last: 'Automation' }, contact: { email: 'automation@example.com', phoneNumber: '1001234567', address: { line1: 'Line 1' } } }],
    OriginalSupplierRequest: `<Agent pcc="ZZ99" AgentID="AG98765" u="bob" p="x"/><Password>s3cr3t</Password><GivenName>Ahmed</GivenName><TicketNumber>7771234567890</TicketNumber> token tok_1234567890abcdefXYZ key ${key} Authorization: Bearer abcDEF1234567890ghijKLMN`,
  },
};
const out = JSON.stringify(mask(sample));
const text = maskText(`note ${key} Ahmed 7771234567890 Bearer abcDEF1234567890ghijKLMN`);
// must be GONE (credentials)
const leaks = [key, 'abcDEF1234567890ghijKLMN', 'tok_1234567890abcdefXYZ', 'pat_zzzzzzzzzzzz', 'hunter2!', 's3cr3t', 'ZZ99', 'AG98765'].filter(s => out.includes(s));
const textLeaks = [key, 'abcDEF1234567890ghijKLMN'].filter(s => text.includes(s));
// must STAY raw (staging payload data)
const keep = ['ABC123', 'RX1223ABC123X', 'RX1223-OFFER-42', '7771234567890', '7779876543210', '777-1234567891', 'Ahmed', 'Automation', 'automation@example.com', '1001234567', 'Line 1', doc, '<GivenName>Ahmed</GivenName>', '<TicketNumber>7771234567890</TicketNumber>'];
const lost = keep.filter(s => !out.includes(s));
const textLost = ['Ahmed', '7771234567890'].filter(s => !text.includes(s));
console.log(out.slice(0, 1200));
const short = (s) => s.slice(0, 4) + '...';
if (leaks.length || textLeaks.length) console.log('CREDENTIAL LEAKS:', [...leaks, ...textLeaks].map(short).join(', '));
if (lost.length || textLost.length) console.log('RAW FIELDS LOST (masked but must stay raw):', [...lost, ...textLost].join(', '));
const ok = !leaks.length && !textLeaks.length && !lost.length && !textLost.length;
console.log(ok ? `MASK OK: ${8} credential values redacted, ${keep.length} payload values kept raw` : 'MASK TEST FAILED');
process.exit(ok ? 0 : 1);
