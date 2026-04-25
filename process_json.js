const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'data', 'extracted-papers');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

let processedCount = 0;

for (const file of files) {
  const filePath = path.join(dir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  if (data.content) {
    let content = data.content;
    
    // Split by '---'
    const parts = content.split('---');
    if (parts.length > 1) {
      // The first part contains the metadata, let's remove it and keep the rest.
      // But just to be safe, only do this if the first part actually has the '**Course:**' etc.
      if (parts[0].includes('**Course:**') || parts[0].includes('**Exam Type:**')) {
        parts.shift(); // Remove the first part
        content = parts.join('---').trim();
      }
    } else {
      // Fallback regex approach if no '---' is found
      content = content.replace(/^#\s+[^\n]+\n+/, '');
      const propsToRemove = ['Course', 'Semester', 'Year', 'Course Code', 'Exam Type', 'Time', 'Max Marks'];
      for (const prop of propsToRemove) {
        const regex = new RegExp(`\\*\\*${prop}:\\*\\*.*\\n?`, 'gi');
        content = content.replace(regex, '');
      }
      content = content.trim();
    }
    
    data.content = content;
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    processedCount++;
  }
}

console.log(`Successfully processed ${processedCount} JSON files.`);
