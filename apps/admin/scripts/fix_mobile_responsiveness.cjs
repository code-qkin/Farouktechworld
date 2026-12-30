const fs = require('fs');
const path = require('path');

// 1. Update SideDrawer.vue
const drawerPath = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/components/SideDrawer.vue';
let drawerContent = fs.readFileSync(drawerPath, 'utf-8');

if (!drawerContent.includes('@media (max-width: 600px)')) {
  drawerContent = drawerContent.replace(
    '</style>',
    `
@media (max-width: 600px) {
  .drawer-panel {
    max-width: 95vw !important;
  }
  .drawer-content {
    padding: 16px;
  }
  .drawer-header {
    padding: 16px;
  }
}
</style>`
  );
  fs.writeFileSync(drawerPath, drawerContent);
  console.log('Updated SideDrawer.vue for mobile');
}

// 2. Update StoreInventoryView.vue
const invPath = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin/StoreInventoryView.vue';
let invContent = fs.readFileSync(invPath, 'utf-8');

// The action bar inline styles:
// style="position:fixed;bottom:24px;left:280px;right:24px;background:#7C3AED;color:#fff;border-radius:14px;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;z-index:30;box-shadow:0 8px 24px rgba(124,58,237,0.3);flex-wrap:wrap;gap:10px"

if (!invContent.includes('class="action-bar-responsive"')) {
  invContent = invContent.replace(
    /style="position:fixed;bottom:24px;left:280px;right:24px;background:#7C3AED;color:#fff;border-radius:14px;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;z-index:30;box-shadow:0 8px 24px rgba\(124,58,237,0\.3\);flex-wrap:wrap;gap:10px"/,
    'class="action-bar-responsive" style="position:fixed;bottom:24px;background:#7C3AED;color:#fff;border-radius:14px;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;z-index:30;box-shadow:0 8px 24px rgba(124,58,237,0.3);flex-wrap:wrap;gap:10px"'
  );
  
  // Add style for action-bar-responsive to the bottom
  const styleToAdd = `
.action-bar-responsive {
  left: 280px;
  right: 24px;
}
@media (max-width: 1024px) {
  .action-bar-responsive {
    left: 24px;
    right: 24px;
  }
}
@media (max-width: 600px) {
  .action-bar-responsive {
    left: 12px;
    right: 12px;
    bottom: 12px;
    padding: 10px 12px !important;
  }
}
`;
  if (invContent.includes('</style>')) {
    invContent = invContent.replace('</style>', styleToAdd + '\n</style>');
  } else {
    invContent += '\n<style scoped>\n' + styleToAdd + '\n</style>\n';
  }
  
  fs.writeFileSync(invPath, invContent);
  console.log('Updated StoreInventoryView.vue for mobile');
}
