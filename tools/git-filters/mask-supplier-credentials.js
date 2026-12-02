#!/usr/bin/env node
// Git "clean" filter: masks supplier credential identifiers in the copy that is committed, so the repository never
// stores raw PCCs / branch codes / SOAP usernames. The working-tree files are left untouched (byte-identical archive).
// Wired up in .gitattributes (filter=maskcreds) and in .git/config:
//   git config filter.maskcreds.clean "node tools/git-filters/mask-supplier-credentials.js"
//   git config filter.maskcreds.smudge cat
//   git config filter.maskcreds.required true
// Masked: TargetBranch / PseudoCityCode / AuthorizedBy attributes, <Username>/<Organization>/<PseudoCityCode>/<Password>
// elements and "pcc" / "pseudoCityCode" / "officeId" / "targetBranch" JSON values, in plain, JSON-escaped (\" <),
// CSV-doubled ("") and HTML-escaped (&quot; &lt;) forms. Values that are already masked or placeholders are left as they are.
const MASK = '***masked***';
const Q = String.raw`(?:\\+|&quot;|\\u0022|"|')*`;          // any mix of backslashes and quote encodings
const LT = String.raw`(?:<|\\u003c|&lt;)`, GT = String.raw`(?:>|\\u003e|&gt;)`;
const RULES = [
  // XML attributes: TargetBranch="P7xxxxx", PseudoCityCode=\"XXXX\", AuthorizedBy=""user""
  [new RegExp(String.raw`(\b(?:TargetBranch|PseudoCityCode|AuthorizedBy)\s*=\s*${Q})([A-Za-z0-9]{2,24})`, 'g'), `$1${MASK}`],
  // XML elements: <wsse:Username>123456</wsse:Username>, <Organization>XXXX</Organization>, &lt;Password&gt;..&lt;/Password&gt;
  [new RegExp(String.raw`(${LT}(?:\w+:)?(?:Username|UserName|Organization|PseudoCityCode|Password)(?:\s[^<>]{0,200}?)?${GT})(?!\*\*\*)([^<\\&\s][^<\\&]{0,63})(?=${LT}\\?\/)`, 'g'), `$1${MASK}`],
  // JSON keys: "pcc": "XXXX", \"pseudoCityCode\":\"XXXX\"
  [new RegExp(String.raw`(${Q}(?:pcc|PCC|pseudoCityCode|PseudoCityCode|officeId|OfficeId|targetBranch|TargetBranch)${Q}\s*:\s*${Q})([A-Za-z0-9]{2,24})`, 'g'), `$1${MASK}`],
];
const chunks = [];
process.stdin.on('data', c => chunks.push(c));
process.stdin.on('end', () => {
  const buf = Buffer.concat(chunks);
  // binary safety: pass anything that is not valid UTF-8 text through unchanged
  const text = buf.toString('utf8');
  if (text.includes('�') && !buf.includes(Buffer.from('�'))) { process.stdout.write(buf); return; }
  let out = text; for (const [re, rep] of RULES) out = out.replace(re, rep);
  process.stdout.write(out);
});
