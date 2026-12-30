import os
import re

views_dir = r"c:\Users\HP\OneDrive\Desktop\farouktechworld-v2\farouktechworld\frontend\src\views\admin"
files = ['CustomerManagementView.vue', 'DailyCashView.vue', 'PaymentRegisterView.vue', 'WarrantyView.vue', 'SpoiltPartsView.vue', 'StockPurchaseView.vue', 'ActivityLogView.vue', 'MessagingLogView.vue']

for f in files:
    path = os.path.join(views_dir, f)
    if not os.path.exists(path):
        continue
    with open(path, 'r', encoding='utf-8') as file:
        content = file.read()
    
    # 1. First, check what the search variable is
    # It could be const searchQuery = ref(...), const searchQ = ref(...), const storeSearch = ref(...)
    # Let's search for const (search\w*) = ref(
    search_match = re.search(r'const\s+(search\w*|\w*Search\w*)\s*=\s*ref\(', content, re.IGNORECASE)
    search_var = search_match.group(1) if search_match else None
    
    # 2. Fix the watch block
    # Remove the existing watch block first
    content = re.sub(r'watch\(\[search, page\], \(\) => \{[\s\S]*?\}, \{ deep: true \}\)', '', content)
    
    # Now let's inject a new correct watch block
    watch_snippet = ""
    if search_var:
        # replace the search variable definition with route reading
        # only if not already there
        if not 'route.query' in re.search(r'const\s+' + search_var + r'\s*=\s*ref\([^\)]*\)', content).group(0):
            content = re.sub(r'const\s+' + search_var + r'\s*=\s*ref\([^\)]*\)', f"const {search_var} = ref(route.query.q || '')", content)
        
        watch_snippet = f"""
watch([{search_var}, page], () => {{
  router.replace({{
    query: {{
      ...route.query,
      q: {search_var}.value || undefined,
      page: page.value > 1 ? page.value : undefined
    }}
  }})
}}, {{ deep: true }})
"""
    else:
        watch_snippet = f"""
watch([page], () => {{
  router.replace({{
    query: {{
      ...route.query,
      page: page.value > 1 ? page.value : undefined
    }}
  }})
}}, {{ deep: true }})
"""
    
    # inject the watch snippet right before onMounted or loadData
    if "async function loadData" in content:
        content = content.replace("async function loadData", watch_snippet + "\nasync function loadData")
    elif "onMounted(" in content:
        content = content.replace("onMounted(", watch_snippet + "\nonMounted(")
    
    with open(path, 'w', encoding='utf-8') as file:
        file.write(content)
    
    print(f"Fixed {f} with search_var={search_var}")
