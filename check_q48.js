const fs = require('fs');
const vm = require('vm');

const targetHtml = fs.readFileSync('target_source.html', 'utf8');
const matchAllQ = targetHtml.match(/const\s+ALL_QUESTIONS\s*=\s*(\[[\s\S]*?\]);/);
const matchQHash = targetHtml.match(/function\s+qHash\s*\([\s\S]*?return\s*\([\s\S]*?\)\.toString\(36\);\s*\}/);

const code = `
${matchAllQ[0]}
${matchQHash[0]}
var Q_SALT = "xdw#Nam@2026";
function qAnswerIndex(q) {
  for (var i = 0; i < q.opts.length; i++) {
    if (qHash(Q_SALT + '|' + q.q + '|' + q.opts[i]) === q.k) return i;
  }
  return -1;
}
`;

const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const targetQs = vm.runInContext('ALL_QUESTIONS', sandbox);
const q48 = targetQs.find(q => q.q.includes('40 triệu'));
console.log('q48:', q48);
console.log('q.k:', q48.k);
q48.opts.forEach((opt, i) => {
  const hash = sandbox.qHash('xdw#Nam@2026|' + q48.q + '|' + opt);
  console.log(`Opt ${i}: "${opt}" -> hash: ${hash} -> MATCH: ${hash === q48.k}`);
});
