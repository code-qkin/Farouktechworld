const fs = require('fs');
const path = require('path');

const filePath = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin/StockPurchaseView.vue';
let content = fs.readFileSync(filePath, 'utf-8');

if (!content.includes('const route = useRoute()')) {
  content = content.replace(
    /const admin = useAdminStore\(\)/,
    "const admin = useAdminStore()\nconst route = useRoute()\n"
  );
  fs.writeFileSync(filePath, content);
  console.log('Fixed route variable in StockPurchaseView.vue');
} else {
  console.log('route is already defined in StockPurchaseView.vue');
}
