const fs = require('fs');
const path = require('path');
const viewsDir = path.join('c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin');
const files = ['CustomerManagementView.vue', 'DailyCashView.vue', 'PaymentRegisterView.vue', 'WarrantyView.vue', 'SpoiltPartsView.vue', 'StockPurchaseView.vue', 'ActivityLogView.vue', 'MessagingLogView.vue'];

for (const f of files) {
  const filePath = path.join(viewsDir, f);
  if (!fs.existsSync(filePath)) continue;
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Fix duplicate router declarations
  content = content.replace(/const\s+router\s*=\s*useRouter\(\)[\s\S]*?const\s+route\s*=\s*useRoute\(\)[\s\S]*?const\s+router\s*=\s*useRouter\(\)/g, "const route = useRoute()\nconst router = useRouter()");
  content = content.replace(/const\s+route\s*=\s*useRoute\(\)[\s\S]*?const\s+router\s*=\s*useRouter\(\)[\s\S]*?const\s+router\s*=\s*useRouter\(\)/g, "const route = useRoute()\nconst router = useRouter()");
  content = content.replace(/import\s+\{\s*useRoute,\s*useRouter\s*\}\s*from\s*'vue-router'\s*import\s+\{\s*useRouter\s*\}\s*from\s*'vue-router'/g, "import { useRoute, useRouter } from 'vue-router'");
  content = content.replace(/import\s+\{\s*useRouter\s*\}\s*from\s*'vue-router'\s*import\s+\{\s*useRoute,\s*useRouter\s*\}\s*from\s*'vue-router'/g, "import { useRoute, useRouter } from 'vue-router'");
  
  fs.writeFileSync(filePath, content);
  console.log('Fixed ' + f);
}
