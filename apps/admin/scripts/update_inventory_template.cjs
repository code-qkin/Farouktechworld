const fs = require('fs');
const path = require('path');

const filePath = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin/StoreInventoryView.vue';
let content = fs.readFileSync(filePath, 'utf-8');

// 1. Add import for SideDrawer
const scriptSetupRegex = /<script setup>([\s\S]*?)import { ref, computed, reactive, onMounted, watch } from 'vue'/;
content = content.replace(scriptSetupRegex, "<script setup>$1import SideDrawer from '../../components/SideDrawer.vue'\nimport { ref, computed, reactive, onMounted, watch } from 'vue'");

// 2. Replace Add Item Modal
const addModalRegex = /<!-- ── ADD ITEM MODAL ─────────────────────────────────────────────────────── -->[\s\S]*?<!-- ── EDIT ITEM MODAL ────────────────────────────────────────────────────── -->/;

const newAddDrawer = `<!-- ── ADD ITEM DRAWER ─────────────────────────────────────────────────────── -->
    <SideDrawer v-model="addModal.open" title="Add Inventory Item" subtitle="Create new items individually or in bulk" width="560px">
      <!-- Mode tabs -->
      <div style="display:flex;gap:0;background:#F1F5F9;border-radius:12px;padding:4px;margin-bottom:24px">
        <button v-for="m in ['Single','Bulk']" :key="m" @click="addModal.mode = m"
          :style="addModal.mode === m
            ? 'background:#fff;color:#7C3AED;box-shadow:0 1px 4px rgba(0,0,0,0.1)'
            : 'background:transparent;color:#64748B'"
          style="flex:1;border:none;border-radius:9px;padding:10px;font-size:13px;font-weight:700;cursor:pointer;transition:all 0.15s">
          {{ m }} Item{{ m === 'Bulk' ? 's' : '' }}
        </button>
      </div>

      <!-- ─── SINGLE MODE ─────────────────────────────────────────────────── -->
      <div v-if="addModal.mode === 'Single'">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <div style="grid-column:1/-1">
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Item Name *</label>
            <input v-model="singleForm.name" placeholder="e.g. OLED Screen"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Model</label>
            <input v-model="singleForm.model" placeholder="e.g. iPhone 14 Pro"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Color / Variant</label>
            <input v-model="singleForm.variant" placeholder="e.g. Black, 256GB"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Category</label>
            <select v-model="singleForm.category"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;background:#fff;box-sizing:border-box">
              <option value="">— Select —</option>
              <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
            </select>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Quantity *</label>
            <input v-model.number="singleForm.quantity" type="number" min="0"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Low Stock Alert</label>
            <input v-model.number="singleForm.low_stock_threshold" type="number" min="0"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Cost Price (₦) *</label>
            <input v-model.number="singleForm.cost_price" type="number" min="0"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Selling Price (₦) *</label>
            <input v-model.number="singleForm.selling_price" type="number" min="0"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div v-if="singleForm.cost_price && singleForm.selling_price" style="grid-column:1/-1;background:#F8FAFC;border-radius:10px;padding:14px;display:flex;gap:24px">
            <div>
              <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase">Margin</div>
              <div :style="marginColor(singleMarginPct)" style="font-size:18px;font-weight:800">{{ singleMarginPct }}%</div>
            </div>
            <div>
              <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase">Profit / unit</div>
              <div style="font-size:18px;font-weight:800;color:#16A34A">{{ admin.money(singleForm.selling_price - singleForm.cost_price) }}</div>
            </div>
          </div>
        </div>
        <div style="margin-top:24px;">
          <button @click="saveSingle" :disabled="addModal.loading || !singleForm.name"
            :style="{ width:'100%', background:'#7C3AED', color:'#fff', border:'none', borderRadius:'10px', padding:'12px', fontSize:'14px', fontWeight:'700', cursor: addModal.loading || !singleForm.name ? 'not-allowed' : 'pointer', opacity: addModal.loading || !singleForm.name ? 0.6 : 1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }">
            <span v-if="addModal.loading" style="width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Add Item
          </button>
        </div>
      </div>

      <!-- ─── BULK MODE ───────────────────────────────────────────────────── -->
      <div v-if="addModal.mode === 'Bulk'">
        <!-- Device type -->
        <div style="margin-bottom:20px">
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:8px">Device Type</label>
          <div style="display:flex;gap:8px">
            <button v-for="dt in ['iPhone','iPad','Samsung']" :key="dt"
              @click="bulk.deviceType = dt; bulk.modelStart = ''; bulk.modelEnd = ''"
              :style="bulk.deviceType === dt ? 'background:#7C3AED;color:#fff;border-color:#7C3AED' : 'background:#fff;color:#475569;border-color:#E2E8F0'"
              style="flex:1;border:1.5px solid;border-radius:10px;padding:9px;font-size:13px;font-weight:700;cursor:pointer">{{ dt }}</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <div style="grid-column:1/-1">
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Part Name *</label>
            <input v-model="bulk.name" placeholder="e.g. Battery, OLED Screen"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Category</label>
            <select v-model="bulk.category"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;background:#fff;box-sizing:border-box">
              <option value="">— Select —</option>
              <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
            </select>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Colors <span style="font-weight:400;color:#94A3B8">(comma-sep)</span></label>
            <input v-model="bulk.colors" placeholder="e.g. Black, White"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Model From</label>
            <select v-model="bulk.modelStart"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;background:#fff;box-sizing:border-box">
              <option value="">— Start —</option>
              <option v-for="m in bulkModels" :key="m">{{ m }}</option>
            </select>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Model To</label>
            <select v-model="bulk.modelEnd"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;background:#fff;box-sizing:border-box">
              <option value="">— End —</option>
              <option v-for="m in bulkModelsEnd" :key="m">{{ m }}</option>
            </select>
          </div>
          <div style="grid-column:1/-1;border-top:1px dashed #E2E8F0;margin:4px 0;"></div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Qty per item</label>
            <input v-model.number="bulk.quantity" type="number" min="1"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <!-- Spacer -->
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Cost Price (₦)</label>
            <input v-model.number="bulk.cost_price" type="number" min="0"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Selling Price (₦)</label>
            <input v-model.number="bulk.selling_price" type="number" min="0"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
        </div>

        <!-- Preview -->
        <div v-if="bulkPreview.length" style="margin-top:20px;background:#F5F3FF;border:1px solid #DDD6FE;border-radius:12px;padding:14px">
          <div style="font-size:12px;font-weight:700;color:#7C3AED;margin-bottom:10px">Preview — {{ bulkPreview.length }} items will be created</div>
          <div style="max-height:160px;overflow-y:auto;display:flex;flex-wrap:wrap;gap:6px;padding-right:4px;">
            <span v-for="p in bulkPreview" :key="p"
              style="font-size:11px;background:#EDE9FE;color:#5B21B6;padding:4px 8px;border-radius:6px;font-weight:600">{{ p }}</span>
          </div>
        </div>
        <div v-else-if="bulk.name && bulk.modelStart" style="margin-top:20px;background:#FEF9C3;border-radius:10px;padding:12px 14px;font-size:13px;color:#854D0E">
          Select Model To to see preview
        </div>

        <div style="margin-top:24px;">
          <button @click="saveBulk" :disabled="addModal.loading || !bulkPreview.length"
            :style="{ width:'100%', background:'#7C3AED', color:'#fff', border:'none', borderRadius:'10px', padding:'12px', fontSize:'14px', fontWeight:'700', cursor: addModal.loading || !bulkPreview.length ? 'not-allowed' : 'pointer', opacity: addModal.loading || !bulkPreview.length ? 0.6 : 1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }">
            <span v-if="addModal.loading" style="width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Add {{ bulkPreview.length }} Items
          </button>
        </div>
      </div>
    </SideDrawer>
    <!-- ── EDIT ITEM MODAL ────────────────────────────────────────────────────── -->`;
content = content.replace(addModalRegex, newAddDrawer);

// 3. Replace Edit Item Modal
const editModalRegex = /<!-- ── EDIT ITEM MODAL ────────────────────────────────────────────────────── -->[\s\S]*?<!-- ── BATCH EDIT MODAL/;
const newEditDrawer = `<!-- ── EDIT ITEM DRAWER ────────────────────────────────────────────────────── -->
    <SideDrawer v-model="editModal.open" title="Edit Item" subtitle="Modify item properties" width="480px">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        <div style="grid-column:1/-1">
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Item Name *</label>
          <input v-model="editForm.name" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Model</label>
          <input v-model="editForm.model" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Color / Variant</label>
          <input v-model="editForm.variant" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Category</label>
          <select v-model="editForm.category" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;background:#fff;box-sizing:border-box">
            <option value="">— Select —</option>
            <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
          </select>
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Quantity *</label>
          <input v-model.number="editForm.quantity" type="number" min="0" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Low Stock Alert</label>
          <input v-model.number="editForm.low_stock_threshold" type="number" min="0" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Cost Price (₦) *</label>
          <input v-model.number="editForm.cost_price" type="number" min="0" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Selling Price (₦) *</label>
          <input v-model.number="editForm.selling_price" type="number" min="0" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>
        <div v-if="editForm.cost_price && editForm.selling_price" style="grid-column:1/-1;background:#F8FAFC;border-radius:10px;padding:14px;display:flex;gap:24px">
          <div>
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase">Margin</div>
            <div :style="marginColor(editMarginPct)" style="font-size:18px;font-weight:800">{{ editMarginPct }}%</div>
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase">Profit / unit</div>
            <div style="font-size:18px;font-weight:800;color:#16A34A">{{ admin.money(editForm.selling_price - editForm.cost_price) }}</div>
          </div>
        </div>
      </div>
      <div style="margin-top:24px;">
        <button @click="saveEdit" :disabled="editModal.loading || !editForm.name"
          :style="{ width:'100%', background:'#7C3AED', color:'#fff', border:'none', borderRadius:'10px', padding:'12px', fontSize:'14px', fontWeight:'700', cursor: editModal.loading || !editForm.name ? 'not-allowed' : 'pointer', opacity: editModal.loading || !editForm.name ? 0.6 : 1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }">
          <span v-if="editModal.loading" style="width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
          Save Changes
        </button>
      </div>
    </SideDrawer>
    <!-- ── BATCH EDIT MODAL`;
content = content.replace(editModalRegex, newEditDrawer);

// 4. Replace Batch Edit Modal
const batchEditRegex = /<!-- ── BATCH EDIT MODAL \(edit selected\) ──────────────────────────────────── -->[\s\S]*?<!-- ── RESTOCK MODAL/;
const newBatchEditDrawer = `<!-- ── BATCH EDIT DRAWER ──────────────────────────────────── -->
    <SideDrawer v-model="batchEditOpen" :title="\`Edit \${batchEditRows.length} Items\`" subtitle="Changes sent in one request" width="800px">
      <div style="background:#FEF2F2;border-left:4px solid #EF4444;padding:12px 16px;margin-bottom:20px;border-radius:0 8px 8px 0;font-size:12px;color:#991B1B">
        Leave fields completely blank if you do not want to change them. Entering a value (even 0) will override the current value for ALL selected items.
      </div>
      
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Category</label>
          <select v-model="batchForm.category" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;background:#fff;box-sizing:border-box">
            <option value="">— Unchanged —</option>
            <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
          </select>
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Color / Variant</label>
          <input v-model="batchForm.variant" placeholder="— Unchanged —" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Low Stock Alert</label>
          <input v-model="batchForm.low_stock_threshold" placeholder="— Unchanged —" type="number" min="0" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Cost Price (₦)</label>
          <input v-model="batchForm.cost_price" placeholder="— Unchanged —" type="number" min="0" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Selling Price (₦)</label>
          <input v-model="batchForm.selling_price" placeholder="— Unchanged —" type="number" min="0" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>
      </div>
      
      <div style="margin-top:24px;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden">
        <div style="background:#F8FAFC;padding:10px 14px;font-size:12px;font-weight:700;color:#475569;border-bottom:1px solid #E2E8F0">Items to be updated</div>
        <div style="max-height:200px;overflow-y:auto;background:#fff">
          <div v-for="id in batchEditRows" :key="id" style="padding:8px 14px;font-size:12px;border-bottom:1px solid #F1F5F9;display:flex;justify-content:space-between">
            <span style="font-weight:600">{{ admin.inventory.find(i=>i.id===id)?.name }}</span>
            <span style="color:#64748B">{{ admin.inventory.find(i=>i.id===id)?.model || '—' }}</span>
          </div>
        </div>
      </div>
      
      <div style="margin-top:24px;">
        <button @click="saveBatchEdit" :disabled="batchEditLoading"
          :style="{ width:'100%', background:'#7C3AED', color:'#fff', border:'none', borderRadius:'10px', padding:'12px', fontSize:'14px', fontWeight:'700', cursor: batchEditLoading ? 'not-allowed' : 'pointer', opacity: batchEditLoading ? 0.6 : 1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }">
          <span v-if="batchEditLoading" style="width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
          Apply Updates
        </button>
      </div>
    </SideDrawer>
    <!-- ── RESTOCK MODAL`;
content = content.replace(batchEditRegex, newBatchEditDrawer);

// 5. Replace Restock Modal
const restockModalRegex = /<!-- ── RESTOCK MODAL ─────────────────────────────────────────────────────── -->[\s\S]*?<\/template>/;
const newRestockDrawer = `<!-- ── RESTOCK DRAWER ─────────────────────────────────────────────────────── -->
    <SideDrawer v-model="restockModal.open" title="Quick Restock" :subtitle="(restockModal.item?.name || '') + ' ' + (restockModal.item?.model ? '— ' + restockModal.item.model : '')" width="400px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px;background:#F8FAFC;border-radius:12px;padding:20px;">
        <div style="text-align:center;flex:1">
          <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:6px">Current</div>
          <div style="font-size:28px;font-weight:900;color:#0F172A">{{ restockModal.item?.stock ?? 0 }}</div>
        </div>
        <div style="color:#CBD5E1;font-size:24px">→</div>
        <div style="text-align:center;flex:1">
          <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:6px">New Stock</div>
          <div style="font-size:28px;font-weight:900;color:#16A34A">{{ (restockModal.item?.stock ?? 0) + (Number(restockModal.qty) || 0) }}</div>
        </div>
      </div>
      <div>
        <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:8px">Quantity to Add</label>
        <input v-model.number="restockModal.qty" type="number" min="1"
          style="width:100%;border:2px solid #7C3AED;border-radius:10px;padding:14px;font-size:18px;font-weight:800;color:#7C3AED;outline:none;text-align:center;box-sizing:border-box" />
      </div>
      <div style="margin-top:32px;">
        <button @click="submitRestock" :disabled="restockModal.loading || !restockModal.qty || restockModal.qty < 1"
          :style="{ width:'100%', background:'#16A34A', color:'#fff', border:'none', borderRadius:'10px', padding:'14px', fontSize:'15px', fontWeight:'700', cursor: restockModal.loading ? 'not-allowed' : 'pointer', opacity: restockModal.loading ? 0.6 : 1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }">
          <span v-if="restockModal.loading" style="width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
          Confirm Restock
        </button>
      </div>
    </SideDrawer>

  </div>
</template>`;
content = content.replace(restockModalRegex, newRestockDrawer);

fs.writeFileSync(filePath, content);
console.log('StoreInventoryView updated to use SideDrawer');
