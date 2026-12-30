<template>
  <div style="min-height:100vh;background:#F8FAFC;font-family:'Inter',system-ui,sans-serif;padding-bottom:80px">

    <!-- Toast -->
    <Teleport to="body">
      <div v-if="toast.msg" :key="toast.key"
        :style="`position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:9999;background:${toast.type==='success'?'#16A34A':'#DC2626'};color:#fff;padding:10px 20px;border-radius:10px;font-size:13px;font-weight:600;box-shadow:0 10px 25px -5px rgba(0,0,0,0.2);display:flex;align-items:center;gap:8px`">
        {{ toast.msg }}
      </div>
    </Teleport>

    <!-- Confirm Modal -->
    <Teleport to="body">
      <div v-if="confirm.open" @click.self="confirm.open=false"
        style="position:fixed;inset:0;background:rgba(15,23,42,0.5);backdrop-filter:blur(3px);z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px">
        <div style="background:#fff;border-radius:16px;padding:24px;max-width:400px;width:100%;box-shadow:0 20px 40px -15px rgba(0,0,0,0.25)">
          <div style="font-size:16px;font-weight:700;color:#0F172A;margin-bottom:8px">{{ confirm.title }}</div>
          <div style="font-size:13.5px;color:#64748B;line-height:1.5;margin-bottom:20px">{{ confirm.message }}</div>
          <div style="display:flex;justify-content:flex-end;gap:8px">
            <button @click="confirm.open=false" style="padding:8px 16px;border-radius:9px;border:1px solid #E2E8F0;background:#fff;font-size:13px;font-weight:600;color:#64748B;cursor:pointer">Cancel</button>
            <button @click="confirm.action(); confirm.open=false" style="padding:8px 16px;border-radius:9px;border:none;background:#DC2626;font-size:13px;font-weight:600;color:#fff;cursor:pointer">Delete</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ── MANAGE SERVICES DRAWER (DIRECT SERVICE & MODEL LISTINGS) ─────────── -->
    <SideDrawer v-model="serviceDrawerOpen" title="Manage Repair Services" subtitle="Configure services, supported device models & per-model prices" width="620px">
      
      <!-- Top Actions in Drawer -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;gap:10px">
        <div style="position:relative;flex:1">
          <Search :size="13" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none" />
          <input v-model="drawerSearch" placeholder="Filter services in list…"
            style="width:100%;border:1px solid #E2E8F0;border-radius:8px;padding:7px 10px 7px 30px;font-size:12.5px;outline:none;box-sizing:border-box" />
        </div>
        <button @click="openNewServiceModal"
          style="background:#7C3AED;color:#fff;border:none;border-radius:8px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:5px;white-space:nowrap">
          <Plus :size="14" /> New Service
        </button>
      </div>

      <div style="display:flex;flex-direction:column;gap:12px">
        
        <div v-for="svc in drawerFilteredServices" :key="svc.id"
          style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.03)">
          
          <!-- Service Card Header -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:#F8FAFC;border-bottom:1px solid #E2E8F0">
            <div style="display:flex;align-items:center;gap:8px;cursor:pointer;flex:1" @click="toggleSvcDrawer(svc.id)">
              <component :is="isSvcDrawerOpen(svc.id) ? ChevronDown : ChevronRight" :size="16" style="color:#64748B" />
              <div>
                <div style="font-size:14px;font-weight:800;color:#0F172A">{{ svc.name }}</div>
                <div style="font-size:11.5px;color:#64748B;margin-top:1px">
                  {{ (svc.price_rules || []).length }} supported model price rules · Base: <strong>{{ admin.money(svc.price) }}</strong>
                </div>
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:6px">
              <button @click="openAddModelPriceForSvc(svc)"
                style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:7px;padding:5px 9px;font-size:11px;font-weight:700;color:#16A34A;cursor:pointer;display:flex;align-items:center;gap:3px"
                title="Add supported model and price">
                <Plus :size="12" /> Add Model
              </button>
              <button @click="openEditService(svc)"
                style="background:#fff;border:1px solid #E2E8F0;border-radius:7px;padding:5px 8px;font-size:11px;font-weight:600;color:#475569;cursor:pointer"
                title="Edit service details">
                <Pencil :size="11" />
              </button>
              <button @click="askDeleteService(svc)"
                style="background:#FEF2F2;border:1px solid #FECACA;border-radius:7px;padding:5px 8px;font-size:11px;font-weight:600;color:#DC2626;cursor:pointer"
                title="Delete service">
                <Trash2 :size="11" />
              </button>
            </div>
          </div>

          <!-- Expanded Model Prices Table -->
          <div v-if="isSvcDrawerOpen(svc.id)" style="padding:12px;background:#FAFAFA">
            
            <div v-if="svc.price_rules && svc.price_rules.length" style="max-height:260px;overflow-y:auto;border:1px solid #E2E8F0;border-radius:8px;background:#fff">
              <table style="width:100%;border-collapse:collapse;font-size:12px">
                <thead>
                  <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;position:sticky;top:0">
                    <th style="padding:7px 12px;text-align:left;font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase">Supported Model</th>
                    <th style="padding:7px 12px;text-align:right;font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase">Repair Price (₦)</th>
                    <th style="padding:7px 12px;text-align:right;font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;width:60px"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="rule in svc.price_rules" :key="rule.id" style="border-bottom:1px solid #F1F5F9">
                    <td style="padding:7px 12px;font-weight:600;color:#1E293B">{{ rule.model_pattern }}</td>
                    
                    <td style="padding:7px 12px;text-align:right">
                      <template v-if="editingKey===`${svc.id}-${rule.id}`">
                        <input v-model.number="editPrice" type="number" min="0" ref="editInputRef"
                          @keydown.enter="saveDrawerEdit(rule, svc)"
                          @keydown.esc="editingKey=null"
                          style="width:80px;border:1.5px solid #7C3AED;border-radius:6px;padding:2px 5px;font-size:12px;font-weight:700;text-align:right;outline:none" />
                      </template>
                      <span v-else @click="startDrawerEdit(rule, svc)"
                        style="cursor:pointer;font-weight:700;font-family:monospace;color:#0F172A;border-bottom:1px dashed #CBD5E1;padding:1px 4px">
                        {{ admin.money(rule.price) }}
                      </span>
                    </td>

                    <td style="padding:7px 12px;text-align:right">
                      <template v-if="editingKey===`${svc.id}-${rule.id}`">
                        <button @click="saveDrawerEdit(rule, svc)" style="background:none;border:none;color:#16A34A;cursor:pointer;padding:2px"><Save :size="13" /></button>
                      </template>
                      <template v-else>
                        <button @click="deleteRule(rule.id)" style="background:none;border:none;color:#94A3B8;cursor:pointer;padding:2px" title="Delete model rule">
                          <Trash2 :size="13" />
                        </button>
                      </template>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div v-else style="padding:14px;text-align:center;color:#94A3B8;font-size:12px;background:#F8FAFC;border-radius:8px;border:1px dashed #E2E8F0">
              No model rules attached yet. Click "+ Add Model" to set model prices.
            </div>

          </div>

        </div>

        <div v-if="!drawerFilteredServices.length" style="padding:40px 20px;text-align:center;color:#94A3B8;font-size:13px">
          No services match "{{ drawerSearch }}".
        </div>

      </div>

    </SideDrawer>

    <!-- ── NEW / EDIT SERVICE MODAL ─────────────────────────────────────────── -->
    <Teleport to="body">
      <div v-if="svcModal.open" @click.self="svcModal.open = false"
        style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:9995;display:flex;align-items:center;justify-content:center;padding:16px">
        <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:400px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
            <div>
              <div style="font-size:16px;font-weight:800;color:#0F172A">{{ svcModal.isEdit ? 'Edit Service' : 'New Repair Service' }}</div>
              <div style="font-size:12px;color:#64748B;margin-top:2px">e.g. Back Glass Repair, Screen Replacement</div>
            </div>
            <button @click="svcModal.open = false" style="background:none;border:none;color:#94A3B8;cursor:pointer;padding:4px"><X :size="16" /></button>
          </div>

          <form @submit.prevent="submitSvcModal">
            <div style="margin-bottom:14px">
              <label style="font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Service Name *</label>
              <input v-model="svcModal.name" required placeholder="e.g. Laser Back Glass Replacement"
                style="width:100%;border:1.5px solid #7C3AED;border-radius:10px;padding:10px 14px;font-size:13.5px;font-weight:700;color:#0F172A;outline:none;box-sizing:border-box" />
            </div>

            <div style="margin-bottom:14px">
              <label style="font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Default Base Price (₦)</label>
              <input v-model.number="svcModal.price" type="number" min="0" placeholder="e.g. 10000"
                style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 14px;font-size:13.5px;font-weight:700;color:#0F172A;outline:none;box-sizing:border-box" />
            </div>

            <div style="display:flex;gap:10px;margin-top:20px;justify-content:flex-end">
              <button type="button" @click="svcModal.open = false"
                style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer">Cancel</button>
              <button type="submit" :disabled="svcModal.loading || !svcModal.name.trim()"
                :style="{ background:'#7C3AED', color:'#fff', border:'none', borderRadius:'10px', padding:'8px 20px', fontSize:'13px', fontWeight:'700', cursor: svcModal.loading || !svcModal.name.trim() ? 'not-allowed' : 'pointer', opacity: svcModal.loading || !svcModal.name.trim() ? 0.6 : 1, display:'flex', alignItems:'center', gap:'6px' }">
                <span v-if="svcModal.loading" style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
                {{ svcModal.isEdit ? 'Save Changes' : 'Create Service' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- ── ADD PRICE RULE MODAL ──────────────────────────────────────────────── -->
    <Teleport to="body">
      <div v-if="addModal" @click.self="addModal=false"
        style="position:fixed;inset:0;background:rgba(15,23,42,0.5);backdrop-filter:blur(3px);z-index:9990;display:flex;align-items:center;justify-content:center;padding:16px">
        <div style="background:#fff;border-radius:16px;padding:28px;max-width:520px;width:100%;box-shadow:0 25px 50px -12px rgba(0,0,0,0.25);max-height:90vh;overflow-y:auto">
          
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
            <div>
              <div style="font-size:18px;font-weight:700;color:#0F172A">Add Model Repair Price</div>
              <div style="font-size:12.5px;color:#64748B;margin-top:2px">Set repair price for a single model or model range</div>
            </div>
            <button @click="addModal=false" style="background:none;border:none;color:#94A3B8;cursor:pointer;padding:4px"><X :size="18" /></button>
          </div>

          <form @submit.prevent="submitAdd">

            <!-- Service Selection -->
            <div style="margin-bottom:14px">
              <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px">Repair Service</label>
              <input v-model="addForm.serviceName" list="svc-options" required placeholder="e.g. Back Glass Repair or Screen Replacement"
                style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:9px 12px;font-size:13px;outline:none;box-sizing:border-box;font-family:inherit" />
              <datalist id="svc-options">
                <option v-for="s in admin.services" :key="s.id" :value="s.name" />
              </datalist>
            </div>

            <!-- Device Type -->
            <div style="margin-bottom:14px">
              <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px">Device Type</label>
              <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">
                <button v-for="dt in ['iPhone','iPad','Watch','Samsung']" :key="dt" type="button"
                  @click="addForm.deviceType = dt; onDeviceTypeChange()"
                  :style="`padding:8px 4px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;border:1.5px solid ${addForm.deviceType===dt?'#7C3AED':'#E2E8F0'};background:${addForm.deviceType===dt?'#F5F3FF':'#fff'};color:${addForm.deviceType===dt?'#7C3AED':'#64748B'}`">
                  <component :is="dtIcon(dt)" :size="14" />
                  {{ dt }}
                </button>
              </div>
            </div>

            <!-- Single vs Range Tab -->
            <div style="margin-bottom:14px">
              <div style="display:flex;border:1px solid #E2E8F0;border-radius:9px;padding:3px;background:#F8FAFC">
                <button type="button" @click="addForm.tab='single'"
                  :style="`flex:1;padding:6px;border-radius:7px;font-size:12px;font-weight:700;border:none;cursor:pointer;background:${addForm.tab==='single'?'#fff':'transparent'};color:${addForm.tab==='single'?'#0F172A':'#64748B'};box-shadow:${addForm.tab==='single'?'0 1px 3px rgba(0,0,0,0.1)':'none'}`">
                  Single Model
                </button>
                <button type="button" @click="addForm.tab='range'"
                  :style="`flex:1;padding:6px;border-radius:7px;font-size:12px;font-weight:700;border:none;cursor:pointer;background:${addForm.tab==='range'?'#fff':'transparent'};color:${addForm.tab==='range'?'#0F172A':'#64748B'};box-shadow:${addForm.tab==='range'?'0 1px 3px rgba(0,0,0,0.1)':'none'}`">
                  Model Range
                </button>
              </div>
            </div>

            <!-- Single Model -->
            <div v-if="addForm.tab==='single'" style="margin-bottom:14px">
              <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px">Select Model</label>
              <select v-model="addForm.model" required
                style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:9px 12px;font-size:13px;outline:none;background:#fff;box-sizing:border-box;font-family:inherit">
                <option value="" disabled>Select a model…</option>
                <option v-for="m in currentModelOptions" :key="m" :value="m">{{ m }}</option>
              </select>
            </div>

            <!-- Range -->
            <div v-else style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
              <div>
                <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px">From Model</label>
                <select v-model="addForm.startModel"
                  style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:9px 12px;font-size:13px;outline:none;background:#fff;box-sizing:border-box;font-family:inherit">
                  <option v-for="m in currentModelOptions" :key="m" :value="m">{{ m }}</option>
                </select>
              </div>
              <div>
                <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px">To Model</label>
                <select v-model="addForm.endModel"
                  style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:9px 12px;font-size:13px;outline:none;background:#fff;box-sizing:border-box;font-family:inherit">
                  <option v-for="m in currentModelOptions" :key="m" :value="m">{{ m }}</option>
                </select>
              </div>
            </div>

            <!-- Price Input -->
            <div style="margin-bottom:20px">
              <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px">Price (₦)</label>
              <input v-model.number="addForm.price" type="number" min="0" required placeholder="e.g. 15000"
                style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:9px 12px;font-size:13px;outline:none;box-sizing:border-box;font-family:inherit" />
            </div>

            <!-- Actions -->
            <div style="display:flex;justify-content:flex-end;gap:8px">
              <button type="button" @click="addModal=false" style="padding:9px 18px;border-radius:9px;border:1px solid #E2E8F0;background:#fff;font-size:13px;font-weight:600;color:#64748B;cursor:pointer">Cancel</button>
              <button type="submit" :disabled="addLoading" style="padding:9px 20px;border-radius:9px;border:none;background:#7C3AED;font-size:13px;font-weight:700;color:#fff;cursor:pointer;display:flex;align-items:center;gap:6px">
                <Loader2 v-if="addLoading" :size="14" class="spin" />
                <span>Save Price Rule</span>
              </button>
            </div>

          </form>

        </div>
      </div>
    </Teleport>

    <!-- Header bar -->
    <div style="background:#fff;border-bottom:1px solid #E2E8F0;padding:20px;margin-bottom:24px">
      <div style="max-width:1200px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <div>
          <div style="font-size:20px;font-weight:700;color:#0F172A;display:flex;align-items:center;gap:8px">
            <Wrench :size="22" style="color:#7C3AED" />
            <span>Service Prices Management</span>
          </div>
          <div style="font-size:13px;color:#64748B;margin-top:2px">Manage repair prices per device model. (Service warranty configured in <RouterLink to="/admin/service-warranty" style="color:#7C3AED;text-decoration:underline">Warranty Settings</RouterLink>).</div>
        </div>

        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <MoneyToggleBtn />
          <button @click="serviceDrawerOpen = true"
            style="background:#F5F3FF;color:#7C3AED;border:1px solid #DDD6FE;padding:9px 16px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px">
            <Wrench :size="16" />
            <span>Manage Services ({{ admin.services.length }})</span>
          </button>

          <button @click="openAddModal" style="background:#7C3AED;color:#fff;border:none;padding:9px 16px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px">
            <Plus :size="16" />
            <span>Add Price Rule</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Main Container -->
    <div v-if="loading" style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:500px;gap:12px;">
      <LoaderCircle :size="32" style="color:#7C3AED;animation:spin 1s linear infinite;" />
      <span style="font-size:13px;font-weight:600;color:#64748B;">Loading service prices...</span>
    </div>

    <div v-else style="padding:20px;max-width:1200px;margin:0 auto">

      <!-- Filter Bar -->
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:10px 14px;margin-bottom:14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">

        <div style="position:relative;flex:1;min-width:200px">
          <Search :size="14" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none" />
          <input v-model="search" placeholder="Search device model (e.g. iPhone 13 Pro Max) or service…"
            style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:8px 10px 8px 30px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box;font-family:inherit" />
        </div>

        <!-- Device filter -->
        <div style="position:relative;min-width:140px">
          <select v-model="filterDevice" style="width:100%;padding:8px 28px 8px 12px;border:1px solid #E2E8F0;border-radius:9px;font-size:13px;font-weight:600;color:#374151;outline:none;background:#FAFAFA;appearance:none;cursor:pointer;font-family:inherit">
            <option value="All">All Devices</option>
            <option value="iPhone">iPhone</option>
            <option value="iPad">iPad</option>
            <option value="Watch">Watch</option>
            <option value="Samsung">Samsung</option>
          </select>
          <ChevronDown :size="12" style="position:absolute;right:9px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none" />
        </div>

        <!-- Service filter -->
        <div style="position:relative;min-width:200px">
          <select v-model="filterSvc" style="width:100%;padding:8px 28px 8px 12px;border:1px solid #E2E8F0;border-radius:9px;font-size:13px;font-weight:600;color:#374151;outline:none;background:#FAFAFA;appearance:none;cursor:pointer;font-family:inherit">
            <option value="All">All Services</option>
            <option v-for="s in admin.services" :key="s.id" :value="s.name">{{ s.name }}</option>
          </select>
          <ChevronDown :size="12" style="position:absolute;right:9px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none" />
        </div>

      </div>

      <!-- Table -->
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;box-shadow:0 1px 3px rgba(15,23,42,0.04)">

        <div v-if="!admin.services.length" style="padding:60px 20px;text-align:center;color:#94A3B8;font-size:14px">
          <Wrench :size="32" style="color:#E2E8F0;display:block;margin:0 auto 10px" />
          No services yet. Add one above.
        </div>

        <template v-else>
          <div style="overflow-x:auto">
            <table style="width:100%;border-collapse:collapse;font-size:13px">
              <thead>
                <tr style="background:#F8FAFC;border-bottom:2px solid #E2E8F0">
                  <th style="padding:11px 16px;text-align:left;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;width:42px">Type</th>
                  <th style="padding:11px 16px;text-align:left;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em">Service Name</th>
                  <th style="padding:11px 16px;text-align:left;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em">Supported Device Model</th>
                  <th style="padding:11px 16px;text-align:right;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em">Price (₦)</th>
                  <th style="padding:11px 16px;text-align:right;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;width:90px">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in currentPage_rows" :key="row._key"
                  style="border-bottom:1px solid #F1F5F9"
                  @mouseenter="e=>e.currentTarget.style.background='#FAFAFF'"
                  @mouseleave="e=>e.currentTarget.style.background=''">

                  <td style="padding:10px 16px;color:#94A3B8">
                    <component :is="dtIcon(row.deviceType)" :size="15" />
                  </td>

                  <td style="padding:10px 16px;font-weight:600;color:#0F172A">{{ row.serviceName }}</td>

                  <td style="padding:10px 16px;font-weight:700;color:#374151">
                    <span v-if="row.isBase" style="font-size:11px;color:#94A3B8;font-style:italic;font-weight:500">{{ row.model }}</span>
                    <span v-else>{{ row.model }}</span>
                  </td>

                  <!-- Price Column -->
                  <td style="padding:10px 16px;text-align:right">
                    <template v-if="editingKey===row._key">
                      <input v-model.number="editPrice" type="number" min="0" ref="editInputRef"
                        @keydown.enter="saveEdit(row)"
                        @keydown.esc="editingKey=null"
                        style="width:90px;border:2px solid #7C3AED;border-radius:7px;padding:4px 8px;font-size:13px;font-weight:700;font-family:monospace;text-align:right;outline:none;color:#0F172A" />
                    </template>
                    <span v-else @click="startEdit(row)"
                      style="cursor:pointer;font-weight:700;font-family:monospace;color:#0F172A;padding:3px 5px;border-radius:5px;border-bottom:1.5px dashed #CBD5E1">
                      {{ admin.money(row.price) }}
                    </span>
                  </td>

                  <td style="padding:10px 16px;text-align:right">
                    <div style="display:flex;align-items:center;justify-content:flex-end;gap:4px">
                      <template v-if="editingKey===row._key">
                        <button @click="saveEdit(row)" :disabled="savingEdit"
                          style="background:#F0FDF4;color:#16A34A;border:none;padding:5px 8px;border-radius:7px;cursor:pointer;display:flex;align-items:center">
                          <Loader2 v-if="savingEdit" :size="13" class="spin" />
                          <Save v-else :size="13" />
                        </button>
                        <button @click="editingKey=null"
                          style="background:#F1F5F9;color:#64748B;border:none;padding:5px 8px;border-radius:7px;cursor:pointer;display:flex;align-items:center">
                          <X :size="13" />
                        </button>
                      </template>
                      <template v-else>
                        <button @click="startEdit(row)"
                          style="background:#EFF6FF;color:#2563EB;border:none;padding:5px 8px;border-radius:7px;cursor:pointer;display:flex;align-items:center" title="Edit price">
                          <NairaIcon :size="13" />
                        </button>
                        <button @click="askDelete(row)"
                          style="background:#FEF2F2;color:#DC2626;border:none;padding:5px 8px;border-radius:7px;cursor:pointer;display:flex;align-items:center" title="Delete">
                          <Trash2 :size="13" />
                        </button>
                      </template>
                    </div>
                  </td>
                </tr>

                <tr v-if="!currentPage_rows.length">
                  <td colspan="5" style="padding:40px 20px;text-align:center;color:#94A3B8;font-size:13px">No repair prices found.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div v-if="filtered_rows.length > 0" style="background:#F8FAFC;border-top:1px solid #E2E8F0;padding:11px 18px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
            <span style="font-size:12px;color:#64748B">
              Showing <strong>{{ pageStart + 1 }}</strong>–<strong>{{ Math.min(pageEnd, filtered_rows.length) }}</strong> of <strong>{{ filtered_rows.length }}</strong> pricing rules
            </span>
            <div style="display:flex;align-items:center;gap:6px">
              <button @click="page=Math.max(page-1,1)" :disabled="page===1"
                :style="`padding:5px 8px;border:1px solid #E2E8F0;border-radius:7px;background:#fff;cursor:pointer;display:flex;align-items:center;opacity:${page===1?0.35:1}`">
                <ChevronLeft :size="15" />
              </button>
              <span style="font-size:12px;font-weight:700;background:#fff;border:1px solid #E2E8F0;border-radius:7px;padding:4px 12px;color:#374151">
                {{ page }} / {{ totalPages }}
              </span>
              <button @click="page=Math.min(page+1,totalPages)" :disabled="page===totalPages"
                :style="`padding:5px 8px;border:1px solid #E2E8F0;border-radius:7px;background:#fff;cursor:pointer;display:flex;align-items:center;opacity:${page===totalPages?0.35:1}`">
                <ChevronRight :size="15" />
              </button>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import {
  Wrench, Plus, Search, Save, Trash2, ChevronDown, ChevronRight, ChevronLeft,
  Loader2, LoaderCircle, X, Smartphone, Tablet, Watch as WatchIcon,
  Pencil,
} from 'lucide-vue-next'
import SideDrawer from '../../components/SideDrawer.vue'
import { useAdminStore } from '../../stores/adminStore'
import { ref, computed, onMounted, watch, nextTick, h, reactive } from 'vue'

const admin = useAdminStore()
const loading = ref(true)

onMounted(async () => {
  loading.value = true
  try {
    await admin.fetchServices()
  } finally {
    loading.value = false
  }
})

// ₦ icon
const NairaIcon = {
  props: { size: { default: 16 } },
  render() {
    return h('svg', { width: this.size, height: this.size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [
      h('line', { x1: '3', y1: '8', x2: '21', y2: '8' }),
      h('line', { x1: '3', y1: '16', x2: '21', y2: '16' }),
      h('path', { d: 'M5 20V4l14 16V4' }),
    ])
  }
}

// Manage Services Drawer State
const serviceDrawerOpen = ref(false)
const drawerSearch = ref('')
const openSvcDrawers = ref({})

function isSvcDrawerOpen(svcId) {
  return openSvcDrawers.value[svcId] !== false // Default open
}

function toggleSvcDrawer(svcId) {
  openSvcDrawers.value[svcId] = !isSvcDrawerOpen(svcId)
}

const drawerFilteredServices = computed(() => {
  const q = drawerSearch.value.toLowerCase().trim()
  if (!q) return admin.services
  return admin.services.filter(s => {
    const nameMatch = s.name.toLowerCase().includes(q)
    const modelMatch = (s.price_rules || []).some(r => r.model_pattern.toLowerCase().includes(q))
    return nameMatch || modelMatch
  })
})

// New / Edit Service Modal
const svcModal = reactive({
  open: false,
  isEdit: false,
  svcId: null,
  name: '',
  price: 0,
  loading: false,
})

function openNewServiceModal() {
  svcModal.isEdit = false
  svcModal.svcId = null
  svcModal.name = ''
  svcModal.price = 0
  svcModal.open = true
}

function openEditService(svc) {
  svcModal.isEdit = true
  svcModal.svcId = svc.id
  svcModal.name = svc.name
  svcModal.price = svc.price || 0
  svcModal.open = true
}

async function submitSvcModal() {
  if (!svcModal.name.trim()) return
  svcModal.loading = true
  try {
    const http = (await import('../../api/http')).default
    if (svcModal.isEdit) {
      await http.patch(`/services/${svcModal.svcId}`, {
        name: svcModal.name.trim(),
        price: Number(svcModal.price) || 0,
      })
      showToast('success', `Service "${svcModal.name}" updated`)
    } else {
      await http.post('/services', {
        name: svcModal.name.trim(),
        category: 'General',
        price: Number(svcModal.price) || 0,
      })
      showToast('success', `Service "${svcModal.name}" created`)
    }
    await admin.fetchServices()
    svcModal.open = false
  } catch (err) {
    showToast('error', err.response?.data?.message || 'Failed to save service')
  } finally {
    svcModal.loading = false
  }
}

function askDeleteService(svc) {
  confirm.value = {
    open: true,
    title: 'Delete Service?',
    message: `Are you sure you want to completely delete "${svc.name}" and all of its model price rules?`,
    action: async () => {
      try {
        const http = (await import('../../api/http')).default
        await http.delete(`/services/${svc.id}`)
        await admin.fetchServices()
        showToast('success', `Service "${svc.name}" deleted`)
      } catch {
        showToast('error', 'Failed to delete service')
      }
    }
  }
}

// Model DB
const MODEL_DB = {
  iPhone: [
    'iPhone 6','iPhone 6 Plus','iPhone 6s','iPhone 6s Plus',
    'iPhone 7','iPhone 7 Plus','iPhone 8','iPhone 8 Plus',
    'iPhone X','iPhone XR','iPhone XS','iPhone XS Max',
    'iPhone 11','iPhone 11 Pro','iPhone 11 Pro Max',
    'iPhone 12','iPhone 12 Mini','iPhone 12 Pro','iPhone 12 Pro Max',
    'iPhone 13','iPhone 13 Mini','iPhone 13 Pro','iPhone 13 Pro Max',
    'iPhone 14','iPhone 14 Plus','iPhone 14 Pro','iPhone 14 Pro Max',
    'iPhone 15','iPhone 15 Plus','iPhone 15 Pro','iPhone 15 Pro Max',
    'iPhone 16','iPhone 16 Plus','iPhone 16 Pro','iPhone 16 Pro Max',
    'iPhone SE (1st Gen)','iPhone SE (2020)','iPhone SE (2022)',
  ],
  iPad: [
    'iPad (5th Gen)','iPad (6th Gen)','iPad (7th Gen)','iPad (8th Gen)',
    'iPad (9th Gen)','iPad (10th Gen)',
    'iPad mini (4th Gen)','iPad mini (5th Gen)','iPad mini (6th Gen)',
    'iPad Air (3rd Gen)','iPad Air (4th Gen)','iPad Air (5th Gen)','iPad Air (M2)',
    'iPad Pro 11" (2018)','iPad Pro 11" (2020)','iPad Pro 11" (2021)','iPad Pro 11" (M2)','iPad Pro 11" (M4)',
    'iPad Pro 12.9" (2018)','iPad Pro 12.9" (2020)','iPad Pro 12.9" (2021)','iPad Pro 12.9" (M2)','iPad Pro 12.9" (M4)',
  ],
  Watch: [
    'Series 1','Series 2','Series 3','Series 4','Series 5',
    'Series 6','Series 7','Series 8','Series 9',
    'SE (1st Gen)','SE (2nd Gen)',
    'Ultra','Ultra 2',
  ],
  Samsung: [
    'Samsung S22','Samsung S22+','Samsung S22 Ultra',
    'Samsung S23','Samsung S23+','Samsung S23 Ultra',
    'Samsung S24','Samsung S24+','Samsung S24 Ultra',
    'Samsung A13','Samsung A14','Samsung A33','Samsung A34','Samsung A53','Samsung A54',
  ],
}

function detectDeviceType(model) {
  const m = (model || '').toLowerCase()
  if (m.includes('ipad')) return 'iPad'
  if (m.includes('watch') || /^series|^ultra|^se \(/.test(m)) return 'Watch'
  if (m.includes('samsung')) return 'Samsung'
  return 'iPhone'
}

function dtIcon(type) {
  if (type === 'iPad') return Tablet
  if (type === 'Watch') return WatchIcon
  return Smartphone
}

// Flatten price rules into table rows
const allRows = computed(() => {
  const rows = []
  for (const svc of admin.services) {
    const rules = svc.price_rules || []

    for (const rule of rules) {
      rows.push({
        _key: `${svc.id}-${rule.id}`,
        serviceId: svc.id,
        serviceName: svc.name,
        ruleId: rule.id,
        model: rule.model_pattern,
        price: rule.price,
        deviceType: detectDeviceType(rule.model_pattern),
        isBase: false,
      })
    }
    if (!rules.length) {
      rows.push({
        _key: `${svc.id}-base`,
        serviceId: svc.id,
        serviceName: svc.name,
        ruleId: null,
        model: 'All Models (base price)',
        price: svc.price,
        deviceType: 'iPhone',
        isBase: true,
      })
    }
  }
  return rows
})

// Filters
const search = ref('')
const filterDevice = ref('All')
const filterSvc = ref('All')
const page = ref(1)
const PER_PAGE = 50

watch([search, filterDevice, filterSvc], () => { page.value = 1 })

const filtered_rows = computed(() => {
  const q = search.value.toLowerCase()
  return allRows.value.filter(r => {
    const matchSearch = !q || r.model.toLowerCase().includes(q) || r.serviceName.toLowerCase().includes(q)
    const matchDevice = filterDevice.value === 'All' || r.deviceType === filterDevice.value
    const matchSvc = filterSvc.value === 'All' || r.serviceName === filterSvc.value
    return matchSearch && matchDevice && matchSvc
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered_rows.value.length / PER_PAGE)))
const pageStart = computed(() => (page.value - 1) * PER_PAGE)
const pageEnd = computed(() => pageStart.value + PER_PAGE)
const currentPage_rows = computed(() => filtered_rows.value.slice(pageStart.value, pageEnd.value))

// Toast
const toast = ref({ msg: '', type: '', key: 0 })
function showToast(type, msg) {
  toast.value = { type, msg, key: Date.now() }
  setTimeout(() => { toast.value.msg = '' }, 3000)
}

// Confirm modal
const confirm = ref({ open: false, title: '', message: '', action: null })

// Inline edit
const editingKey = ref(null)
const editPrice = ref(0)
const savingEdit = ref(false)
const editInputRef = ref(null)

function startEdit(row) {
  editingKey.value = row._key
  editPrice.value = row.price
  nextTick(() => {
    const el = Array.isArray(editInputRef.value) ? editInputRef.value[0] : editInputRef.value
    el?.focus()
  })
}

function startDrawerEdit(rule, svc) {
  editingKey.value = `${svc.id}-${rule.id}`
  editPrice.value = rule.price
  nextTick(() => {
    const el = Array.isArray(editInputRef.value) ? editInputRef.value[0] : editInputRef.value
    el?.focus()
  })
}

async function saveEdit(row) {
  if (savingEdit.value) return
  savingEdit.value = true
  try {
    const http = (await import('../../api/http')).default
    if (row.isBase) {
      await http.patch('/services/' + row.serviceId, {
        price: Number(editPrice.value) || 0,
      })
    } else {
      await admin.updateServicePriceRule(row.ruleId, {
        model_pattern: row.model,
        price: Number(editPrice.value) || 0,
      })
    }

    await admin.fetchServices()
    showToast('success', 'Price updated')
    editingKey.value = null
  } catch (err) {
    showToast('error', err.response?.data?.message || 'Failed to update')
  } finally {
    savingEdit.value = false
  }
}

async function saveDrawerEdit(rule, svc) {
  try {
    await admin.updateServicePriceRule(rule.id, {
      model_pattern: rule.model_pattern,
      price: Number(editPrice.value) || 0,
    })
    await admin.fetchServices()
    showToast('success', 'Price updated')
    editingKey.value = null
  } catch (err) {
    showToast('error', err.response?.data?.message || 'Failed to update price')
  }
}

async function deleteRule(ruleId) {
  try {
    await admin.deleteServicePriceRule(ruleId)
    await admin.fetchServices()
    showToast('success', 'Model price rule deleted')
  } catch {
    showToast('error', 'Failed to delete rule')
  }
}

function askDelete(row) {
  confirm.value = {
    open: true,
    title: 'Delete Service Price?',
    message: `Remove "${row.serviceName}" for "${row.model}"?`,
    action: async () => {
      try {
        if (row.isBase) {
          const http = (await import('../../api/http')).default
          await http.delete('/services/' + row.serviceId)
        } else {
          await admin.deleteServicePriceRule(row.ruleId)
        }
        await admin.fetchServices()
        showToast('success', 'Deleted')
      } catch {
        showToast('error', 'Failed to delete')
      }
    }
  }
}

// Add modal
const addModal = ref(false)
const addLoading = ref(false)
const addForm = ref({ deviceType: 'iPhone', serviceName: '', tab: 'single', model: '', startModel: '', endModel: '', price: '' })

const currentModelOptions = computed(() => MODEL_DB[addForm.value.deviceType] || MODEL_DB.iPhone)

function onDeviceTypeChange() {
  const opts = currentModelOptions.value
  addForm.value.model = opts[0] || ''
  addForm.value.startModel = opts[0] || ''
  addForm.value.endModel = opts[opts.length - 1] || ''
}

function openAddModal() {
  const iList = MODEL_DB.iPhone
  addForm.value = {
    deviceType: 'iPhone', serviceName: '', tab: 'single',
    model: iList[0], startModel: iList[0], endModel: iList[iList.length - 1], price: ''
  }
  addModal.value = true
}

function openAddModelPriceForSvc(svc) {
  const iList = MODEL_DB.iPhone
  addForm.value = {
    deviceType: 'iPhone', serviceName: svc.name, tab: 'single',
    model: iList[0], startModel: iList[0], endModel: iList[iList.length - 1], price: svc.price || ''
  }
  addModal.value = true
}

async function submitAdd() {
  if (!addForm.value.serviceName.trim()) {
    showToast('error', 'Enter a service name')
    return
  }
  addLoading.value = true
  try {
    const http = (await import('../../api/http')).default
    let targetSvc = admin.services.find(s => s.name.toLowerCase() === addForm.value.serviceName.trim().toLowerCase())
    if (!targetSvc) {
      const res = await http.post('/services', {
        name: addForm.value.serviceName.trim(),
        category: 'General',
        price: Number(addForm.value.price) || 0,
      })
      targetSvc = res.data.service
    }

    if (addForm.value.tab === 'single') {
      await http.post(`/services/${targetSvc.id}/price-rules`, {
        model_pattern: addForm.value.model,
        price: Number(addForm.value.price) || 0,
      })
    } else {
      const opts = currentModelOptions.value
      const sIdx = opts.indexOf(addForm.value.startModel)
      const eIdx = opts.indexOf(addForm.value.endModel)
      const from = Math.min(sIdx, eIdx)
      const to = Math.max(sIdx, eIdx)
      const selectedModels = opts.slice(from, to + 1)

      // Send all models in 1 single fast batch request
      await http.post(`/services/${targetSvc.id}/price-rules`, {
        models: selectedModels,
        price: Number(addForm.value.price) || 0,
      })
    }

    await admin.fetchServices()
    showToast('success', 'Price rules updated successfully')
    addModal.value = false
  } catch (err) {
    showToast('error', err.response?.data?.message || 'Failed to add price rule')
  } finally {
    addLoading.value = false
  }
}
</script>