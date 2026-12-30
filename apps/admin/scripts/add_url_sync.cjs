const fs = require('fs');
const path = require('path');
const viewsDir = path.join('c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin');
const files = ['CustomerManagementView.vue', 'DailyCashView.vue', 'PaymentRegisterView.vue', 'WarrantyView.vue', 'SpoiltPartsView.vue', 'StockPurchaseView.vue', 'ActivityLogView.vue', 'MessagingLogView.vue'];

for (const f of files) {
  const filePath = path.join(viewsDir, f);
  if (!fs.existsSync(filePath)) continue;
  let content = fs.readFileSync(filePath, 'utf-8');
  if (content.includes('useRoute, useRouter')) {
    console.log('Skipping ' + f + ' (already has useRoute)');
    continue;
  }
  
  // 1. Add imports
  content = content.replace(/import\s+\{\s*ref(.*?)\}\s+from\s+'vue'/, "import { ref$1} from 'vue'\nimport { useRoute, useRouter } from 'vue-router'");
  
  // 2. Add route/router consts after store initialization
  content = content.replace(/(const\s+\w+\s*=\s*use\w+Store\(\)\n)/, "$1const route = useRoute()\nconst router = useRouter()\n");
  
  // 3. Replace ref(1) and ref('') with route queries
  content = content.replace(/const\s+page\s*=\s*ref\(\s*1\s*\)/, "const page = ref(Number(route.query.page) || 1)");
  content = content.replace(/const\s+search\s*=\s*ref\(\s*''\s*\)/g, "const search = ref(route.query.q || '')");
  
  // 4. Add watch
  const watchSnippet = `
watch([search, page], () => {
  router.replace({
    query: {
      ...route.query,
      q: search.value || undefined,
      page: page.value > 1 ? page.value : undefined
    }
  })
}, { deep: true })
`;
  content = content.replace(/(const\s+meta\s*=\s*ref\(\{[\s\S]*?\}\))/, "$1\n" + watchSnippet);
  
  fs.writeFileSync(filePath, content);
  console.log('Updated ' + f);
}
