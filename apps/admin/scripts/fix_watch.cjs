const fs = require('fs');
const path = require('path');

const viewsDir = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin';
const files = ['CustomerManagementView.vue', 'DailyCashView.vue', 'PaymentRegisterView.vue', 'WarrantyView.vue', 'SpoiltPartsView.vue', 'StockPurchaseView.vue', 'ActivityLogView.vue', 'MessagingLogView.vue'];

for (const f of files) {
    const filePath = path.join(viewsDir, f);
    if (!fs.existsSync(filePath)) continue;
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // 1. Identify search variable
    const searchMatch = content.match(/const\s+(search\w*|\w*Search\w*)\s*=\s*ref\(/i);
    const searchVar = searchMatch ? searchMatch[1] : null;
    
    // 2. Remove old watch
    content = content.replace(/watch\(\[search, page\], \(\) => \{[\s\S]*?\}, \{ deep: true \}\)/, '');
    
    // 3. Inject new watch
    let watchSnippet = "";
    if (searchVar) {
        // Fix the ref initializer
        const refRegex = new RegExp(`const\\s+${searchVar}\\s*=\\s*ref\\([^)]*\\)`);
        const refMatch = content.match(refRegex);
        if (refMatch && !refMatch[0].includes('route.query')) {
            content = content.replace(refRegex, `const ${searchVar} = ref(route.query.q || '')`);
        }
        
        watchSnippet = `
watch([${searchVar}, page], () => {
  router.replace({
    query: {
      ...route.query,
      q: ${searchVar}.value || undefined,
      page: page.value > 1 ? page.value : undefined
    }
  })
}, { deep: true })
`;
    } else {
        watchSnippet = `
watch([page], () => {
  router.replace({
    query: {
      ...route.query,
      page: page.value > 1 ? page.value : undefined
    }
  })
}, { deep: true })
`;
    }
    
    if (content.includes('async function loadData')) {
        content = content.replace('async function loadData', watchSnippet + '\nasync function loadData');
    } else if (content.includes('onMounted(')) {
        content = content.replace('onMounted(', watchSnippet + '\nonMounted(');
    }
    
    fs.writeFileSync(filePath, content);
    console.log(`Fixed ${f} with searchVar=${searchVar}`);
}
