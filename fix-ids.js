const fs = require('fs');
const file = 'src/lib/data.ts';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(/id: (\d+),/g, 'id: "$1",');
fs.writeFileSync(file, content);
console.log('Fixed data.ts ids to strings');
