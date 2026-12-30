const fs = require('fs');
const path = require('path');

const invPath = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin/StoreInventoryView.vue';
let invContent = fs.readFileSync(invPath, 'utf-8');

// Replace the inline style with a class
if (invContent.includes('style="display:grid;grid-template-columns:repeat(3, 1fr);gap:14px"')) {
  invContent = invContent.replace(
    'style="display:grid;grid-template-columns:repeat(3, 1fr);gap:14px"',
    'class="stat-cards-grid"'
  );
  
  const styleToAdd = `
.stat-cards-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
@media (max-width: 1024px) {
  .stat-cards-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 600px) {
  .stat-cards-grid {
    grid-template-columns: 1fr;
  }
}
`;
  if (invContent.includes('</style>')) {
    invContent = invContent.replace('</style>', styleToAdd + '\n</style>');
  } else {
    invContent += '\n<style scoped>\n' + styleToAdd + '\n</style>\n';
  }
  
  fs.writeFileSync(invPath, invContent);
  console.log('Updated stat cards grid for mobile');
} else {
  console.log('Stat cards grid style not found');
}
