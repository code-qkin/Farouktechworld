const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    const isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

const baseDir = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src';

walkDir(baseDir, (filePath) => {
  if (filePath.endsWith('.vue')) {
    let content = fs.readFileSync(filePath, 'utf-8');
    let changed = false;

    // Match <header style="... height:56px; ..."> and ensure it wraps
    // We can just replace height:56px with min-height:56px;height:auto;flex-wrap:wrap;gap:10px
    if (content.includes('height:56px;')) {
      content = content.replace(/height:56px;/g, 'min-height:56px;height:auto;flex-wrap:wrap;gap:10px;');
      changed = true;
    }
    
    // Some might have padding:0 20px; which is bad for wrapped items (no vertical padding).
    // Let's replace padding:0 20px with padding:10px 20px on headers.
    // We'll target <header ...> tags specifically for padding adjustments if they have flex-wrap:wrap.
    const headerRegex = /<header\s+style="([^"]*min-height:56px[^"]*padding:\s*0\s+20px;?[^"]*)"/g;
    content = content.replace(headerRegex, (match, p1) => {
      const newStyle = p1.replace(/padding:\s*0\s+20px;?/, 'padding:10px 20px;');
      return `<header style="${newStyle}"`;
    });

    if (changed) {
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log('Fixed header in:', filePath);
    }
  }
});
