<template>
  <div style="min-height:100vh;background:#F4EFE8;font-family:'DM Sans',system-ui,sans-serif;padding-bottom:100px">

    <!-- ── MANAGE CATEGORIES DRAWER (LIKE SERVICE PRICES) ─────────────────────── -->
    <SideDrawer v-model="categoryDrawerOpen" title="Manage Categories" subtitle="Create categories and add subcategories to organize inventory" width="620px">
      <!-- Top Actions in Drawer -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;gap:8px;flex-wrap:wrap">
        <div style="position:relative;flex:1;min-width:180px">
          <Search :size="13" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#766770;pointer-events:none" />
          <input v-model="drawerCatSearch" placeholder="Filter categories or subcategories…"
            style="width:100%;border:1px solid #E3DAD0;border-radius:8px;padding:7px 10px 7px 30px;font-size:12.5px;outline:none;box-sizing:border-box" />
        </div>
        <button @click="openMergeCategory()"
          style="background:#fff;color:#4A3D44;border:1px solid #E3DAD0;border-radius:8px;padding:7px 11px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:5px;white-space:nowrap">
          <ArrowRightLeft :size="13" /> Merge
        </button>
        <button @click="openNewCategory()"
          style="background:#7A1E4E;color:#fff;border:none;border-radius:8px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:5px;white-space:nowrap">
          <Plus :size="14" /> New Category
        </button>
      </div>

      <div v-if="admin.categoriesLoading" style="padding:40px 20px;text-align:center;color:#766770;font-size:13px">
        Loading categories…
      </div>

      <div v-else style="display:flex;flex-direction:column;gap:12px">
        <div v-for="cat in drawerFilteredCategories" :key="cat.category_name"
          style="background:#fff;border:1px solid #E3DAD0;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.03)">

          <!-- Category Card Header -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:#FAF7F2;border-bottom:1px solid #E3DAD0;gap:8px">
            <div style="display:flex;align-items:center;gap:8px;cursor:pointer;flex:1;min-width:0" @click="toggleCatDrawer(cat.category_name)">
              <component :is="isCatDrawerOpen(cat.category_name) ? ChevronDown : ChevronRight" :size="16" style="color:#766770;flex-shrink:0" />
              <div style="min-width:0">
                <div style="font-size:14px;font-weight:800;color:#1D1419;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ cat.category_name }}</div>
                <div style="font-size:11.5px;color:#766770;margin-top:1px">
                  {{ (cat.subcategories || []).length }} subcategor{{ (cat.subcategories || []).length === 1 ? 'y' : 'ies' }} · <strong>{{ cat.total_skus }}</strong> SKUs · {{ Number(cat.total_units ?? cat.total_stock ?? 0).toLocaleString() }} units
                </div>
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:5px;flex-shrink:0">
              <button @click="openAddSubcategory(cat.category_name)"
                style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:7px;padding:5px 9px;font-size:11px;font-weight:700;color:#16A34A;cursor:pointer;display:flex;align-items:center;gap:3px;white-space:nowrap"
                title="Add subcategory to this category">
                <Plus :size="12" /> Add Subcategory
              </button>
              <button @click="viewCategoryProducts(cat.category_name); categoryDrawerOpen = false"
                style="background:#fff;border:1px solid #E3DAD0;border-radius:7px;padding:5px 7px;font-size:11px;font-weight:600;color:#4A3D44;cursor:pointer"
                title="View products in this category">
                <Eye :size="12" />
              </button>
              <button @click="openRenameCategory(cat.category_name)"
                style="background:#fff;border:1px solid #E3DAD0;border-radius:7px;padding:5px 7px;font-size:11px;font-weight:600;color:#4A3D44;cursor:pointer"
                title="Rename category">
                <Pencil :size="11" />
              </button>
              <button @click="openDeleteCategory(cat.category_name, cat.total_skus)"
                style="background:#FEF2F2;border:1px solid #FECACA;border-radius:7px;padding:5px 7px;font-size:11px;font-weight:600;color:#DC2626;cursor:pointer"
                title="Delete category">
                <Trash2 :size="11" />
              </button>
            </div>
          </div>

          <!-- Expanded Subcategories Table -->
          <div v-if="isCatDrawerOpen(cat.category_name)" style="padding:12px;background:#FAFAFA">
            <div v-if="cat.subcategories && cat.subcategories.length" style="max-height:240px;overflow-y:auto;border:1px solid #E3DAD0;border-radius:8px;background:#fff">
              <table style="width:100%;border-collapse:collapse;font-size:12px">
                <thead>
                  <tr style="background:#FAF7F2;border-bottom:1px solid #E3DAD0;position:sticky;top:0">
                    <th style="padding:7px 12px;text-align:left;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase">Subcategory</th>
                    <th style="padding:7px 12px;text-align:center;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;width:70px">SKUs</th>
                    <th style="padding:7px 12px;text-align:center;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;width:75px">In Stock</th>
                    <th style="padding:7px 12px;text-align:right;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;width:90px">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="sc in cat.subcategories" :key="sc.name" style="border-bottom:1px solid #F4EFE8">
                    <td style="padding:7px 12px;font-weight:700;color:#2B1724">
                      <button @click="viewSubcategoryProducts(cat.category_name, sc.name); categoryDrawerOpen = false"
                        style="background:none;border:none;padding:0;font-size:12px;font-weight:700;color:#7A1E4E;cursor:pointer;text-align:left">
                        {{ sc.name }}
                      </button>
                    </td>
                    <td style="padding:7px 12px;text-align:center;font-weight:700;color:#4A3D44">{{ sc.total_skus }}</td>
                    <td style="padding:7px 12px;text-align:center;color:#766770;font-weight:600">{{ Number(sc.total_stock || 0).toLocaleString() }}</td>
                    <td style="padding:7px 12px;text-align:right">
                      <div style="display:inline-flex;align-items:center;gap:4px">
                        <button @click="openRenameSubcategory(cat.category_name, sc.name)" title="Rename subcategory"
                          style="background:none;border:none;color:#4A3D44;cursor:pointer;padding:3px"><Pencil :size="12" /></button>
                        <button @click="confirmDeleteSubcategory(cat.category_name, sc.name, sc.total_skus)" title="Remove subcategory"
                          style="background:none;border:none;color:#DC2626;cursor:pointer;padding:3px"><Trash2 :size="12" /></button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div v-else style="padding:14px;text-align:center;color:#766770;font-size:12px;background:#FAF7F2;border-radius:8px;border:1px dashed #E3DAD0">
              No subcategories yet (optional). Click <strong>+ Add Subcategory</strong> to add one.
            </div>
          </div>

        </div>

        <div v-if="!drawerFilteredCategories.length" style="padding:40px 20px;text-align:center;color:#766770;font-size:13px">
          No categories match "{{ drawerCatSearch }}".
        </div>
      </div>
    </SideDrawer>

    <!-- ── ADD SUBCATEGORY MODAL ──────────────────────────────────────────────── -->
    <div v-if="addSubcatModal.open" @click.self="addSubcatModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:120;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:420px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <div>
            <div style="font-size:16px;font-weight:800;color:#1D1419">Add Subcategory</div>
            <div style="font-size:12px;color:#766770;margin-top:2px">Under <strong>{{ addSubcatModal.category }}</strong></div>
          </div>
          <button @click="addSubcatModal.open = false" style="background:none;border:none;color:#766770;cursor:pointer;padding:4px;display:flex"><X :size="16" /></button>
        </div>

        <form @submit.prevent="submitAddSubcategory">
          <div style="margin-bottom:10px">
            <label style="font-size:11px;font-weight:800;color:#4A3D44;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Subcategory Name(s) *</label>
            <input v-model="addSubcatModal.names" required placeholder="e.g. OLED, Incell, Original (comma-separated for multiple)"
              style="width:100%;border:1.5px solid #7A1E4E;border-radius:10px;padding:10px 14px;font-size:13.5px;font-weight:700;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div style="font-size:11.5px;color:#766770;margin-bottom:16px">
            Tip: Separate with commas to add several at once (e.g. <em>OLED, Incell, Follow Come</em>). They will immediately appear when adding or editing items.
          </div>
          <div style="display:flex;gap:10px;justify-content:flex-end">
            <button type="button" @click="addSubcatModal.open = false"
              style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer">Cancel</button>
            <button type="submit" :disabled="addSubcatModal.loading || !addSubcatModal.names.trim()"
              :style="{ background:'#16A34A', color:'#fff', border:'none', borderRadius:'10px', padding:'8px 20px', fontSize:'13px', fontWeight:'700', cursor: addSubcatModal.loading || !addSubcatModal.names.trim() ? 'not-allowed' : 'pointer', opacity: addSubcatModal.loading || !addSubcatModal.names.trim() ? 0.6 : 1, display:'flex', alignItems:'center', gap:'6px' }">
              <span v-if="addSubcatModal.loading" style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
              Add Subcategory
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ── ADD ITEM DRAWER ─────────────────────────────────────────────────────── -->
    <SideDrawer v-model="addModal.open" title="Add Inventory Item" subtitle="Create new items individually or in bulk" width="560px">
      <!-- Mode tabs -->
      <div style="display:flex;gap:0;background:#F4EFE8;border-radius:12px;padding:4px;margin-bottom:24px">
        <button v-for="m in ['Single','Bulk']" :key="m" @click="addModal.mode = m"
          :style="addModal.mode === m
            ? 'background:#fff;color:#7A1E4E;box-shadow:0 1px 4px rgba(0,0,0,0.1)'
            : 'background:transparent;color:#766770'"
          style="flex:1;border:none;border-radius:9px;padding:10px;font-size:13px;font-weight:700;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.15s">
          {{ m }} Item{{ m === 'Bulk' ? 's' : '' }}
        </button>
      </div>

      <!-- ─── SINGLE MODE ─────────────────────────────────────────────────── -->
      <div v-if="addModal.mode === 'Single'">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <div style="grid-column:1/-1">
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Item Name *</label>
            <input v-model="singleForm.name" placeholder="e.g. OLED Screen"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Model</label>
            <input v-model="singleForm.model" placeholder="e.g. iPhone 14 Pro"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Color / Variant</label>
            <input v-model="singleForm.variant" placeholder="e.g. Black, 256GB"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Category</label>
            <select v-model="singleForm.category"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;background:#fff;box-sizing:border-box">
              <option value="">— Select —</option>
              <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
            </select>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Subcategory <span style="font-weight:400;color:#766770">(Optional)</span></label>
            <input v-model="singleForm.subcategory" list="inv-subcat-single" placeholder="e.g. OLED, Original, MagSafe"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
            <datalist id="inv-subcat-single">
              <option v-for="sc in subcategoriesForCategory(singleForm.category)" :key="sc" :value="sc" />
            </datalist>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Quantity *</label>
            <input v-model.number="singleForm.quantity" type="number" min="0"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Low Stock Alert</label>
            <input v-model.number="singleForm.low_stock_threshold" type="number" min="0"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Cost Price (₦) *</label>
            <input v-model.number="singleForm.cost_price" type="number" min="0"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Selling Price (₦) *</label>
            <input v-model.number="singleForm.selling_price" type="number" min="0"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div v-if="singleForm.cost_price && singleForm.selling_price" style="grid-column:1/-1;background:#FAF7F2;border-radius:10px;padding:14px;display:flex;gap:24px">
            <div>
              <div style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase">Margin</div>
              <div :style="marginColor(singleMarginPct)" style="font-size:18px;font-weight:800">{{ singleMarginPct }}%</div>
            </div>
            <div>
              <div style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase">Profit / unit</div>
              <div style="font-size:18px;font-weight:800;color:#16A34A">{{ admin.money(singleForm.selling_price - singleForm.cost_price) }}</div>
            </div>
          </div>
        </div>
        <div style="margin-top:24px;">
          <button @click="saveSingle" :disabled="addModal.loading || !singleForm.name"
            :style="{ width:'100%', background:'#7A1E4E', color:'#fff', border:'none', borderRadius:'10px', padding:'12px', fontSize:'14px', fontWeight:'700', cursor: addModal.loading || !singleForm.name ? 'not-allowed' : 'pointer', opacity: addModal.loading || !singleForm.name ? 0.6 : 1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }">
            <span v-if="addModal.loading" style="width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Add Item
          </button>
        </div>
      </div>

      <!-- ─── BULK MODE ───────────────────────────────────────────────────── -->
      <div v-if="addModal.mode === 'Bulk'">
        <!-- Device type -->
        <div style="margin-bottom:20px">
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:8px">Device Type</label>
          <div style="display:flex;gap:8px">
            <button v-for="dt in ['iPhone','iPad','Samsung']" :key="dt"
              @click="bulk.deviceType = dt; bulk.modelStart = ''; bulk.modelEnd = ''"
              :style="bulk.deviceType === dt ? 'background:#7A1E4E;color:#fff;border-color:#7A1E4E' : 'background:#fff;color:#4A3D44;border-color:#E3DAD0'"
              style="flex:1;border:1.5px solid;border-radius:10px;padding:9px;font-size:13px;font-weight:700;cursor:pointer">{{ dt }}</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <div style="grid-column:1/-1">
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Part Name *</label>
            <input v-model="bulk.name" placeholder="e.g. Battery, OLED Screen"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Category</label>
            <select v-model="bulk.category"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;background:#fff;box-sizing:border-box">
              <option value="">— Select —</option>
              <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
            </select>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Subcategory <span style="font-weight:400;color:#766770">(Optional)</span></label>
            <input v-model="bulk.subcategory" list="inv-subcat-bulk" placeholder="e.g. OLED, Original"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
            <datalist id="inv-subcat-bulk">
              <option v-for="sc in subcategoriesForCategory(bulk.category)" :key="sc" :value="sc" />
            </datalist>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Colors <span style="font-weight:400;color:#766770">(comma-sep)</span></label>
            <input v-model="bulk.colors" placeholder="e.g. Black, White"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Model From</label>
            <select v-model="bulk.modelStart"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;background:#fff;box-sizing:border-box">
              <option value="">— Start —</option>
              <option v-for="m in bulkModels" :key="m">{{ m }}</option>
            </select>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Model To</label>
            <select v-model="bulk.modelEnd"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;background:#fff;box-sizing:border-box">
              <option value="">— End —</option>
              <option v-for="m in bulkModelsEnd" :key="m">{{ m }}</option>
            </select>
          </div>
          <div style="grid-column:1/-1;border-top:1px dashed #E3DAD0;margin:4px 0;"></div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Qty per item</label>
            <input v-model.number="bulk.quantity" type="number" min="1"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <!-- Spacer -->
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Cost Price (₦)</label>
            <input v-model.number="bulk.cost_price" type="number" min="0"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Selling Price (₦)</label>
            <input v-model.number="bulk.selling_price" type="number" min="0"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
        </div>

        <!-- Preview -->
        <div v-if="bulkPreview.length" style="margin-top:20px;background:#F7EAF0;border:1px solid #E5CAD8;border-radius:12px;padding:14px">
          <div style="font-size:12px;font-weight:700;color:#7A1E4E;margin-bottom:10px">Preview — {{ bulkPreview.length }} items will be created</div>
          <div style="max-height:160px;overflow-y:auto;display:flex;flex-wrap:wrap;gap:6px;padding-right:4px;">
            <span v-for="p in bulkPreview" :key="p"
              style="font-size:11px;background:#F7EAF0;color:#4D1131;padding:4px 8px;border-radius:6px;font-weight:600">{{ p }}</span>
          </div>
        </div>
        <div v-else-if="bulk.name && bulk.modelStart" style="margin-top:20px;background:#FEF9C3;border-radius:10px;padding:12px 14px;font-size:13px;color:#854D0E">
          Select Model To to see preview
        </div>

        <div style="margin-top:24px;">
          <button @click="saveBulk" :disabled="addModal.loading || !bulkPreview.length"
            :style="{ width:'100%', background:'#7A1E4E', color:'#fff', border:'none', borderRadius:'10px', padding:'12px', fontSize:'14px', fontWeight:'700', cursor: addModal.loading || !bulkPreview.length ? 'not-allowed' : 'pointer', opacity: addModal.loading || !bulkPreview.length ? 0.6 : 1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }">
            <span v-if="addModal.loading" style="width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Add {{ bulkPreview.length }} Items
          </button>
        </div>
      </div>
    </SideDrawer>
    <!-- ── EDIT ITEM DRAWER ────────────────────────────────────────────────────── -->
    <SideDrawer v-model="editModal.open" title="Edit Item" subtitle="Modify item properties" width="480px">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        <div style="grid-column:1/-1">
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Item Name *</label>
          <input v-model="editForm.name" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Model</label>
          <input v-model="editForm.model" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Color / Variant</label>
          <input v-model="editForm.variant" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Category</label>
          <select v-model="editForm.category" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;background:#fff;box-sizing:border-box">
            <option value="">— Select —</option>
            <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
          </select>
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Subcategory <span style="font-weight:400;color:#766770">(Optional)</span></label>
          <input v-model="editForm.subcategory" list="inv-subcat-edit" placeholder="Leave blank if none"
            style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          <datalist id="inv-subcat-edit">
            <option v-for="sc in subcategoriesForCategory(editForm.category)" :key="sc" :value="sc" />
          </datalist>
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Quantity *</label>
          <input v-model.number="editForm.quantity" type="number" min="0" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Low Stock Alert</label>
          <input v-model.number="editForm.low_stock_threshold" type="number" min="0" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Cost Price (₦) *</label>
          <input v-model.number="editForm.cost_price" type="number" min="0" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Selling Price (₦) *</label>
          <input v-model.number="editForm.selling_price" type="number" min="0" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div v-if="editForm.cost_price && editForm.selling_price" style="grid-column:1/-1;background:#FAF7F2;border-radius:10px;padding:14px;display:flex;gap:24px">
          <div>
            <div style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase">Margin</div>
            <div :style="marginColor(editMarginPct)" style="font-size:18px;font-weight:800">{{ editMarginPct }}%</div>
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase">Profit / unit</div>
            <div style="font-size:18px;font-weight:800;color:#16A34A">{{ admin.money(editForm.selling_price - editForm.cost_price) }}</div>
          </div>
        </div>
      </div>
      <div style="margin-top:24px;">
        <button @click="saveEdit" :disabled="editModal.loading || !editForm.name"
          :style="{ width:'100%', background:'#7A1E4E', color:'#fff', border:'none', borderRadius:'10px', padding:'12px', fontSize:'14px', fontWeight:'700', cursor: editModal.loading || !editForm.name ? 'not-allowed' : 'pointer', opacity: editModal.loading || !editForm.name ? 0.6 : 1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }">
          <span v-if="editModal.loading" style="width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
          Save Changes
        </button>
      </div>
    </SideDrawer>
    <!-- ── BATCH EDIT DRAWER ──────────────────────────────────── -->
    <SideDrawer v-model="batchEditOpen" :title="`Edit ${batchEditRows.length} Items`" subtitle="Changes sent in one request" width="800px">
      <div style="background:#FEF2F2;border-left:4px solid #EF4444;padding:12px 16px;margin-bottom:20px;border-radius:0 8px 8px 0;font-size:12px;color:#991B1B">
        Leave fields completely blank if you do not want to change them. Entering a value (even 0) will override the current value for ALL selected items.
      </div>
      
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        <div style="grid-column:1/-1">
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Item Name</label>
          <input v-model="batchForm.name" placeholder="— Unchanged — (e.g. OLED Screen)" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Model</label>
          <input v-model="batchForm.model" placeholder="— Unchanged — (e.g. iPhone 14 Pro)" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Category</label>
          <select v-model="batchForm.category" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;background:#fff;box-sizing:border-box">
            <option value="">— Unchanged —</option>
            <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
          </select>
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Subcategory <span style="font-weight:400;color:#766770">(Optional)</span></label>
          <input v-model="batchForm.subcategory" list="inv-subcat-batch" placeholder="— Unchanged —"
            style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
          <datalist id="inv-subcat-batch">
            <option v-for="sc in subcategoriesForCategory(batchForm.category)" :key="sc" :value="sc" />
          </datalist>
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Color / Variant</label>
          <input v-model="batchForm.variant" placeholder="— Unchanged —" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Low Stock Alert</label>
          <input v-model="batchForm.low_stock_threshold" placeholder="— Unchanged —" type="number" min="0" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Cost Price (₦)</label>
          <input v-model="batchForm.cost_price" placeholder="— Unchanged —" type="number" min="0" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Selling Price (₦)</label>
          <input v-model="batchForm.selling_price" placeholder="— Unchanged —" type="number" min="0" style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:10px 14px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
      </div>
      
      <div style="margin-top:24px;border:1px solid #E3DAD0;border-radius:12px;overflow:hidden">
        <div style="background:#FAF7F2;padding:10px 14px;font-size:12px;font-weight:700;color:#4A3D44;border-bottom:1px solid #E3DAD0">Items to be updated</div>
        <div style="max-height:200px;overflow-y:auto;background:#fff">
          <div v-for="id in batchEditRows" :key="id" style="padding:8px 14px;font-size:12px;border-bottom:1px solid #F4EFE8;display:flex;justify-content:space-between">
            <span style="font-weight:600">{{ admin.inventory.find(i=>i.id===id)?.name }}</span>
            <span style="color:#766770">{{ admin.inventory.find(i=>i.id===id)?.model || '—' }}</span>
          </div>
        </div>
      </div>
      
      <div style="margin-top:24px;">
        <button @click="saveBatchEdit" :disabled="batchEditLoading"
          :style="{ width:'100%', background:'#7A1E4E', color:'#fff', border:'none', borderRadius:'10px', padding:'12px', fontSize:'14px', fontWeight:'700', cursor: batchEditLoading ? 'not-allowed' : 'pointer', opacity: batchEditLoading ? 0.6 : 1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }">
          <span v-if="batchEditLoading" style="width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
          Apply Updates
        </button>
      </div>
    </SideDrawer>
    <!-- ── RESTOCK MODAL ──────────────────────────────────────────────────────── -->
    <div v-if="restockModal.open" @click.self="restockModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:360px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <div>
            <div style="font-size:15px;font-weight:700;color:#1D1419">Quick Restock</div>
            <div style="font-size:12px;color:#766770;margin-top:2px">{{ restockModal.item?.name }} {{ restockModal.item?.model ? '· ' + restockModal.item.model : '' }}</div>
          </div>
          <button @click="restockModal.open = false" style="background:none;border:none;color:#766770;cursor:pointer;padding:4px;display:flex"><X :size="16" /></button>
        </div>
        <div style="background:#FAF7F2;border-radius:12px;padding:12px 16px;margin-bottom:16px;display:flex;gap:20px;align-items:center">
          <div>
            <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase">Current</div>
            <div style="font-size:24px;font-weight:900;color:#1D1419">{{ restockModal.item?.stock ?? 0 }}</div>
          </div>
          <div style="color:#D2C5B8;font-size:22px">→</div>
          <div>
            <div style="font-size:10px;font-weight:700;color:#16A34A;text-transform:uppercase">After</div>
            <div style="font-size:24px;font-weight:900;color:#16A34A">{{ (restockModal.item?.stock ?? 0) + (Number(restockModal.qty) || 0) }}</div>
          </div>
        </div>
        <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Quantity to Add</label>
        <input v-model.number="restockModal.qty" type="number" min="1"
          style="width:100%;border:1.5px solid #7A1E4E;border-radius:10px;padding:10px 14px;font-size:16px;font-weight:700;color:#1D1419;outline:none;box-sizing:border-box;text-align:center" />
        <div style="display:flex;gap:10px;margin-top:16px;justify-content:flex-end">
          <button @click="restockModal.open = false"
            style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer">Cancel</button>
          <button @click="submitRestock" :disabled="restockModal.loading || !restockModal.qty || restockModal.qty < 1"
            :style="{ background:'#16A34A', color:'#fff', border:'none', borderRadius:'10px', padding:'8px 18px', fontSize:'13px', fontWeight:'700', cursor: restockModal.loading ? 'not-allowed' : 'pointer', opacity: restockModal.loading ? 0.6 : 1, display:'flex', alignItems:'center', gap:'6px' }">
            <span v-if="restockModal.loading" style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            + Add Stock
          </button>
        </div>
      </div>
    </div>

    <!-- ── RENAME SUBCATEGORY MODAL ────────────────────────────────────────── -->
    <div v-if="renameSubcatModal.open" @click.self="renameSubcatModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:120;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:400px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <div>
            <div style="font-size:15px;font-weight:800;color:#1D1419">Rename Subcategory</div>
            <div style="font-size:12px;color:#766770;margin-top:2px">Category: {{ renameSubcatModal.category }}</div>
          </div>
          <button @click="renameSubcatModal.open = false" style="background:none;border:none;color:#766770;cursor:pointer;padding:4px;display:flex"><X :size="16" /></button>
        </div>
        <div style="background:#FAF7F2;border-radius:12px;padding:12px 14px;margin-bottom:16px;border:1px solid #E3DAD0">
          <div style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase">Current Subcategory:</div>
          <div style="font-size:14px;font-weight:800;color:#1D1419;margin-top:2px">{{ renameSubcatModal.oldName }}</div>
        </div>
        <label style="font-size:11px;font-weight:800;color:#4A3D44;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">New Subcategory Name</label>
        <input v-model="renameSubcatModal.newName" placeholder="e.g. OLED Original"
          style="width:100%;border:1.5px solid #7A1E4E;border-radius:10px;padding:10px 14px;font-size:14px;font-weight:700;color:#1D1419;outline:none;box-sizing:border-box" />
        <div style="display:flex;gap:10px;margin-top:20px;justify-content:flex-end">
          <button @click="renameSubcatModal.open = false"
            style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer">Cancel</button>
          <button @click="submitRenameSubcategory" :disabled="renameSubcatModal.loading || !renameSubcatModal.newName.trim() || renameSubcatModal.newName.trim() === renameSubcatModal.oldName"
            :style="{ background:'#7A1E4E', color:'#fff', border:'none', borderRadius:'10px', padding:'8px 20px', fontSize:'13px', fontWeight:'700', cursor: renameSubcatModal.loading || !renameSubcatModal.newName.trim() ? 'not-allowed' : 'pointer', opacity: renameSubcatModal.loading || !renameSubcatModal.newName.trim() ? 0.6 : 1, display:'flex', alignItems:'center', gap:'6px' }">
            <span v-if="renameSubcatModal.loading" style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Save Rename
          </button>
        </div>
      </div>
    </div>

    <!-- ── RENAME CATEGORY MODAL ───────────────────────────────────────────── -->
    <div v-if="renameCatModal.open" @click.self="renameCatModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:120;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:400px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <div>
            <div style="font-size:15px;font-weight:800;color:#1D1419">Rename Category</div>
            <div style="font-size:12px;color:#766770;margin-top:2px">Updates all inventory items under this category</div>
          </div>
          <button @click="renameCatModal.open = false" style="background:none;border:none;color:#766770;cursor:pointer;padding:4px;display:flex"><X :size="16" /></button>
        </div>

        <div style="background:#FAF7F2;border-radius:12px;padding:12px 14px;margin-bottom:16px;border:1px solid #E3DAD0">
          <div style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase">Current Name:</div>
          <div style="font-size:14px;font-weight:800;color:#1D1419;margin-top:2px">{{ renameCatModal.oldName }}</div>
        </div>

        <label style="font-size:11px;font-weight:800;color:#4A3D44;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">New Category Name</label>
        <input v-model="renameCatModal.newName" placeholder="e.g. Housing & Body"
          style="width:100%;border:1.5px solid #7A1E4E;border-radius:10px;padding:10px 14px;font-size:14px;font-weight:700;color:#1D1419;outline:none;box-sizing:border-box" />

        <div style="display:flex;gap:10px;margin-top:20px;justify-content:flex-end">
          <button @click="renameCatModal.open = false"
            style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer">Cancel</button>
          <button @click="submitRenameCategory" :disabled="renameCatModal.loading || !renameCatModal.newName.trim() || renameCatModal.newName.trim() === renameCatModal.oldName"
            :style="{ background:'#7A1E4E', color:'#fff', border:'none', borderRadius:'10px', padding:'8px 20px', fontSize:'13px', fontWeight:'700', cursor: renameCatModal.loading || !renameCatModal.newName.trim() ? 'not-allowed' : 'pointer', opacity: renameCatModal.loading || !renameCatModal.newName.trim() ? 0.6 : 1, display:'flex', alignItems:'center', gap:'6px' }">
            <span v-if="renameCatModal.loading" style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Save Rename
          </button>
        </div>
      </div>
    </div>

    <!-- ── MERGE CATEGORIES MODAL ───────────────────────────────────────────── -->
    <div v-if="mergeCatModal.open" @click.self="mergeCatModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:120;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:440px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <div>
            <div style="font-size:15px;font-weight:800;color:#1D1419">Merge Categories</div>
            <div style="font-size:12px;color:#766770;margin-top:2px">Move all items from Source to Target category</div>
          </div>
          <button @click="mergeCatModal.open = false" style="background:none;border:none;color:#766770;cursor:pointer;padding:4px;display:flex"><X :size="16" /></button>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px">
          <div>
            <label style="font-size:11px;font-weight:800;color:#DC2626;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">1. Source Category (To be merged & eliminated)</label>
            <select v-model="mergeCatModal.sourceCategory"
              style="width:100%;border:1.5px solid #F87171;border-radius:10px;padding:10px 14px;font-size:13px;font-weight:700;color:#1D1419;outline:none;background:#fff;box-sizing:border-box">
              <option value="" disabled>Select Source Category...</option>
              <option v-for="cat in admin.categories" :key="'src_' + cat.category_name" :value="cat.category_name">
                {{ cat.category_name }} ({{ cat.total_skus }} items)
              </option>
            </select>
          </div>

          <div style="text-align:center;color:#766770;font-size:16px;font-weight:900">⬇️ Moves into</div>

          <div>
            <label style="font-size:11px;font-weight:800;color:#16A34A;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">2. Target Category (Where items will live)</label>
            <select v-model="mergeCatModal.targetCategory"
              style="width:100%;border:1.5px solid #86EFAC;border-radius:10px;padding:10px 14px;font-size:13px;font-weight:700;color:#1D1419;outline:none;background:#fff;box-sizing:border-box">
              <option value="" disabled>Select Target Category...</option>
              <option v-for="cat in admin.categories.filter(c => c.category_name !== mergeCatModal.sourceCategory)" :key="'tgt_' + cat.category_name" :value="cat.category_name">
                {{ cat.category_name }} ({{ cat.total_skus }} items)
              </option>
            </select>
          </div>
        </div>

        <div style="display:flex;gap:10px;margin-top:20px;justify-content:flex-end">
          <button @click="mergeCatModal.open = false"
            style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer">Cancel</button>
          <button @click="submitMergeCategory" :disabled="mergeCatModal.loading || !mergeCatModal.sourceCategory || !mergeCatModal.targetCategory || mergeCatModal.sourceCategory === mergeCatModal.targetCategory"
            :style="{ background:'#2563EB', color:'#fff', border:'none', borderRadius:'10px', padding:'8px 20px', fontSize: '13px', fontWeight:'700', cursor: mergeCatModal.loading || !mergeCatModal.sourceCategory || !mergeCatModal.targetCategory ? 'not-allowed' : 'pointer', opacity: mergeCatModal.loading || !mergeCatModal.sourceCategory || !mergeCatModal.targetCategory ? 0.6 : 1, display:'flex', alignItems:'center', gap:'6px' }">
            <span v-if="mergeCatModal.loading" style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Confirm Merge
          </button>
        </div>
      </div>
    </div>

    <!-- ── NEW CATEGORY MODAL ───────────────────────────────────────────────── -->
    <div v-if="newCatModal.open" @click.self="newCatModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:120;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:380px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <div>
            <div style="font-size:15px;font-weight:800;color:#1D1419">New Category</div>
            <div style="font-size:12px;color:#766770;margin-top:2px">Add a new category to store catalog</div>
          </div>
          <button @click="newCatModal.open = false" style="background:none;border:none;color:#766770;cursor:pointer;padding:4px;display:flex"><X :size="16" /></button>
        </div>

        <label style="font-size:11px;font-weight:800;color:#4A3D44;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Category Name *</label>
        <input v-model="newCatModal.name" placeholder="e.g. Soldering Equipment"
          style="width:100%;border:1.5px solid #7A1E4E;border-radius:10px;padding:10px 14px;font-size:14px;font-weight:700;color:#1D1419;outline:none;box-sizing:border-box" />

        <div style="display:flex;gap:10px;margin-top:20px;justify-content:flex-end">
          <button @click="newCatModal.open = false"
            style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer">Cancel</button>
          <button @click="submitNewCategory" :disabled="newCatModal.loading || !newCatModal.name.trim()"
            :style="{ background:'#7A1E4E', color:'#fff', border:'none', borderRadius:'10px', padding:'8px 20px', fontSize:'13px', fontWeight:'700', cursor: newCatModal.loading || !newCatModal.name.trim() ? 'not-allowed' : 'pointer', opacity: newCatModal.loading || !newCatModal.name.trim() ? 0.6 : 1, display:'flex', alignItems:'center', gap:'6px' }">
            <span v-if="newCatModal.loading" style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Add Category
          </button>
        </div>
      </div>
    </div>

    <!-- ── DELETE CATEGORY MODAL ────────────────────────────────────────────── -->
    <div v-if="deleteCatModal.open" @click.self="deleteCatModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:120;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:400px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <div>
            <div style="font-size:15px;font-weight:800;color:#DC2626">Delete Category</div>
            <div style="font-size:12px;color:#766770;margin-top:2px">Remove "{{ deleteCatModal.category }}" from catalog</div>
          </div>
          <button @click="deleteCatModal.open = false" style="background:none;border:none;color:#766770;cursor:pointer;padding:4px;display:flex"><X :size="16" /></button>
        </div>

        <div v-if="deleteCatModal.totalSkus > 0" style="margin-bottom:16px">
          <div style="background:#FEF2F2;border:1px solid #FECACA;border-radius:10px;padding:10px 14px;font-size:12px;color:#991B1B;font-weight:700;margin-bottom:12px">
            ⚠️ This category contains {{ deleteCatModal.totalSkus }} items. Select where to move them:
          </div>
          <label style="font-size:11px;font-weight:800;color:#4A3D44;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Reassign Items To</label>
          <select v-model="deleteCatModal.reassignTo"
            style="width:100%;border:1.5px solid #D2C5B8;border-radius:10px;padding:10px 14px;font-size:13px;font-weight:700;color:#1D1419;outline:none;background:#fff;box-sizing:border-box">
            <option value="General">General</option>
            <option v-for="cat in admin.categories.filter(c => c.category_name !== deleteCatModal.category)" :key="'reassign_' + cat.category_name" :value="cat.category_name">
              {{ cat.category_name }}
            </option>
          </select>
        </div>
        <div v-else style="font-size:13px;color:#766770;margin-bottom:16px">
          This category has 0 products and can be safely deleted.
        </div>

        <div style="display:flex;gap:10px;margin-top:20px;justify-content:flex-end">
          <button @click="deleteCatModal.open = false"
            style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer">Cancel</button>
          <button @click="submitDeleteCategory" :disabled="deleteCatModal.loading"
            :style="{ background:'#DC2626', color:'#fff', border:'none', borderRadius:'10px', padding:'8px 20px', fontSize:'13px', fontWeight:'700', cursor: deleteCatModal.loading ? 'not-allowed' : 'pointer', opacity: deleteCatModal.loading ? 0.6 : 1, display:'flex', alignItems:'center', gap:'6px' }">
            <span v-if="deleteCatModal.loading" style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Delete Category
          </button>
        </div>
      </div>
    </div>

    <!-- HEADER -->
    <header style="min-min-height:56px;height:auto;flex-wrap:wrap;gap:10px;height:auto;background:#fff;border-bottom:1px solid #E3DAD0;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:10px">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:34px;height:34px;border-radius:10px;background:#F7EAF0;color:#7A1E4E;display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <Package :size="16" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#1D1419;line-height:1.2">Inventory</div>
          <div style="font-size:11px;color:#766770;font-weight:500">{{ admin.invStats.total_skus }} items · Track stock and pricing</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <MoneyToggleBtn />
        <button @click="openCategoryDrawer"
          style="background:#F7EAF0;color:#7A1E4E;border:1px solid #E5CAD8;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px">
          <Package :size="14" /> Manage Categories ({{ admin.categories.length }})
        </button>
        <button @click="exportCSV"
          style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
          <Download :size="14" /> Export CSV
        </button>
        <button @click="openAdd"
          style="background:#7A1E4E;color:#fff;border:none;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
          <Plus :size="14" /> Add Item
        </button>
      </div>
    </header>

    <!-- Initial Loading Skeletons -->
    <div v-if="admin.invLoading && admin.inventory.length === 0" style="padding:24px;max-width:1600px;margin:0 auto;display:flex;flex-direction:column;gap:16px">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px">
        <div v-for="i in 6" :key="`stat-${i}`" style="height:100px;background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
      </div>
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:16px;">
        <div style="height:40px;background:#FAF7F2;border-radius:8px;margin-bottom:12px;animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
        <div v-for="i in 8" :key="`row-${i}`" style="height:48px;background:#F4EFE8;border-radius:8px;margin-bottom:8px;animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
      </div>
    </div>

    <main v-else style="padding:24px;max-width:1600px;margin:0 auto;display:flex;flex-direction:column;gap:16px">
      <!-- Tab bar -->
      <div style="background:#fff;border-radius:14px;padding:6px;display:inline-flex;gap:4px;box-shadow:0 1px 3px rgba(15,23,42,0.07);border:1px solid #E3DAD0;align-self:flex-start;flex-wrap:wrap">
        <button @click="activeTab = 'stock'"
          :style="activeTab === 'stock'
            ? 'padding:7px 18px;border-radius:10px;border:none;background:#7A1E4E;color:#fff;font-size:13px;font-weight:700;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .15s;box-shadow:0 2px 8px rgba(122,30,78,0.35);'
            : 'padding:7px 18px;border-radius:10px;border:none;background:transparent;color:#766770;font-size:13px;font-weight:600;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .15s;'">
          Store Stock
        </button>
        <button @click="activeTab = 'categories'"
          :style="activeTab === 'categories'
            ? 'padding:7px 18px;border-radius:10px;border:none;background:#7A1E4E;color:#fff;font-size:13px;font-weight:700;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .15s;box-shadow:0 2px 8px rgba(122,30,78,0.35);'
            : 'padding:7px 18px;border-radius:10px;border:none;background:transparent;color:#766770;font-size:13px;font-weight:600;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .15s;'">
          🏷️ Manage Categories
          <span v-if="admin.categories?.length" style="background:rgba(255,255,255,0.25);margin-left:6px;padding:1px 6px;border-radius:10px;font-size:11px">{{ admin.categories.length }}</span>
        </button>
        <button @click="activeTab = 'returns'"
          :style="activeTab === 'returns'
            ? 'padding:7px 18px;border-radius:10px;border:none;background:#7A1E4E;color:#fff;font-size:13px;font-weight:700;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .15s;box-shadow:0 2px 8px rgba(122,30,78,0.35);'
            : 'padding:7px 18px;border-radius:10px;border:none;background:transparent;color:#766770;font-size:13px;font-weight:600;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .15s;'">
          Factory Returns
        </button>
      </div>

      <!-- STOCK TAB -->
      <div v-if="activeTab === 'stock'" style="display:flex;flex-direction:column;gap:16px">

      <!-- STAT CARDS -->
      <div class="stat-cards-grid">
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770">Total SKUs</div>
          <div class="stat-amount" style="font-size:25px;font-weight:900;color:#1D1419;margin-top:6px;word-break:break-word">{{ admin.invStats.total_skus }}</div>
          <div style="font-size:11px;color:#766770;margin-top:3px">{{ admin.invStats.total_stock }} units in stock</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770;display:flex;align-items:center;justify-content:space-between">Stock Cost Value
            <button @click="admin.toggleHideMoney()" style="background:none;border:none;cursor:pointer;color:#766770;padding:0;display:flex">
              <Eye v-if="admin.hideMoney" :size="13" /><EyeOff v-else :size="13" />
            </button>
          </div>
          <div class="stat-amount" style="font-size:22px;font-weight:900;color:#DC2626;margin-top:6px;word-break:break-word">{{ admin.money(admin.invStats.cost_value) }}</div>
          <div style="font-size:11px;color:#766770;margin-top:3px">What you paid</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770;display:flex;align-items:center;justify-content:space-between">Potential Revenue
            <button @click="admin.toggleHideMoney()" style="background:none;border:none;cursor:pointer;color:#766770;padding:0;display:flex">
              <Eye v-if="admin.hideMoney" :size="13" /><EyeOff v-else :size="13" />
            </button>
          </div>
          <div class="stat-amount" style="font-size:22px;font-weight:900;color:#1D1419;margin-top:6px;word-break:break-word">{{ admin.money(admin.invStats.selling_value) }}</div>
          <div style="font-size:11px;color:#766770;margin-top:3px">If all sold</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770;display:flex;align-items:center;justify-content:space-between">Potential Profit
            <button @click="admin.toggleHideMoney()" style="background:none;border:none;cursor:pointer;color:#766770;padding:0;display:flex">
              <Eye v-if="admin.hideMoney" :size="13" /><EyeOff v-else :size="13" />
            </button>
          </div>
          <div class="stat-amount" style="font-size:22px;font-weight:900;color:#16A34A;margin-top:6px;word-break:break-word">{{ admin.money(admin.invStats.selling_value - admin.invStats.cost_value) }}</div>
          <div style="font-size:11px;color:#766770;margin-top:3px">Avg margin {{ avgMargin }}%</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770">Low Stock</div>
          <div style="font-size:25px;font-weight:900;color:#B45309;margin-top:6px">{{ admin.invStats.low_stock }}</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770">Out of Stock</div>
          <div style="font-size:25px;font-weight:900;color:#DC2626;margin-top:6px">{{ admin.invStats.out_of_stock }}</div>
        </div>
      </div>

      <!-- STOCK HEALTH BAR -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770;margin-bottom:10px">Stock Health</div>
        <div style="height:8px;border-radius:5px;overflow:hidden;display:flex">
          <div :style="{ width: healthPct + '%', background: '#22C55E' }"></div>
          <div :style="{ width: lowPct + '%', background: '#F59E0B' }"></div>
          <div :style="{ width: outPct + '%', background: '#EF4444' }"></div>
        </div>
        <div style="display:flex;gap:16px;margin-top:8px">
          <span style="font-size:11px;color:#16A34A;font-weight:600">{{ healthyCount }} healthy ({{ Math.round(healthPct) }}%)</span>
          <span style="font-size:11px;color:#B45309;font-weight:600">{{ admin.invStats.low_stock }} low ({{ Math.round(lowPct) }}%)</span>
          <span style="font-size:11px;color:#DC2626;font-weight:600">{{ admin.invStats.out_of_stock }} out ({{ Math.round(outPct) }}%)</span>
        </div>
      </div>

      <!-- DEVICE PILLS -->
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button v-for="dt in ['all','iPhone','iPad','Watch','Samsung','Other']" :key="dt"
          @click="admin.invDevice = dt; doInvFetch(1)"
          :style="admin.invDevice === dt ? 'background:#7A1E4E;color:#fff;border-color:#7A1E4E' : 'background:#fff;color:#4A3D44;border-color:#E3DAD0'"
          style="border:1.5px solid;border-radius:20px;padding:6px 14px;font-size:12px;font-weight:700;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.15s">
          {{ dt === 'all' ? 'All Devices' : dt }}
        </button>
      </div>

      <!-- FILTER BAR -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <div style="position:relative;flex:1;min-width:200px">
          <Search style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#766770;" :size="15" />
          <input v-model="admin.invSearch" @input="doInvFetch(1)" placeholder="Search by name, model, color..."
            style="width:100%;padding:8px 12px 8px 34px;background:#FAF7F2;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box" />
        </div>
        <select v-model="admin.invCat" @change="admin.invSubcat = 'all'; doInvFetch(1)"
          style="border:1px solid #E3DAD0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:700;color:#4A3D44;outline:none;background:#fff;cursor:pointer">
          <option value="all">All Categories</option>
          <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
        </select>
        <select v-if="admin.invCat !== 'all' && subcategoriesForFilter.length > 0"
          v-model="admin.invSubcat" @change="doInvFetch(1)"
          style="border:1px solid #E5CAD8;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:700;color:#7A1E4E;outline:none;background:#FAF7F2;cursor:pointer">
          <option value="all">All Subcategories</option>
          <option v-for="sc in subcategoriesForFilter" :key="sc" :value="sc">{{ sc }}</option>
          <option value="__none__">No Subcategory</option>
        </select>
        <select v-model="admin.invStock" @change="doInvFetch(1)"
          style="border:1px solid #E3DAD0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:700;color:#4A3D44;outline:none;background:#fff;cursor:pointer">
          <option value="all">All Stock</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      <!-- INVENTORY TABLE -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;overflow:hidden">
        <div style="overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;min-width:900px">
            <thead>
              <tr style="background:#FAF7F2;border-bottom:1px solid #E3DAD0">
                <th style="padding:11px 16px;width:40px">
                  <input type="checkbox"
                    :checked="isCurrentPageAllSelected"
                    :indeterminate="isCurrentPagePartiallySelected"
                    @change="toggleSelectCurrentPage"
                    style="width:16px;height:16px;accent-color:#7A1E4E;cursor:pointer" />
                </th>
                <th style="padding:11px 16px;text-align:left;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Item</th>
                <th style="padding:11px 16px;text-align:left;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Model</th>
                <th style="padding:11px 16px;text-align:left;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Category</th>
                <th style="padding:11px 16px;text-align:center;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Stock</th>
                <th style="padding:11px 16px;text-align:right;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Cost</th>
                <th style="padding:11px 16px;text-align:right;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Selling</th>
                <th style="padding:11px 16px;text-align:center;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Margin</th>
                <th style="padding:11px 16px;text-align:center;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Warranty</th>
                <th style="padding:11px 16px;text-align:center;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Status</th>
                <th style="padding:11px 16px;text-align:center;font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="admin.invLoading">
                <td colspan="11" style="padding:48px;text-align:center;">
                  <div style="display:inline-flex;align-items:center;gap:10px;color:#766770;font-size:14px;">
                    <div style="width:24px;height:24px;border:3px solid #E3DAD0;border-top-color:#7A1E4E;border-radius:50%;animation:spin 0.7s linear infinite;"></div>
                    Loading inventory...
                  </div>
                </td>
              </tr>
              <tr v-else-if="!admin.filteredInventory.length">
                <td colspan="11" style="padding:48px;text-align:center;color:#766770;font-size:14px">No items match your filters.</td>
              </tr>
              <tr v-for="item in admin.filteredInventory" :key="item.id"
                style="border-bottom:1px solid #F4EFE8;transition:background 0.1s"
                @mouseenter="e => e.currentTarget.style.background='#FAF7F2'"
                @mouseleave="e => e.currentTarget.style.background='#fff'">
                <td style="padding:12px 16px">
                  <input type="checkbox" v-model="selectedIds" :value="item.id" @click.stop
                    style="width:16px;height:16px;accent-color:#7A1E4E;cursor:pointer" />
                </td>
                <td style="padding:12px 16px">
                  <div style="font-size:13px;font-weight:700;color:#1D1419">{{ item.name }}</div>
                </td>
                <td style="padding:12px 16px">
                  <div style="font-size:12px;color:#766770">{{ item.model || '—' }}</div>
                  <div v-if="item.variant" style="font-size:11px;color:#7A1E4E;font-weight:600;margin-top:1px;background:#F7EAF0;display:inline-block;padding:1px 6px;border-radius:4px">{{ item.variant }}</div>
                </td>
                <td style="padding:12px 16px">
                  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px">
                    <span style="font-size:11px;font-weight:700;background:#F4EFE8;color:#4A3D44;padding:2px 8px;border-radius:6px">{{ item.category || '—' }}</span>
                    <span v-if="item.subcategory" style="font-size:10.5px;font-weight:700;background:#F7EAF0;color:#7A1E4E;padding:2px 7px;border-radius:6px">› {{ item.subcategory }}</span>
                  </div>
                </td>
                <td style="padding:12px 16px;text-align:center">
                  <span style="font-size:13px;font-weight:800" :style="stockQtyColor(item)">{{ item.stock ?? 0 }}</span>
                  <span style="font-size:10px;color:#766770;display:block;margin-top:1px">min {{ item.min ?? 0 }}</span>
                </td>
                <td style="padding:12px 16px;text-align:right;font-size:13px;color:#766770;font-weight:600">{{ admin.money(item.cost) }}</td>
                <td style="padding:12px 16px;text-align:right;font-size:13px;font-weight:800;color:#1D1419">{{ admin.money(item.price) }}</td>
                <td style="padding:12px 16px;text-align:center">
                  <span :style="marginBadge(item)" style="font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px;display:inline-block">
                    {{ calcMargin(item) }}%
                  </span>
                </td>
                <td style="padding:12px 16px;text-align:center">
                  <span v-if="item.warranty_days > 0" style="font-size:11px;font-weight:700;background:#FFF7ED;color:#C2410C;border:1px solid #FFEDD5;padding:3px 8px;border-radius:6px;white-space:nowrap">{{ item.warranty_days }} days</span>
                  <span v-else style="font-size:11px;font-weight:600;color:#766770">—</span>
                </td>
                <td style="padding:12px 16px;text-align:center">
                  <span :style="stockStatusBadge(item)">{{ stockLabel(item) }}</span>
                </td>
                <td style="padding:12px 16px;text-align:center">
                  <div style="display:flex;align-items:center;justify-content:center;gap:6px">
                    <button @click="openRestock(item)" title="Quick restock"
                      style="background:#F0FDF4;color:#16A34A;border:none;padding:5px 8px;border-radius:7px;cursor:pointer;display:flex;align-items:center">
                      <ArrowUpCircle :size="13" />
                    </button>
                    <button @click="openEdit(item)"
                      style="background:#EFF6FF;color:#2563EB;border:none;padding:5px 8px;border-radius:7px;cursor:pointer;display:flex;align-items:center">
                      <Pencil :size="13" />
                    </button>
                    <button @click="deleteItem(item)"
                      style="background:#FEF2F2;color:#DC2626;border:none;padding:5px 8px;border-radius:7px;cursor:pointer;display:flex;align-items:center">
                      <Trash2 :size="13" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <!-- Pagination -->
        <div style="padding:12px 16px;border-top:1px solid #F4EFE8;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <span style="font-size:12px;color:#766770;">
            Showing {{ admin.filteredInventory.length }} of {{ admin.invMeta.total }} items
          </span>
          <div v-if="admin.invMeta.last_page > 1" style="display:flex;align-items:center;gap:6px;">
            <button @click="doInvFetch(admin.invMeta.current_page - 1)" :disabled="admin.invMeta.current_page <= 1"
              style="padding:5px 10px;border:1px solid #E3DAD0;border-radius:7px;font-size:12px;background:#fff;cursor:pointer;color:#374151;"
              :style="admin.invMeta.current_page <= 1 ? 'opacity:0.4;cursor:not-allowed;' : ''">← Prev</button>
            <span style="font-size:12px;color:#766770;padding:0 4px;">Page {{ admin.invMeta.current_page }} / {{ admin.invMeta.last_page }}</span>
            <button @click="doInvFetch(admin.invMeta.current_page + 1)" :disabled="admin.invMeta.current_page >= admin.invMeta.last_page"
              style="padding:5px 10px;border:1px solid #E3DAD0;border-radius:7px;font-size:12px;background:#fff;cursor:pointer;color:#374151;"
              :style="admin.invMeta.current_page >= admin.invMeta.last_page ? 'opacity:0.4;cursor:not-allowed;' : ''">Next →</button>
          </div>
        </div>
      </div>

          </div>

      <!-- RETURNS TAB -->
      <div v-else-if="activeTab === 'returns'" style="display:flex;flex-direction:column;gap:16px">
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;overflow:hidden">
          <div style="padding:16px 20px;border-bottom:1px solid #E3DAD0;background:#FAF7F2;display:flex;align-items:center;justify-content:space-between;">
            <div>
              <h3 style="margin:0;font-size:15px;font-weight:800;color:#1D1419;">Factory Returns</h3>
              <p style="margin:2px 0 0;font-size:12px;color:#766770;">Pending defective parts waiting to be returned to the supplier.</p>
            </div>
          </div>
          <div v-if="loadingReturns" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px;">
            <div v-for="i in 4" :key="i" style="background:#fff;border:1px solid #E3DAD0;border-radius:12px;padding:16px;height:120px;animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
          </div>
          <div v-else-if="factoryReturns.length === 0" style="padding:40px;text-align:center;color:#766770;font-size:13px;font-weight:600;">
            No pending factory returns.
          </div>
          <div v-else style="overflow-x:auto">
            <table style="width:100%;border-collapse:collapse;min-width:600px">
              <thead>
                <tr style="background:#FAF7F2;border-bottom:1px solid #E3DAD0">
                  <th style="padding:12px 20px;text-align:left;font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em">Part Details</th>
                  <th style="padding:12px 20px;text-align:left;font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em">Qty Pending Return</th>
                  <th style="padding:12px 20px;text-align:right;font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="fr in factoryReturns" :key="fr.spoilt_inventory_id + '-' + fr.status" style="border-bottom:1px solid #F4EFE8;transition:background 0.15s">
                  <td style="padding:16px 20px">
                    <div style="font-size:13px;font-weight:700;color:#1D1419">{{ fr.spoilt_inventory?.name || 'Unknown Part' }}</div>
                    <div style="font-size:11px;color:#766770;margin-top:2px">{{ fr.spoilt_inventory?.model || '' }} · {{ fr.spoilt_inventory?.category || '' }}</div>
                  </td>
                  <td style="padding:16px 20px">
                    <span style="background:#FEF2F2;color:#DC2626;padding:4px 10px;border-radius:8px;font-size:13px;font-weight:800;display:inline-flex;align-items:center;gap:6px">
                      <AlertTriangle :size="12" /> {{ fr.total_quantity }}
                    </span>
                  </td>
                  <td style="padding:16px 20px;text-align:right">
                    <span v-if="fr.status === 'reviewed'"
                      style="font-size:11px;color:#16A34A;font-weight:800;display:inline-flex;align-items:center;gap:4px;background:#F0FDF4;padding:6px 12px;border-radius:8px;border:1px solid #BBF7D0">
                      <CheckCircle :size="13" /> Returned
                    </span>
                    <button v-else @click="markFactoryDefectReturned(fr.spoilt_inventory_id)"
                      style="background:#1D1419;color:#fff;border:none;padding:7px 14px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">
                      <CheckCircle :size="12" /> Mark as Returned
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- ── CATEGORIES MANAGEMENT TAB ──────────────────────────────────────── -->
      <div v-if="activeTab === 'categories'" style="display:flex;flex-direction:column;gap:16px">
        <!-- Categories Overview Stat Cards -->
        <div class="stat-cards-grid">
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770">Active Categories</div>
            <div style="font-size:25px;font-weight:900;color:#1D1419;margin-top:6px">{{ admin.categories.length }}</div>
            <div style="font-size:11px;color:#766770;margin-top:3px">Deduplicated store catalog groups</div>
          </div>
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770">Total SKUs in Catalog</div>
            <div style="font-size:25px;font-weight:900;color:#7A1E4E;margin-top:6px">{{ admin.invStats.total_skus }}</div>
            <div style="font-size:11px;color:#766770;margin-top:3px">{{ admin.invStats.total_stock }} total units</div>
          </div>
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770">Catalog Inventory Value</div>
            <div style="font-size:25px;font-weight:900;color:#16A34A;margin-top:6px">{{ admin.money(admin.invStats.selling_value) }}</div>
            <div style="font-size:11px;color:#766770;margin-top:3px">Cost Value: {{ admin.money(admin.invStats.cost_value) }}</div>
          </div>
        </div>

        <!-- Action & Search Bar -->
        <div style="background:#fff;border:1px solid #E3DAD0;border-radius:16px;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
          <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:240px;max-width:400px;background:#FAF7F2;border:1px solid #E3DAD0;border-radius:10px;padding:8px 14px">
            <Search :size="16" style="color:#766770" />
            <input v-model="categorySearch" placeholder="Search categories..."
              style="width:100%;border:none;background:transparent;outline:none;font-size:13px;font-weight:600;color:#1D1419" />
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <button @click="openMergeCategory()"
              style="background:#fff;color:#4A3D44;border:1.5px solid #D2C5B8;border-radius:10px;padding:9px 16px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.15s">
              <ArrowRightLeft :size="15" /> Merge Categories
            </button>
            <button @click="openNewCategory()"
              style="background:#7A1E4E;color:#fff;border:none;border-radius:10px;padding:9px 18px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(122,30,78,0.3)">
              <Plus :size="15" /> New Category
            </button>
          </div>
        </div>

        <!-- Categories Table / Cards -->
        <div style="background:#fff;border:1px solid #E3DAD0;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.02)">
          <div v-if="admin.categoriesLoading" style="padding:40px;text-align:center;color:#766770;font-size:13px;font-weight:600">
            <span style="display:inline-block;width:20px;height:20px;border:2.5px solid #7A1E4E;border-top-color:transparent;border-radius:50%;animation:spin 0.8s linear infinite;margin-right:8px;vertical-align:middle"></span>
            Loading store categories...
          </div>
          <div v-else-if="filteredCategoryList.length === 0" style="padding:40px;text-align:center;color:#766770;font-size:13px;font-weight:600">
            No categories found matching "{{ categorySearch }}".
          </div>
          <div v-else style="overflow-x:auto">
            <table style="width:100%;border-collapse:collapse;min-width:700px">
              <thead>
                <tr style="background:#FAF7F2;border-bottom:1px solid #E3DAD0">
                  <th style="padding:14px 20px;text-align:left;font-size:11px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Category Name</th>
                  <th style="padding:14px 20px;text-align:center;font-size:11px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Total SKUs</th>
                  <th style="padding:14px 20px;text-align:center;font-size:11px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Units in Stock</th>
                  <th style="padding:14px 20px;text-align:right;font-size:11px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Inventory Value</th>
                  <th style="padding:14px 20px;text-align:right;font-size:11px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="cat in filteredCategoryList" :key="cat.category_name" style="border-bottom:1px solid #F4EFE8;transition:background 0.15s">
                  <td style="padding:16px 20px">
                    <div style="display:flex;align-items:center;gap:10px">
                      <div style="width:36px;height:36px;border-radius:10px;background:#F7EAF0;color:#7A1E4E;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px">
                        {{ cat.category_name.charAt(0).toUpperCase() }}
                      </div>
                      <div>
                        <div style="font-size:14px;font-weight:800;color:#1D1419">{{ cat.category_name }}</div>
                        <div v-if="cat.low_stock_skus > 0" style="font-size:11px;color:#DC2626;font-weight:700;display:flex;align-items:center;gap:4px;margin-top:2px">
                          <AlertTriangle :size="11" /> {{ cat.low_stock_skus }} low stock alert{{ cat.low_stock_skus > 1 ? 's' : '' }}
                        </div>
                        <div v-if="cat.subcategories?.length" style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px">
                          <span v-for="sc in cat.subcategories" :key="sc.name"
                            style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;background:#F7EAF0;color:#7A1E4E;border:1px solid #E5CAD8;padding:2px 7px;border-radius:999px">
                            <span style="cursor:pointer" @click="viewSubcategoryProducts(cat.category_name, sc.name)" title="Filter items by this subcategory">{{ sc.name }} ({{ sc.total_skus }})</span>
                            <button @click.stop="openRenameSubcategory(cat.category_name, sc.name)" title="Rename subcategory"
                              style="background:none;border:none;color:#7A1E4E;cursor:pointer;padding:0 2px;display:inline-flex;align-items:center">
                              <Pencil :size="10" />
                            </button>
                            <button @click.stop="confirmDeleteSubcategory(cat.category_name, sc.name, sc.total_skus)" title="Clear subcategory from items"
                              style="background:none;border:none;color:#DC2626;cursor:pointer;padding:0 2px;display:inline-flex;align-items:center">
                              <X :size="11" />
                            </button>
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style="padding:16px 20px;text-align:center">
                    <span style="background:#F4EFE8;color:#334155;font-weight:800;font-size:12px;padding:4px 10px;border-radius:8px">
                      {{ cat.total_skus }} SKUs
                    </span>
                  </td>
                  <td style="padding:16px 20px;text-align:center">
                    <span style="font-size:14px;font-weight:800;color:#1D1419">{{ Number(cat.total_units || 0).toLocaleString() }}</span>
                  </td>
                  <td style="padding:16px 20px;text-align:right">
                    <div style="font-size:14px;font-weight:800;color:#16A34A">{{ admin.money(cat.total_value) }}</div>
                  </td>
                  <td style="padding:16px 20px;text-align:right">
                    <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end">
                      <button @click="openAddSubcategory(cat.category_name)" title="Add subcategory to this category"
                        style="background:#F0FDF4;border:1px solid #BBF7D0;color:#16A34A;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">
                        <Plus :size="13" /> Add Subcategory
                      </button>
                      <button @click="viewCategoryProducts(cat.category_name)" title="View all items in this category"
                        style="background:#FAF7F2;border:1px solid #E3DAD0;color:#4A3D44;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">
                        <Eye :size="13" /> View
                      </button>
                      <button @click="openRenameCategory(cat.category_name)" title="Rename category across all items"
                        style="background:#F7EAF0;border:1px solid #E5CAD8;color:#7A1E4E;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">
                        <Pencil :size="13" /> Rename
                      </button>
                      <button @click="openMergeCategory(cat.category_name)" title="Merge this category into another"
                        style="background:#EFF6FF;border:1px solid #BFDBFE;color:#2563EB;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">
                        <ArrowRightLeft :size="13" /> Merge
                      </button>
                      <button @click="openDeleteCategory(cat.category_name, cat.total_skus)" title="Delete or reassign category"
                        style="background:#FEF2F2;border:1px solid #FECACA;color:#DC2626;border-radius:8px;padding:6px 8px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center">
                        <Trash2 :size="13" />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
</main>

    <!-- Bulk action bar -->
    <div v-if="selectedIds.length > 0"
      class="action-bar-responsive" style="position:fixed;bottom:24px;background:#7A1E4E;color:#fff;border-radius:14px;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;z-index:30;box-shadow:0 8px 24px rgba(122,30,78,0.3);flex-wrap:wrap;gap:10px">
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <span style="font-size:14px;font-weight:700">{{ selectedIds.length }} item{{ selectedIds.length > 1 ? 's' : '' }} selected</span>
        <button v-if="admin.invMeta.total > admin.filteredInventory.length && selectedIds.length < admin.invMeta.total"
          @click="selectAllCatalogItems"
          style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:8px;padding:4px 10px;font-size:12px;font-weight:700;cursor:pointer;text-decoration:underline">
          Select all {{ admin.invMeta.total }} in store
        </button>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:6px;background:rgba(255,255,255,0.15);border-radius:9px;padding:4px 6px 4px 12px">
          <span style="font-size:12px;font-weight:600;white-space:nowrap">Add Stock:</span>
          <input v-model.number="pushStockQty" type="number" min="1"
            style="width:56px;border:none;border-radius:7px;padding:4px 8px;font-size:13px;font-weight:700;color:#1D1419;outline:none;text-align:center" />
          <button @click="bulkPushStock" style="background:#16A34A;color:#fff;border:none;border-radius:7px;padding:5px 12px;font-size:12px;font-weight:700;cursor:pointer">Push</button>
        </div>
        <button @click="selectedIds = []" style="background:rgba(255,255,255,0.15);color:#fff;border:none;border-radius:9px;padding:7px 14px;font-size:13px;font-weight:600;cursor:pointer">Clear</button>
        <button @click="openBatchEdit" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:9px;padding:7px 14px;font-size:13px;font-weight:600;cursor:pointer">Edit Selected</button>
        <button @click="bulkDelete" style="background:#DC2626;color:#fff;border:none;border-radius:9px;padding:7px 14px;font-size:13px;font-weight:600;cursor:pointer">Delete Selected</button>
      </div>
    </div>

  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import SideDrawer from '../../components/SideDrawer.vue'
import { ref, computed, reactive, onMounted, watch } from 'vue'
import { Package, Plus, Search, Eye, EyeOff, Pencil, Trash2, X, ArrowUpCircle, Download, LoaderCircle, ArrowRightLeft, CheckCircle, AlertTriangle, ChevronDown, ChevronRight } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { useAdminStore } from '../../stores/adminStore'
import http from '../../api/http'

const admin = useAdminStore()
const route = useRoute()
const router = useRouter()

if (route.query.search !== undefined) admin.invSearch = route.query.search
if (route.query.cat !== undefined) admin.invCat = route.query.cat
if (route.query.subcat !== undefined) admin.invSubcat = route.query.subcat
if (route.query.stock !== undefined) admin.invStock = route.query.stock
if (route.query.device !== undefined) admin.invDevice = route.query.device

let invDebounce = null
function doInvFetch(page = 1) {
  clearTimeout(invDebounce)
  invDebounce = setTimeout(() => {
    admin.fetchInventory({
      page,
      search: admin.invSearch,
      type:   admin.invCat !== 'all' ? admin.invCat : 'all',
      subcategory: admin.invCat !== 'all' && admin.invSubcat !== 'all' ? admin.invSubcat : 'all',
      stock:  admin.invStock,
      device: admin.invDevice,
    })
    router.replace({
      query: {
        page: page > 1 ? page : undefined,
        search: admin.invSearch || undefined,
        cat: admin.invCat !== 'all' ? admin.invCat : undefined,
        subcat: admin.invCat !== 'all' && admin.invSubcat !== 'all' ? admin.invSubcat : undefined,
        stock: admin.invStock !== 'all' ? admin.invStock : undefined,
        device: admin.invDevice !== 'all' ? admin.invDevice : undefined,
      }
    })
  }, 300)
}

onMounted(() => {
  admin.fetchCategories()
  doInvFetch(Number(route.query.page) || 1)
})

const CANONICAL_CATEGORY_MAP = {
  'tool': 'Tools',
  'tools': 'Tools',
  'screen': 'Screens',
  'screens': 'Screens',
  'battery': 'Batteries',
  'batteries': 'Batteries',
  'cut battries': 'Batteries',
  'camera': 'Cameras',
  'cameras': 'Cameras',
  'accessory': 'Accessories',
  'accessories': 'Accessories',
  'charger': 'Accessories',
  'e-sim housing': 'Housing',
  'casing': 'Housing',
  'housing': 'Housing',
  'back glass': 'Back glass',
  'speaker': 'Speaker',
  'audio': 'Speaker',
  'i-watch': 'Watch',
  'watch': 'Watch',
  'touch': 'Touch',
  'glass': 'Glass',
  'frame': 'Frame',
  'tags': 'Tags',
  'charging port': 'Charging Port',
  'charging': 'Charging Port',
  'wireless': 'Wireless',
  'flashlight': 'Flashlight',
}

function normalizeCategory(cat) {
  if (!cat) return 'General'
  const key = String(cat).trim().toLowerCase()
  return CANONICAL_CATEGORY_MAP[key] || String(cat).trim()
}

const CATEGORIES = computed(() => {
  if (admin.categories?.length > 0) {
    return admin.categories.map(c => c.category_name).filter(Boolean).sort()
  }
  const serverCats = (admin.invStats?.categories || []).map(normalizeCategory)
  return [...new Set(serverCats)].filter(Boolean).sort()
})

function subcategoriesForCategory(cat) {
  if (!cat || cat === 'all') return []
  const target = String(cat).trim().toLowerCase()
  const fromCategories = (admin.categories || []).find(
    c => String(c.category_name || '').trim().toLowerCase() === target
  )
  if (fromCategories?.subcategories?.length) {
    return fromCategories.subcategories.map(s => s.name).filter(Boolean).sort()
  }
  const byMap = admin.invStats?.subcategories_by_category || {}
  for (const [k, list] of Object.entries(byMap)) {
    if (k.trim().toLowerCase() === target && Array.isArray(list)) {
      return [...new Set(list)].filter(Boolean).sort()
    }
  }
  return []
}

const subcategoriesForFilter = computed(() => subcategoriesForCategory(admin.invCat))

const MODEL_DB = {
  iPhone: [
    'iPhone 6','iPhone 6 Plus','iPhone 6s','iPhone 6s Plus',
    'iPhone 7','iPhone 7 Plus','iPhone 8','iPhone 8 Plus',
    'iPhone X','iPhone XS','iPhone XS Max','iPhone XR',
    'iPhone 11','iPhone 11 Pro','iPhone 11 Pro Max',
    'iPhone 12','iPhone 12 mini','iPhone 12 Pro','iPhone 12 Pro Max',
    'iPhone 13','iPhone 13 mini','iPhone 13 Pro','iPhone 13 Pro Max',
    'iPhone 14','iPhone 14 Plus','iPhone 14 Pro','iPhone 14 Pro Max',
    'iPhone 15','iPhone 15 Plus','iPhone 15 Pro','iPhone 15 Pro Max',
    'iPhone 16','iPhone 16 Plus','iPhone 16 Pro','iPhone 16 Pro Max',
  ],
  iPad: [
    'iPad mini 5','iPad mini 6','iPad Air 3','iPad Air 4','iPad Air 5',
    'iPad 7','iPad 8','iPad 9','iPad 10',
    'iPad Pro 11 (1st)','iPad Pro 11 (2nd)','iPad Pro 11 (3rd)','iPad Pro 11 (4th)',
    'iPad Pro 12.9 (3rd)','iPad Pro 12.9 (4th)','iPad Pro 12.9 (5th)','iPad Pro 12.9 (6th)',
  ],
  Samsung: [
    'Samsung Galaxy S21','Samsung Galaxy S21+','Samsung Galaxy S21 Ultra',
    'Samsung Galaxy S22','Samsung Galaxy S22+','Samsung Galaxy S22 Ultra',
    'Samsung Galaxy S23','Samsung Galaxy S23+','Samsung Galaxy S23 Ultra',
    'Samsung Galaxy S24','Samsung Galaxy S24+','Samsung Galaxy S24 Ultra',
    'Samsung Galaxy A14','Samsung Galaxy A32','Samsung Galaxy A52','Samsung Galaxy A53','Samsung Galaxy A54',
  ],
}

// ── Selection (Page-Aware) ───────────────────────────────────────────────────
const selectedIds = ref([])

const isCurrentPageAllSelected = computed(() => {
  if (!admin.filteredInventory.length) return false
  return admin.filteredInventory.every(i => selectedIds.value.includes(i.id))
})

const isCurrentPagePartiallySelected = computed(() => {
  if (!admin.filteredInventory.length) return false
  const selectedOnPage = admin.filteredInventory.filter(i => selectedIds.value.includes(i.id)).length
  return selectedOnPage > 0 && selectedOnPage < admin.filteredInventory.length
})

function toggleSelectCurrentPage(e) {
  const shouldSelect = e.target.checked
  const pageIds = admin.filteredInventory.map(i => i.id)
  if (shouldSelect) {
    // Add all items on this page preserving existing cross-page selections
    selectedIds.value = Array.from(new Set([...selectedIds.value, ...pageIds]))
  } else {
    // Remove ONLY the items from the current page
    selectedIds.value = selectedIds.value.filter(id => !pageIds.includes(id))
  }
}

async function selectAllCatalogItems() {
  try {
    const { data } = await http.get('/inventory', { params: { all: '1' } })
    const items = Array.isArray(data) ? data : (data.data || [])
    selectedIds.value = items.map(i => i.id)
    admin.toast('success', `Selected all ${selectedIds.value.length} items in store.`)
  } catch (e) {
    admin.toast('error', 'Failed to fetch full store list')
  }
}

// ── Stats (from server) ───────────────────────────────────────────────────────
const total        = computed(() => admin.invStats.total_skus)
const healthyCount = computed(() => total.value - admin.invStats.out_of_stock - admin.invStats.low_stock)
const healthPct    = computed(() => total.value ? (healthyCount.value / total.value) * 100 : 0)
const lowPct       = computed(() => total.value ? (admin.invStats.low_stock / total.value) * 100 : 0)
const outPct       = computed(() => total.value ? (admin.invStats.out_of_stock / total.value) * 100 : 0)
const avgMargin    = computed(() => {
  const items = admin.inventory.filter(i => i.price > 0)
  if (!items.length) return 0
  return Math.round(items.reduce((s, i) => s + calcMargin(i), 0) / items.length)
})

// ── Helpers ───────────────────────────────────────────────────────────────────
function calcMargin(item) {
  if (!item.price || item.price === 0) return 0
  return Math.round(((item.price - item.cost) / item.price) * 100)
}
function marginColor(pct) {
  if (pct >= 40) return 'color:#15803D'
  if (pct >= 20) return 'color:#B45309'
  return 'color:#DC2626'
}
function marginBadge(item) {
  const pct = calcMargin(item)
  if (pct >= 40) return 'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0'
  if (pct >= 20) return 'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A'
  return 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA'
}
function stockLabel(item) {
  const s = item.stock ?? 0
  if (s === 0) return 'Out of Stock'
  if (s <= (item.min ?? 0)) return 'Low Stock'
  return 'In Stock'
}
function stockStatusBadge(item) {
  const label = stockLabel(item)
  const m = {
    'In Stock':     'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    'Low Stock':    'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
    'Out of Stock': 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA',
  }
  return (m[label] || m['In Stock']) + ';display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700'
}
function stockQtyColor(item) {
  const s = item.stock ?? 0
  if (s === 0) return 'color:#DC2626'
  if (s <= (item.min ?? 0)) return 'color:#B45309'
  return 'color:#16A34A'
}

// ── Add Modal (Single + Bulk) ─────────────────────────────────────────────────
const addModal  = reactive({ open: false, mode: 'Single', loading: false })
const singleForm = reactive({ name:'', model:'', variant:'', category:'', subcategory:'', quantity:1, low_stock_threshold:2, cost_price:'', selling_price:'' })
const bulk = reactive({ deviceType:'iPhone', name:'', category:'', subcategory:'', colors:'', modelStart:'', modelEnd:'', quantity:1, cost_price:'', selling_price:'' })

const singleMarginPct = computed(() => {
  if (!singleForm.selling_price) return 0
  return Math.round(((singleForm.selling_price - singleForm.cost_price) / singleForm.selling_price) * 100)
})

const bulkModels = computed(() => MODEL_DB[bulk.deviceType] || [])
const bulkModelsEnd = computed(() => {
  if (!bulk.modelStart) return bulkModels.value
  const idx = bulkModels.value.indexOf(bulk.modelStart)
  return idx >= 0 ? bulkModels.value.slice(idx) : bulkModels.value
})
const bulkPreview = computed(() => {
  if (!bulk.name || !bulk.modelStart || !bulk.modelEnd) return []
  const models = bulkModels.value
  const si = models.indexOf(bulk.modelStart)
  const ei = models.indexOf(bulk.modelEnd)
  if (si < 0 || ei < 0 || ei < si) return []
  const range = models.slice(si, ei + 1)
  const colors = bulk.colors ? bulk.colors.split(',').map(c => c.trim()).filter(Boolean) : []
  if (colors.length === 0) return range.map(m => `${bulk.name} – ${m}`)
  return range.flatMap(m => colors.map(c => `${bulk.name} – ${m} – ${c}`))
})

function openAdd() {
  Object.assign(singleForm, { name:'', model:'', variant:'', category:'', subcategory:'', quantity:1, low_stock_threshold:2, cost_price:'', selling_price:'' })
  Object.assign(bulk, { deviceType:'iPhone', name:'', category:'', subcategory:'', colors:'', modelStart:'', modelEnd:'', quantity:1, cost_price:'', selling_price:'' })
  addModal.mode = 'Single'
  addModal.open = true
}

async function saveSingle() {
  if (!singleForm.name) return
  addModal.loading = true
  try {
    await admin.addInventoryItem({
      name: singleForm.name, model: singleForm.model || null,
      variant: singleForm.variant || null, category: singleForm.category || null,
      subcategory: (singleForm.subcategory || '').trim(),
      type: 'Product', quantity: singleForm.quantity,
      cost_price: Number(singleForm.cost_price), selling_price: Number(singleForm.selling_price),
      low_stock_threshold: singleForm.low_stock_threshold,
    })
    addModal.open = false
  } catch (err) {
    admin.toast('error', err.response?.data?.message || 'Failed to add item')
  } finally { addModal.loading = false }
}

async function saveBulk() {
  if (!bulkPreview.value.length) return
  addModal.loading = true
  try {
    const models = bulkModels.value
    const si = models.indexOf(bulk.modelStart)
    const ei = models.indexOf(bulk.modelEnd)
    const range = models.slice(si, ei + 1)
    const colors = bulk.colors ? bulk.colors.split(',').map(c => c.trim()).filter(Boolean) : []

    const items = []
    const bulkSubcat = (bulk.subcategory || '').trim()
    for (const m of range) {
      if (colors.length === 0) {
        items.push({ name: bulk.name, model: m, variant: null, category: bulk.category || null, subcategory: bulkSubcat, type: 'Product', quantity: Number(bulk.quantity) || 1, cost_price: Number(bulk.cost_price) || 0, selling_price: Number(bulk.selling_price) || 0, low_stock_threshold: 2 })
      } else {
        for (const c of colors) {
          items.push({ name: bulk.name, model: m, variant: c, category: bulk.category || null, subcategory: bulkSubcat, type: 'Product', quantity: Number(bulk.quantity) || 1, cost_price: Number(bulk.cost_price) || 0, selling_price: Number(bulk.selling_price) || 0, low_stock_threshold: 2 })
        }
      }
    }
    await admin.batchImportInventory(null, items)
    addModal.open = false
  } catch (err) {
    admin.toast('error', err.response?.data?.message || 'Bulk add failed')
  } finally { addModal.loading = false }
}

// ── Edit Modal ────────────────────────────────────────────────────────────────
const editModal = reactive({ open: false, loading: false, id: null })
const editForm  = reactive({ name:'', model:'', variant:'', category:'', subcategory:'', quantity:0, low_stock_threshold:2, cost_price:0, selling_price:0 })

const editMarginPct = computed(() => {
  if (!editForm.selling_price) return 0
  return Math.round(((editForm.selling_price - editForm.cost_price) / editForm.selling_price) * 100)
})

function openEdit(item) {
  Object.assign(editForm, {
    name: item.name, model: item.model || '', variant: item.variant || '',
    category: item.category || '', subcategory: item.subcategory || '', quantity: item.stock ?? 0,
    cost_price: item.cost ?? 0, selling_price: item.price ?? 0,
    low_stock_threshold: item.min ?? 2,
  })
  editModal.id   = item.id
  editModal.open = true
}

async function saveEdit() {
  if (!editForm.name) return
  editModal.loading = true
  try {
    await admin.updateInventoryItem(editModal.id, {
      name: editForm.name, model: editForm.model || null,
      variant: editForm.variant || null, category: editForm.category || null,
      subcategory: (editForm.subcategory || '').trim(),
      type: 'Product', quantity: editForm.quantity,
      cost_price: Number(editForm.cost_price), selling_price: Number(editForm.selling_price),
      low_stock_threshold: editForm.low_stock_threshold,
    })
    editModal.open = false
  } catch (err) {
    admin.toast('error', err.response?.data?.message || 'Failed to save item')
  } finally { editModal.loading = false }
}

function deleteItem(item) {
  admin.showConfirm({
    title: 'Delete Inventory Item',
    message: `Delete "${item.name}${item.model ? ' (' + item.model + ')' : ''}"? This cannot be undone.`,
    confirmLabel: 'Delete',
    danger: true,
    onConfirm: async () => {
      try { await admin.deleteInventoryItem(item.id) }
      catch (err) { admin.toast('error', err) }
    },
  })
}

// ── Batch Edit Drawer ──────────────────────────────────────────────────────────
const batchEditOpen    = ref(false)
const batchEditLoading = ref(false)
const batchEditRows    = ref([])
const batchForm        = reactive({ name:'', model:'', category:'', subcategory:'', variant:'', low_stock_threshold:'', cost_price:'', selling_price:'' })

function openBatchEdit() {
  batchEditRows.value = selectedIds.value
  // Reset the form
  batchForm.name = ''
  batchForm.model = ''
  batchForm.category = ''
  batchForm.subcategory = ''
  batchForm.variant = ''
  batchForm.low_stock_threshold = ''
  batchForm.cost_price = ''
  batchForm.selling_price = ''
  batchEditOpen.value = true
}

async function saveBatchEdit() {
  batchEditLoading.value = true
  try {
    // Build update payload for each selected ID based on batchForm
    const itemsToUpdate = batchEditRows.value.map(id => {
      const existing = admin.inventory.find(i => i.id === id)
      if (!existing) return null
      
      const payload = { id }
      if (batchForm.name) payload.name = batchForm.name.trim()
      if (batchForm.model) payload.model = batchForm.model.trim()
      if (batchForm.category) payload.category = batchForm.category
      if (batchForm.subcategory) payload.subcategory = batchForm.subcategory.trim()
      if (batchForm.variant) payload.variant = batchForm.variant
      if (batchForm.low_stock_threshold !== '') payload.low_stock_threshold = Number(batchForm.low_stock_threshold)
      if (batchForm.cost_price !== '') payload.cost_price = Number(batchForm.cost_price)
      if (batchForm.selling_price !== '') payload.selling_price = Number(batchForm.selling_price)
      
      return payload
    }).filter(Boolean)

    if (itemsToUpdate.length > 0) {
      await admin.batchUpdateInventory(itemsToUpdate)
    }
    batchEditOpen.value = false
    selectedIds.value   = []
  } catch (err) {
    admin.toast('error', err.response?.data?.message || 'Batch update failed')
  } finally { batchEditLoading.value = false }
}

function bulkDelete() {
  admin.showConfirm({
    title: 'Delete Selected Items',
    message: `Delete ${selectedIds.value.length} selected items? This cannot be undone.`,
    confirmLabel: 'Delete All',
    danger: true,
    onConfirm: async () => {
      try { await admin.batchDeleteInventory(selectedIds.value); selectedIds.value = [] }
      catch (err) { admin.toast('error', err) }
    },
  })
}

// ── Restock Modal ─────────────────────────────────────────────────────────────
const restockModal = reactive({ open: false, item: null, qty: 1, loading: false })

function openRestock(item) { restockModal.item = item; restockModal.qty = 1; restockModal.open = true }

async function submitRestock() {
  if (!restockModal.qty || restockModal.qty < 1) return
  restockModal.loading = true
  try {
    await admin.updateInventoryItem(restockModal.item.id, { quantity: (restockModal.item.stock ?? 0) + Number(restockModal.qty) })
    restockModal.open = false
  } catch (err) { admin.toast('error', 'Restock failed') }
  finally { restockModal.loading = false }
}

// ── Bulk Push Stock ───────────────────────────────────────────────────────────
const pushStockQty = ref(1)

async function bulkPushStock() {
  if (!pushStockQty.value || pushStockQty.value < 1) return
  const items = admin.inventory
    .filter(i => selectedIds.value.includes(i.id))
    .map(i => ({ id: i.id, quantity: (i.stock ?? 0) + Number(pushStockQty.value) }))
  try {
    await admin.batchUpdateInventory(items)
    selectedIds.value  = []
    pushStockQty.value = 1
  } catch (err) { admin.toast('error', 'Push stock failed') }
}

// ── Export CSV ────────────────────────────────────────────────────────────────
function exportCSV() {
  const rows    = admin.filteredInventory
  const headers = ['Name','Model','Variant','Category','Subcategory','Stock','Low Stock Alert','Cost Price (₦)','Selling Price (₦)','Margin %']
  const data    = rows.map(i => [i.name, i.model||'', i.variant||'', i.category||'', i.subcategory||'', i.stock??0, i.min??0, i.cost??0, i.price??0, calcMargin(i)])
  const csv     = [headers, ...data].map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n')
  const blob    = new Blob([csv], { type: 'text/csv' })
  const url     = URL.createObjectURL(blob)
  const a       = document.createElement('a')
  a.href = url; a.download = 'inventory.csv'; a.click()
  URL.revokeObjectURL(url)
}

// ── Factory Returns Logic ───────────────────────────────────────
const activeTab = ref('stock')
const factoryReturns = ref([])
const loadingReturns = ref(false)

async function fetchFactoryReturns() {
  loadingReturns.value = true
  try {
    const res = await http.get('/inventory/factory-defects')
    factoryReturns.value = res.data || []
  } catch (e) {
    console.error('Failed to load factory returns', e)
  } finally {
    loadingReturns.value = false
  }
}

async function markFactoryDefectReturned(inventoryId) {
  try {
    await http.post(`/inventory/factory-defects/${inventoryId}/return`)
    toast('success', 'Defects marked as returned.')
    fetchFactoryReturns()
  } catch (e) {
    toast('error', 'Failed to mark as returned.')
  }
}

// ── Categories Management Logic ─────────────────────────────────
const categoryDrawerOpen = ref(false)
const drawerCatSearch = ref('')
const openCatDrawers = ref({})

function openCategoryDrawer() {
  categoryDrawerOpen.value = true
  admin.fetchCategories()
}
function isCatDrawerOpen(catName) {
  return openCatDrawers.value[catName] !== false // Default open like ServicePricesView
}
function toggleCatDrawer(catName) {
  openCatDrawers.value[catName] = !isCatDrawerOpen(catName)
}
const drawerFilteredCategories = computed(() => {
  const q = drawerCatSearch.value.trim().toLowerCase()
  if (!q) return admin.categories || []
  return (admin.categories || []).filter(c =>
    c.category_name.toLowerCase().includes(q) ||
    (c.subcategories || []).some(s => s.name.toLowerCase().includes(q))
  )
})

const categorySearch = ref('')

const filteredCategoryList = computed(() => {
  const q = categorySearch.value.trim().toLowerCase()
  if (!q) return admin.categories || []
  return (admin.categories || []).filter(c =>
    c.category_name.toLowerCase().includes(q) ||
    (c.subcategories || []).some(s => s.name.toLowerCase().includes(q))
  )
})

const renameCatModal = reactive({ open: false, oldName: '', newName: '', loading: false })
const addSubcatModal = reactive({ open: false, category: '', names: '', loading: false })
const renameSubcatModal = reactive({ open: false, category: '', oldName: '', newName: '', loading: false })
const mergeCatModal = reactive({ open: false, sourceCategory: '', targetCategory: '', loading: false })
const newCatModal = reactive({ open: false, name: '', loading: false })
const deleteCatModal = reactive({ open: false, category: '', totalSkus: 0, reassignTo: 'General', loading: false })

function openAddSubcategory(category) {
  addSubcatModal.category = category
  addSubcatModal.names = ''
  addSubcatModal.open = true
}

async function submitAddSubcategory() {
  if (!addSubcatModal.category || !addSubcatModal.names.trim()) return
  addSubcatModal.loading = true
  try {
    await admin.addSubcategory(addSubcatModal.category, addSubcatModal.names.trim())
    openCatDrawers.value[addSubcatModal.category] = true
    addSubcatModal.open = false
  } catch (e) {
    admin.toast('error', e?.response?.data?.message || 'Failed to add subcategory')
  } finally { addSubcatModal.loading = false }
}

function openRenameSubcategory(category, oldName) {
  renameSubcatModal.category = category
  renameSubcatModal.oldName = oldName
  renameSubcatModal.newName = oldName
  renameSubcatModal.open = true
}

async function submitRenameSubcategory() {
  if (!renameSubcatModal.newName.trim() || renameSubcatModal.newName.trim() === renameSubcatModal.oldName) return
  renameSubcatModal.loading = true
  try {
    await admin.renameSubcategory(renameSubcatModal.category, renameSubcatModal.oldName, renameSubcatModal.newName.trim())
    renameSubcatModal.open = false
  } catch (e) {}
  finally { renameSubcatModal.loading = false }
}

function confirmDeleteSubcategory(category, name, totalSkus = 0) {
  admin.showConfirm({
    title: 'Clear Subcategory',
    message: `Remove subcategory "${name}" from ${totalSkus} item${totalSkus === 1 ? '' : 's'} in "${category}"? Items will remain in "${category}" with no subcategory.`,
    confirmLabel: 'Clear Subcategory',
    danger: true,
    onConfirm: async () => {
      try { await admin.deleteSubcategory(category, name) } catch (e) {}
    },
  })
}

function viewSubcategoryProducts(catName, subcatName) {
  admin.invCat = catName
  admin.invSubcat = subcatName
  activeTab.value = 'stock'
  doInvFetch(1)
}

function openRenameCategory(oldName) {
  renameCatModal.oldName = oldName
  renameCatModal.newName = oldName
  renameCatModal.open = true
}

async function submitRenameCategory() {
  if (!renameCatModal.newName || renameCatModal.newName === renameCatModal.oldName) return
  renameCatModal.loading = true
  try {
    await admin.renameCategory(renameCatModal.oldName, renameCatModal.newName.trim())
    renameCatModal.open = false
  } catch (e) {}
  finally { renameCatModal.loading = false }
}

function openMergeCategory(sourceCat = '') {
  mergeCatModal.sourceCategory = sourceCat || (admin.categories[0]?.category_name || '')
  mergeCatModal.targetCategory = admin.categories.find(c => c.category_name !== mergeCatModal.sourceCategory)?.category_name || ''
  mergeCatModal.open = true
}

async function submitMergeCategory() {
  if (!mergeCatModal.sourceCategory || !mergeCatModal.targetCategory) return
  mergeCatModal.loading = true
  try {
    await admin.mergeCategories(mergeCatModal.sourceCategory, mergeCatModal.targetCategory)
    mergeCatModal.open = false
  } catch (e) {}
  finally { mergeCatModal.loading = false }
}

function openNewCategory() {
  newCatModal.name = ''
  newCatModal.open = true
}

async function submitNewCategory() {
  if (!newCatModal.name.trim()) return
  newCatModal.loading = true
  try {
    const catName = newCatModal.name.trim()
    await admin.createCategory(catName)
    openCatDrawers.value[catName] = true
    newCatModal.open = false
  } catch (e) {
    admin.toast('error', e?.response?.data?.message || 'Failed to create category')
  }
  finally { newCatModal.loading = false }
}

function openDeleteCategory(category, totalSkus = 0) {
  deleteCatModal.category = category
  deleteCatModal.totalSkus = totalSkus
  deleteCatModal.reassignTo = 'General'
  deleteCatModal.open = true
}

async function submitDeleteCategory() {
  deleteCatModal.loading = true
  try {
    await admin.deleteCategory(deleteCatModal.category, deleteCatModal.reassignTo)
    deleteCatModal.open = false
  } catch (e) {}
  finally { deleteCatModal.loading = false }
}

function viewCategoryProducts(catName) {
  admin.invCat = catName
  admin.invSubcat = 'all'
  activeTab.value = 'stock'
  doInvFetch(1)
}

// ── Lifecycle & Tab Watchers ────────────────────────────────────
onMounted(() => {
  admin.fetchCategories()
})

watch(activeTab, (newTab) => {
  if (newTab === 'returns') {
    fetchFactoryReturns()
  } else if (newTab === 'categories') {
    admin.fetchCategories()
  }
})

</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg) } }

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

@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
</style>
