const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function getAllFiles(dirPath, arrayOfFiles = []) {
  if (!fs.existsSync(dirPath)) return arrayOfFiles;
  const files = fs.readdirSync(dirPath);

  files.forEach(function(file) {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== 'dist' && file !== 'build') {
        getAllFiles(fullPath, arrayOfFiles);
      }
    } else {
      if (file.endsWith('.js') || file.endsWith('.jsx')) {
        arrayOfFiles.push(fullPath);
      }
    }
  });

  return arrayOfFiles;
}

const files = [
  ...getAllFiles(path.resolve(__dirname, 'frontend/src')),
  ...getAllFiles(path.resolve(__dirname, 'backend3/src'))
];

let errors = 0;
files.forEach(file => {
  if (file.endsWith('.js')) {
    try {
      execSync(`node --check "${file}"`, { stdio: 'pipe' });
    } catch (e) {
      console.error(`Syntax error in ${file}: ${e.message}`);
      errors++;
    }
  }
});

if (errors === 0) {
  console.log(`Successfully checked ${files.length} JS/JSX files. No syntax errors found!`);
} else {
  console.log(`Found ${errors} syntax errors.`);
  process.exit(1);
}
