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

    // Check if the file contains min-height:56px and padding:0 20px
    if (content.includes('min-height:56px') && content.match(/padding:\s*0\s+20px;?/)) {
      // Find all divs or headers that match this combination
      const regex = /<[^>]+style="([^"]*min-height:56px[^"]*padding:\s*0\s+20px;?[^"]*)"/g;
      
      content = content.replace(regex, (match, styleString) => {
        const newStyle = styleString.replace(/padding:\s*0\s+20px;?/, 'padding:10px 20px;');
        return match.replace(styleString, newStyle);
      });

      if (content !== fs.readFileSync(filePath, 'utf-8')) {
        changed = true;
      }
    }

    if (changed) {
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log('Fixed padding in:', filePath);
    }
  }
});
