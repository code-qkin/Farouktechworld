const fs = require('fs');
const path = require('path');

const viewsDir = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin';
const files = ['CustomerManagementView.vue', 'DailyCashView.vue', 'PaymentRegisterView.vue', 'WarrantyView.vue', 'SpoiltPartsView.vue', 'StockPurchaseView.vue', 'ActivityLogView.vue', 'MessagingLogView.vue'];

for (const f of files) {
    const filePath = path.join(viewsDir, f);
    if (!fs.existsSync(filePath)) continue;
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // First, remove the bad watch blocks we injected before
    content = content.replace(/watch\(\[(.*?),?\s*page\],\s*\(\)\s*=>\s*\{[\s\S]*?\},\s*\{\s*deep:\s*true\s*\}\)/g, '');
    content = content.replace(/watch\(\[page\],\s*\(\)\s*=>\s*\{[\s\S]*?\},\s*\{\s*deep:\s*true\s*\}\)/g, '');
    
    // Check if file uses currentPage
    const hasCurrentPage = content.includes('const currentPage = ref(') || content.includes('currentPage.value =');
    const hasMetaPage = content.includes('meta.value.current_page') || content.includes('meta.current_page');
    
    // Identify search variable
    const searchMatch = content.match(/const\s+(search\w*|\w*Search\w*)\s*=\s*ref\(/i);
    const searchVar = searchMatch ? searchMatch[1] : null;

    if (hasCurrentPage) {
        // Fix the ref initializer for currentPage
        content = content.replace(/const\s+currentPage\s*=\s*ref\([^)]*\)/, "const currentPage = ref(Number(route.query.page) || 1)");
        
        const watchArgs = searchVar ? `[${searchVar}, currentPage]` : `[currentPage]`;
        const qProp = searchVar ? `\n      q: ${searchVar}.value || undefined,` : '';
        const watchSnippet = `
watch(${watchArgs}, () => {
  router.replace({
    query: {
      ...route.query,${qProp}
      page: currentPage.value > 1 ? currentPage.value : undefined
    }
  })
}, { deep: true })
`;
        if (content.includes('async function loadData')) {
            content = content.replace('async function loadData', watchSnippet + '\nasync function loadData');
        } else if (content.includes('onMounted(')) {
            content = content.replace('onMounted(', watchSnippet + '\nonMounted(');
        } else {
            // just append at the end of script
            content = content.replace('</script>', watchSnippet + '\n</script>');
        }
    } else if (f === 'ActivityLogView.vue') {
        // ActivityLog uses meta.current_page, so let's introduce a computed or just watch the getter
        // Let's actually add a watch on () => meta.value.current_page
        // but first initialize meta from route query
        content = content.replace(/const\s+meta\s*=\s*ref\(\{\s*current_page:\s*1/, "const meta    = ref({ current_page: Number(route.query.page) || 1");
        
        const watchSnippet = `
watch(() => meta.value.current_page, (newPage) => {
  router.replace({
    query: {
      ...route.query,
      page: newPage > 1 ? newPage : undefined
    }
  })
}, { deep: true })
`;
        content = content.replace('async function load(', watchSnippet + '\nasync function load(');
    } else if (f === 'MessagingLogView.vue') {
        // Just search query watch, no page
        if (searchVar) {
             const watchSnippet = `
watch([${searchVar}], () => {
  router.replace({
    query: {
      ...route.query,
      q: ${searchVar}.value || undefined
    }
  })
}, { deep: true })
`;
             content = content.replace('onMounted(', watchSnippet + '\nonMounted(');
        }
    }
    
    fs.writeFileSync(filePath, content);
    console.log(`Fixed page issues in ${f}`);
}
