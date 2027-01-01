<template>
  <div style="min-height:100vh;background:#F4EFE8;font-family:'DM Sans',system-ui,sans-serif;">

    <!-- Sticky Header -->
    <header style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E3DAD0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:10px;">
        <button @click="goBack"
          style="width:32px;height:32px;border-radius:8px;border:1px solid #E3DAD0;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#766770;">
          <ArrowLeft :size="16" />
        </button>
        <div
          style="width:38px;height:38px;border-radius:11px;background:#F7EAF0;color:#7A1E4E;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <Plus :size="18" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#1D1419;line-height:1.2;">{{ admin.editingOrderId ? 'Edit Ticket' : 'New Ticket' }}</div>
          <div style="font-size:12px;color:#766770;line-height:1.2;">{{ admin.editingOrderId ? 'Editing ' + admin.editingOrderId : 'Create a repair ticket or sale' }}</div>
        </div>
      </div>
      <MoneyToggleBtn />
    </header>

    <!-- Completed / Collected order overlay -->
    <div v-if="isCompleted" style="position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:rgba(241,245,249,0.85);backdrop-filter:blur(6px);">
      <div style="background:#fff;border:1px solid #E3DAD0;border-radius:20px;padding:36px 40px;text-align:center;max-width:380px;box-shadow:0 8px 32px rgba(15,23,42,0.12);">
        <div style="width:56px;height:56px;border-radius:50%;background:#F0FDF4;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;">
          <CheckCircle :size="28" style="color:#16A34A;" />
        </div>
        <div style="font-size:16px;font-weight:800;color:#1D1419;margin-bottom:8px;">Order Locked</div>
        <div style="font-size:13px;color:#766770;margin-bottom:22px;">This order has been marked as collected/completed and cannot be edited. Undo collection first if changes are needed.</div>
        <button @click="$router.back()" style="background:#1D1419;color:#fff;border:none;border-radius:10px;padding:10px 24px;font-size:13px;font-weight:700;cursor:pointer;">Go Back</button>
      </div>
    </div>

    <div v-if="admin.posData" style="padding:24px;max-width:1240px;margin:0 auto;">
      <div style="display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start;">

        <!-- LEFT COLUMN -->
        <div style="flex:1.7 1 460px;display:flex;flex-direction:column;gap:16px;">

          <!-- Customer Card -->
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px 20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <div
                  style="width:38px;height:38px;border-radius:11px;background:#F7EAF0;color:#7A1E4E;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  <Users :size="18" />
                </div>
                <div style="font-size:14px;font-weight:700;color:#1D1419;">Customer</div>
              </div>
              <button v-if="!admin.posData.customerId" @click="openNewCustModal"
                style="background:#F7EAF0;color:#7A1E4E;border:1px solid #E5CAD8;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:4px">
                <Plus :size="13" /> New Customer
              </button>
            </div>
            <!-- Selected customer chip -->
            <div v-if="admin.posData.customerId" style="display:flex;align-items:center;justify-content:space-between;background:#F7EAF0;border:1px solid #E5CAD8;border-radius:12px;padding:11px 14px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <div style="width:34px;height:34px;border-radius:50%;background:#F7EAF0;color:#7A1E4E;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;flex-shrink:0;">
                  {{ admin.posData.custName?.[0]?.toUpperCase() }}
                </div>
                <div>
                  <div style="font-size:13px;font-weight:700;color:#1D1419;">{{ admin.posData.custName }}</div>
                  <div style="font-size:12px;color:#766770;">{{ admin.posData.custPhone }}</div>
                </div>
              </div>
              <button @click="clearCustomer" style="background:none;border:none;font-size:12px;font-weight:600;color:#7A1E4E;cursor:pointer;padding:4px 8px;border-radius:6px;">Change</button>
            </div>

            <!-- Customer search -->
            <div v-else style="position:relative;">
              <div style="position:relative;display:flex;align-items:center;">
                <Search :size="14" style="position:absolute;left:12px;color:#766770;pointer-events:none;" />
                <input v-model="custQ" @focus="custDropOpen = true" @blur="setTimeout(() => custDropOpen = false, 150)"
                  placeholder="Search customer by name or phone..."
                  style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px 9px 34px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
              </div>
              <div v-if="custDropOpen && (filteredCusts.length || custQ.length > 0)"
                style="position:absolute;top:100%;left:0;right:0;background:#fff;border:1px solid #E3DAD0;border-radius:12px;box-shadow:0 8px 24px rgba(15,23,42,0.12);z-index:100;margin-top:4px;overflow:hidden;max-height:240px;overflow-y:auto;">
                <div v-for="c in filteredCusts" :key="c.id"
                  @mousedown.prevent="pickCustomer(c)"
                  style="padding:10px 14px;cursor:pointer;border-bottom:1px solid #F4EFE8;"
                  onmouseover="this.style.background='#FAF7F2'" onmouseout="this.style.background=''">
                  <div style="font-size:13px;font-weight:600;color:#1D1419;">{{ c.name }}</div>
                  <div style="font-size:11px;color:#766770;">{{ c.phone }}</div>
                </div>
                <div v-if="!filteredCusts.length" style="padding:14px;text-align:center;background:#FAFAFA">
                  <div style="font-size:12px;color:#766770;margin-bottom:8px">No customer found for "{{ custQ }}"</div>
                  <button @mousedown.prevent="openNewCustModalWithQuery"
                    style="background:#7A1E4E;color:#fff;border:none;border-radius:8px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px">
                    <Plus :size="13" /> Create New Customer
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Repairs Card -->
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px 20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <div
                  style="width:38px;height:38px;border-radius:11px;background:#F7EAF0;color:#7A1E4E;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  <Smartphone :size="18" />
                </div>
                <div style="font-size:14px;font-weight:700;color:#1D1419;">Repairs</div>
              </div>
              <button
                @click="canAddDevice ? admin.posData.repairs.push(admin.blankRepair()) : admin.toast('warning', 'Please enter the device model and complete service details for current device before adding another.')"
                :disabled="!canAddDevice"
                :title="!canAddDevice ? 'Please enter the device model and complete service details for the current device before adding another' : ''"
                :style="'background:#F7EAF0;border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:600;display:flex;align-items:center;gap:5px;' + (!canAddDevice ? 'color:#D2C5B8;cursor:not-allowed;opacity:0.6;' : 'color:#63173F;cursor:pointer;')">
                <Plus :size="13" />Add device
              </button>
            </div>

            <div style="display:flex;flex-direction:column;gap:14px;">
              <div v-for="(repair, ri) in admin.posData.repairs" :key="ri"
                style="border:1px solid #E3DAD0;border-radius:13px;padding:15px;background:#FCFCFD;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                  <div
                    style="font-size:12px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;">
                    Device {{ ri + 1 }}</div>
                  <button v-if="admin.posData.repairs.length > 1" @click="admin.posData.repairs.splice(ri, 1)"
                    style="background:none;border:none;color:#766770;cursor:pointer;padding:3px;display:flex;">
                    <Trash2 :size="14" />
                  </button>
                </div>
                <div style="display:grid;grid-template-columns:1.4fr 1fr 0.8fr 0.8fr;gap:10px;margin-bottom:10px;">
                  <div>
                    <label
                      style="font-size:10.5px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Device
                      Model</label>
                    <input :value="repair.device"
                      :list="'device-list-' + ri"
                      @input="repair.device = $event.target.value"
                      @change="onDeviceModelChange(repair, $event.target.value)"
                      placeholder="e.g. iPhone 13 Pro"
                      style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
                    <datalist :id="'device-list-' + ri">
                      <option v-for="m in ALL_DEVICE_MODELS" :key="m" :value="m" />
                    </datalist>
                  </div>
                  <div>
                    <label
                      style="font-size:10.5px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">IMEI</label>
                    <input :value="repair.imei" @input="repair.imei = $event.target.value" placeholder="IMEI / Serial"
                      style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
                  </div>
                  <div>
                    <label
                      style="font-size:10.5px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Passcode</label>
                    <input :value="repair.passcode" @input="repair.passcode = $event.target.value" placeholder="••••"
                      style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
                  </div>
                  <div>
                    <label
                      style="font-size:10.5px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Color</label>
                    <input :value="repair.color" @input="repair.color = $event.target.value" placeholder="e.g. Black"
                      style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
                  </div>
                </div>
                <div style="margin-bottom:14px;">
                  <label
                    style="font-size:10.5px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Fault
                    / Condition</label>
                  <input :value="repair.condition" @input="repair.condition = $event.target.value"
                    placeholder="Describe the fault or condition"
                    style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
                </div>

                <!-- Services -->
                <div :style="'border-top:1.5px dashed #E3DAD0;padding-top:13px;position:relative;' + (!repair.device.trim() ? 'opacity:0.45;pointer-events:none;' : '')"
                  :title="!repair.device.trim() ? 'Enter a device model first' : ''">
                  <div v-if="!repair.device.trim()"
                    style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:2;pointer-events:none;">
                    <span style="background:#F4EFE8;border:1px solid #E3DAD0;border-radius:8px;padding:5px 12px;font-size:12px;font-weight:600;color:#766770;">Enter device model first</span>
                  </div>
                  <datalist :id="'svc-list-' + ri">
                    <option v-for="s in admin.services" :key="s.id" :value="s.name" />
                  </datalist>
                  <div
                    style="font-size:10.5px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:9px;">
                    Services</div>
                  <div style="display:flex;flex-direction:column;gap:8px;">
                    <div v-for="(svc, si) in repair.services" :key="si"
                      style="display:flex;align-items:center;gap:8px;"
                      :style="svc.status === 'Completed' ? 'opacity:0.6' : ''">
                      <input
                        :value="svc.name"
                        :list="'svc-list-' + ri"
                        @change="svc.status !== 'Completed' && onServiceNameChange(svc, $event.target.value, repair.device)"
                        @input="svc.status !== 'Completed' && (svc.name = $event.target.value)"
                        placeholder="Service name"
                        :disabled="svc.status === 'Completed'"
                        style="flex:2;border:1px solid #E3DAD0;border-radius:9px;padding:8px 11px;font-size:13px;outline:none;font-family:inherit;min-width:0;"
                        :style="svc.status === 'Completed' ? 'background:#FAF7F2;cursor:not-allowed;' : ''" />
                      <div
                        style="display:flex;align-items:center;border:1px solid #E3DAD0;border-radius:9px;overflow:hidden;flex:1;">
                        <span
                          style="padding:8px 8px;font-size:12px;color:#766770;background:#FAF7F2;border-right:1px solid #E3DAD0;flex-shrink:0;">₦</span>
                        <input :value="svc.cost" placeholder="0" type="number"
                          disabled
                          title="Service price is auto-populated from system service prices and cannot be edited"
                          style="flex:1;border:none;padding:8px 8px;font-size:13px;outline:none;font-family:inherit;min-width:0;background:#FAF7F2;color:#1D1419;font-weight:700;cursor:not-allowed;" />
                      </div>
                      <!-- Service Discount -->
                      <div
                        style="display:flex;align-items:center;border:1px solid #E3DAD0;border-radius:9px;overflow:hidden;width:95px;" title="Optional service discount">
                        <span
                          style="padding:8px 6px;font-size:11px;color:#766770;background:#FAF7F2;border-right:1px solid #E3DAD0;flex-shrink:0;">Disc</span>
                        <input :value="svc.discount || ''" @input="svc.discount = Number($event.target.value) || 0" placeholder="0" type="number" min="0"
                          :disabled="svc.status === 'Completed'"
                          style="width:100%;border:none;padding:8px 6px;font-size:12px;outline:none;font-family:inherit;min-width:0;background:#fff;" />
                      </div>
                      <select :value="svc.technician_id" @change="svc.status !== 'Completed' && (svc.technician_id = Number($event.target.value))"
                        :disabled="svc.status === 'Completed'"
                        :style="svc.status === 'Completed' ? 'border:1px solid #E3DAD0;border-radius:9px;padding:8px 10px;font-size:13px;outline:none;font-family:inherit;background:#FAF7F2;cursor:not-allowed;' : 'border:1px solid #E3DAD0;border-radius:9px;padding:8px 10px;font-size:13px;outline:none;font-family:inherit;background:#fff;cursor:pointer;'">
                        <option value="">No technician</option>
                        <option v-for="tech in admin.technicians" :key="tech.id" :value="tech.id">
                          {{ tech.name }}
                        </option>
                      </select>
                      <button v-if="repair.services.length > 1 && svc.status !== 'Completed'" @click="repair.services.splice(si, 1)"
                        style="background:none;border:none;color:#766770;cursor:pointer;padding:4px;display:flex;flex-shrink:0;">
                        <Trash2 :size="14" />
                      </button>
                      <div v-else-if="svc.status === 'Completed'" style="flex-shrink:0;width:22px;display:flex;align-items:center;justify-content:center;">
                        <CheckCircle :size="14" style="color:#16A34A;" />
                      </div>
                    </div>
                  </div>
                  <button
                    @click="(() => { const last = repair.services[repair.services.length - 1]; if (last && (!last.cost || !last.technician_id)) return; repair.services.push({ name: '', cost: '', discount: 0, technician_id: '', _priceFromRule: false }) })()"
                    :disabled="(() => { const last = repair.services[repair.services.length - 1]; return last && (!last.cost || !last.technician_id) })()"
                    :title="(() => { const last = repair.services[repair.services.length - 1]; return last && (!last.cost || !last.technician_id) ? 'Fill price and assign a technician to the current service first' : '' })()"
                    :style="'background:none;border:none;font-size:12px;font-weight:600;padding:7px 0 0;display:flex;align-items:center;gap:4px;' + ((() => { const last = repair.services[repair.services.length - 1]; return last && (!last.cost || !last.technician_id) })() ? 'color:#D2C5B8;cursor:not-allowed;' : 'color:#7A1E4E;cursor:pointer;')">
                    <Plus :size="12" />Add service
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Products Card -->
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px 20px;">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
              <div
                style="width:38px;height:38px;border-radius:11px;background:#EFF6FF;color:#1D4ED8;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                <Package :size="18" />
              </div>
              <div style="font-size:14px;font-weight:700;color:#1D1419;">Products & Accessories</div>
            </div>

            <!-- Search + Category filter -->
            <div style="display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap;">
              <div style="flex:1;min-width:180px;display:flex;align-items:center;border:1px solid #E3DAD0;border-radius:10px;overflow:hidden;">
                <span style="padding:9px 12px;color:#766770;display:flex;align-items:center;flex-shrink:0;">
                  <Search :size="15" />
                </span>
                <input v-model="storeSearch" @input="storePage = 1" placeholder="Search inventory..."
                  style="flex:1;border:none;padding:9px 0;font-size:13px;outline:none;font-family:inherit;" />
              </div>
              <select v-model="storeCategory" @change="storeSubcategory = 'All'; storePage = 1"
                style="border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;font-weight:600;color:#374151;outline:none;font-family:inherit;background:#fff;cursor:pointer;">
                <option v-for="cat in dynamicCategories" :key="cat" :value="cat">{{ cat }}</option>
              </select>
              <select v-if="storeCategory !== 'All' && dynamicSubcategories.length > 0"
                v-model="storeSubcategory" @change="storePage = 1"
                style="border:1px solid #E5CAD8;border-radius:10px;padding:9px 12px;font-size:13px;font-weight:600;color:#7A1E4E;outline:none;font-family:inherit;background:#FAF7F2;cursor:pointer;">
                <option value="All">All Subcategories</option>
                <option v-for="sub in dynamicSubcategories" :key="sub" :value="sub">{{ sub }}</option>
              </select>
            </div>

            <!-- Product grid -->
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:14px;">
              <button
                v-for="p in pagedInventory" :key="p.id"
                @click="addToCart(p)"
                :disabled="p.stock < 1"
                :style="`text-align:left;padding:14px;background:#fff;border:1px solid #E3DAD0;border-radius:12px;cursor:${p.stock < 1 ? 'not-allowed' : 'pointer'};display:flex;flex-direction:column;justify-content:space-between;min-height:100px;transition:border-color 0.15s,box-shadow 0.15s;${p.stock < 1 ? 'opacity:0.5;background:#FAF7F2;' : ''}`"
                @mouseenter="p.stock > 0 && ($event.currentTarget.style.borderColor='#63173F', $event.currentTarget.style.boxShadow='0 2px 8px rgba(99,23,63,0.12)')"
                @mouseleave="$event.currentTarget.style.borderColor='#E3DAD0'; $event.currentTarget.style.boxShadow='none'"
              >
                <div style="font-size:12px;font-weight:700;color:#2B1724;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:6px;">
                  {{ p.name }}{{ p.model ? ' – ' + p.model : '' }}{{ p.variant ? ' · ' + p.variant : '' }}
                </div>
                <div v-if="p.subcategory" style="font-size:10px;font-weight:700;color:#7A1E4E;margin-bottom:6px;">
                  {{ p.category }} › {{ p.subcategory }}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:flex-end;">
                  <span style="font-size:15px;font-weight:900;color:#1D1419;">{{ admin.money(p.price) }}</span>
                  <span :style="`font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px;${p.stock < 3 ? 'background:#FEE2E2;color:#DC2626;' : 'background:#DCFCE7;color:#15803D;'}`">
                    {{ p.stock }} left
                  </span>
                </div>
              </button>
            </div>

            <!-- No results -->
            <div v-if="filteredStoreInventory.length === 0" style="font-size:13px;color:#766770;text-align:center;padding:20px 0;">
              No items found
            </div>

            <!-- Pagination -->
            <div v-if="totalPages > 1" style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid #F4EFE8;">
              <button @click="storePage = Math.max(storePage - 1, 1)" :disabled="storePage === 1"
                style="padding:6px 14px;border:1px solid #E3DAD0;border-radius:8px;font-size:12px;font-weight:700;background:#fff;cursor:pointer;color:#374151;"
                :style="storePage === 1 ? 'opacity:0.4;cursor:not-allowed;' : ''">Prev</button>
              <span style="font-size:12px;font-weight:600;color:#766770;">Page {{ storePage }} of {{ totalPages }}</span>
              <button @click="storePage = Math.min(storePage + 1, totalPages)" :disabled="storePage === totalPages"
                style="padding:6px 14px;border:1px solid #E3DAD0;border-radius:8px;font-size:12px;font-weight:700;background:#fff;cursor:pointer;color:#374151;"
                :style="storePage === totalPages ? 'opacity:0.4;cursor:not-allowed;' : ''">Next</button>
            </div>

            <!-- Added products list -->
            <div v-if="admin.posData.products.length" style="margin-top:16px;border-top:1.5px dashed #E3DAD0;padding-top:14px;display:flex;flex-direction:column;gap:8px;">
              <div style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;margin-bottom:4px;">In Cart</div>
              <div v-for="(prod, pi) in admin.posData.products" :key="pi"
                style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid #E3DAD0;border-radius:10px;background:#FCFCFD;flex-wrap:wrap">
                <div style="flex:1;font-size:13px;font-weight:600;color:#1D1419;min-width:140px;">{{ prod.name }}</div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <button @click="prod.qty > 1 ? prod.qty-- : admin.posData.products.splice(pi, 1)"
                    style="width:26px;height:26px;border-radius:7px;border:1px solid #E3DAD0;background:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#766770;font-size:16px;line-height:1;">−</button>
                  <span style="font-size:13px;font-weight:700;color:#1D1419;min-width:20px;text-align:center;">{{ prod.qty }}</span>
                  <button @click="prod.qty++"
                    style="width:26px;height:26px;border-radius:7px;border:1px solid #E3DAD0;background:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#766770;font-size:16px;line-height:1;">+</button>
                </div>
                <!-- Product Discount -->
                <div style="display:flex;align-items:center;border:1px solid #E3DAD0;border-radius:8px;overflow:hidden;width:80px;" title="Product discount">
                  <span style="padding:4px 6px;font-size:10px;color:#766770;background:#FAF7F2;border-right:1px solid #E3DAD0;flex-shrink:0;">Disc</span>
                  <input :value="prod.discount || ''" @input="prod.discount = Number($event.target.value) || 0" placeholder="0" type="number" min="0"
                    style="width:100%;border:none;padding:4px 6px;font-size:11px;outline:none;font-family:inherit;min-width:0;background:#fff;" />
                </div>
                <div style="font-size:13px;font-weight:700;color:#7A1E4E;white-space:nowrap;">
                  {{ admin.money(Math.max(0, (prod.price * prod.qty) - (Number(prod.discount) || 0))) }}
                </div>
                <button @click="admin.posData.products.splice(pi, 1)"
                  style="background:none;border:none;color:#766770;cursor:pointer;padding:3px;display:flex;">
                  <Trash2 :size="14" />
                </button>
              </div>
            </div>
          </div>

        </div>

        <!-- RIGHT COLUMN: Payment + Order Summary -->
        <div style="flex:1 1 280px;position:sticky;top:24px;display:flex;flex-direction:column;gap:16px;">

          <!-- Payment Card -->
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px 20px;">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
              <div
                style="width:38px;height:38px;border-radius:11px;background:#F0FDF4;color:#15803D;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                <Banknote :size="18" />
              </div>
              <div style="font-size:14px;font-weight:700;color:#1D1419;">Payment</div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
              <div>
                <label
                  style="font-size:10.5px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Order Discount (₦)</label>
                <input :value="admin.posData.discount" @input="admin.posData.discount = $event.target.value"
                  placeholder="0" type="number" min="0"
                  style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
              </div>
              <div>
                <label
                  style="font-size:10.5px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Initial Payment (₦)</label>
                <input :value="admin.posData.payAmount" @input="admin.posData.payAmount = $event.target.value"
                  placeholder="0" type="number" min="0"
                  style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
              </div>
            </div>
            <div>
              <label
                style="font-size:10.5px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Payment
                Method</label>
              <select :value="admin.posData.payMethod" @change="admin.posData.payMethod = $event.target.value"
                style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;background:#fff;cursor:pointer;">
                <option>Cash</option>
                <option>Moniepoint</option>
                <option>Opay</option>
                <option>Bank Transfer</option>
              </select>
            </div>
          </div>

          <!-- Order Summary -->
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px 20px;">
            <div style="font-size:15px;font-weight:700;color:#1D1419;margin-bottom:16px;">Order Summary</div>

            <div style="font-size:12px;color:#766770;margin-bottom:4px;font-weight:500;">Customer</div>
            <div style="font-size:13px;font-weight:600;color:#1D1419;margin-bottom:14px;">{{ admin.posData.custName ||
              '—' }}</div>

            <!-- Repairs summary -->
            <div v-if="admin.posData.repairs.some(r => r.device || r.services.some(s => s.name))"
              style="margin-bottom:12px;">
              <div
                style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;margin-bottom:8px;">
                Repairs</div>
              <div v-for="(repair, ri) in admin.posData.repairs" :key="ri">
                <div v-if="repair.device || repair.services.some(s => s.name)" style="margin-bottom:8px;">
                  <div style="font-size:12px;font-weight:700;color:#374151;margin-bottom:4px;">{{ repair.device ||
                    'Device ' + (ri+1) }}</div>
                  <div v-for="(svc, si) in repair.services.filter(s => s.name)" :key="si"
                    style="display:flex;justify-content:space-between;font-size:12px;color:#766770;padding:2px 0;">
                    <span>{{ svc.name }} <span v-if="svc.discount > 0" style="color:#16A34A;font-size:10px">(-{{ admin.money(svc.discount) }})</span></span>
                    <span style="font-weight:600;color:#1D1419;">{{ admin.money(Math.max(0, (Number(svc.cost) || 0) - (Number(svc.discount) || 0))) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Products summary -->
            <div v-if="admin.posData.products.length" style="margin-bottom:12px;">
              <div
                style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;margin-bottom:8px;">
                Products</div>
              <div v-for="(prod, pi) in admin.posData.products" :key="pi"
                style="display:flex;justify-content:space-between;font-size:12px;color:#766770;padding:2px 0;">
                <span>{{ prod.name }} ×{{ prod.qty }} <span v-if="prod.discount > 0" style="color:#16A34A;font-size:10px">(-{{ admin.money(prod.discount) }})</span></span>
                <span style="font-weight:600;color:#1D1419;">{{ admin.money(Math.max(0, (prod.price * prod.qty) - (Number(prod.discount) || 0))) }}</span>
              </div>
            </div>

            <div style="border-top:1px solid #F4EFE8;margin:12px 0;"></div>

            <div style="display:flex;justify-content:space-between;font-size:13px;color:#766770;margin-bottom:6px;">
              <span>Subtotal (Gross)</span>
              <span style="font-weight:600;color:#1D1419;">{{ admin.money(posSubtotal) }}</span>
            </div>
            <div v-if="posLineDiscounts > 0" style="display:flex;justify-content:space-between;font-size:13px;color:#16A34A;margin-bottom:6px;">
              <span>Line Discounts</span>
              <span style="font-weight:700;">-{{ admin.money(posLineDiscounts) }}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:13px;color:#766770;margin-bottom:6px;">
              <span>Order Discount</span>
              <span style="font-weight:600;color:#D97706;">-{{ admin.money(Number(admin.posData.discount) || 0) }}</span>
            </div>

            <div style="border-top:1px solid #F4EFE8;margin:12px 0;"></div>

            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <span style="font-size:14px;font-weight:700;color:#1D1419;">Net Total</span>
              <span style="font-size:23px;font-weight:900;color:#7A1E4E;">{{ admin.money(posTotal) }}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:13px;color:#766770;margin-bottom:6px;">
              <span>Initial Payment</span>
              <span style="font-weight:600;color:#1D1419;">{{ admin.money(Number(admin.posData.payAmount) || 0) }}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:18px;">
              <span style="color:#766770;">Balance</span>
              <span :style="posBalance > 0 ? 'font-weight:700;color:#DC2626;' : 'font-weight:700;color:#15803D;'">{{
                admin.money(posBalance) }}</span>
            </div>

            <!-- Buttons -->
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button @click="handleSubmit" :disabled="!canSubmit || admin.posLoading"
                :style="`display:flex;align-items:center;justify-content:center;gap:8px;background:${canSubmit && !admin.posLoading ? '#7A1E4E' : '#E5CAD8'};color:#fff;border:none;border-radius:10px;padding:11px 16px;font-size:14px;font-weight:700;cursor:${canSubmit && !admin.posLoading ? 'pointer' : 'not-allowed'};`">
                <span v-if="admin.posLoading"
                  style="display:inline-block;width:14px;height:14px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;"></span>
                {{ admin.posLoading ? (admin.editingOrderId ? 'Updating…' : 'Creating…') : (admin.editingOrderId ? 'Update Ticket' : 'Create Ticket') }}
              </button>
              <button @click="$router.back()"
                style="background:#F4EFE8;color:#374151;border:none;border-radius:10px;padding:10px 16px;font-size:13px;font-weight:600;cursor:pointer;">
                Cancel
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>

    <!-- QUICK NEW CUSTOMER MODAL -->
    <div v-if="newCustModal.open" @click.self="newCustModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:150;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:380px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="font-size:16px;font-weight:800;color:#1D1419;margin-bottom:4px">Create New Customer</div>
        <div style="font-size:12px;color:#766770;margin-bottom:18px">Add a new customer to select them for this order.</div>

        <div style="display:flex;flex-direction:column;gap:12px">
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Customer Name *</label>
            <input v-model="newCustModal.name" placeholder="e.g. Samuel Okon"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Phone Number *</label>
            <input v-model="newCustModal.phone" placeholder="e.g. 08012345678"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Email (Optional)</label>
            <input v-model="newCustModal.email" placeholder="customer@example.com"
              style="width:100%;border:1px solid #E3DAD0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box" />
          </div>
          <div v-if="newCustModal.error" style="font-size:12px;color:#DC2626;font-weight:600">
            {{ newCustModal.error }}
          </div>
        </div>

        <div style="display:flex;gap:10px;margin-top:22px;justify-content:flex-end">
          <button @click="newCustModal.open = false"
            style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer">
            Cancel
          </button>
          <button @click="submitNewCustomer" :disabled="newCustModal.loading"
            style="background:#7A1E4E;color:#fff;border:none;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px">
            <span v-if="newCustModal.loading" style="width:14px;height:14px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Create & Select
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { computed, onMounted, ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminStore } from '../../stores/adminStore'
import { useAuthStore } from '../../stores/authStore'
import { ArrowLeft, Plus, Users, Smartphone, Package, Search, Trash2, Banknote, CheckCircle } from 'lucide-vue-next'

const router = useRouter()
const admin = useAdminStore()
const auth = useAuthStore()

function goBack() {
  if (window.history.state && window.history.state.back) {
    router.back()
  } else {
    router.push('/admin')
  }
}

const isCompleted = computed(() => ['completed', 'collected'].includes((admin.editingOrderStatus || '').toLowerCase()))

const canAddDevice = computed(() => {
  if (!admin.posData?.repairs || admin.posData.repairs.length === 0) return true
  const lastRepair = admin.posData.repairs[admin.posData.repairs.length - 1]
  if (!lastRepair || !lastRepair.device || !lastRepair.device.trim()) return false
  if (!lastRepair.services || lastRepair.services.length === 0) return false
  const lastSvc = lastRepair.services[lastRepair.services.length - 1]
  if (!lastSvc || !lastSvc.name || !lastSvc.cost || !lastSvc.technician_id) return false
  return true
})

// Customer picker
const custQ = ref('')
const custDropOpen = ref(false)

const newCustModal = reactive({
  open: false,
  loading: false,
  name: '',
  phone: '',
  email: '',
  error: ''
})

function openNewCustModal() {
  newCustModal.name = ''
  newCustModal.phone = ''
  newCustModal.email = ''
  newCustModal.error = ''
  newCustModal.open = true
}

function openNewCustModalWithQuery() {
  const q = custQ.value.trim()
  const isNumber = /^\d+$/.test(q)
  newCustModal.name = isNumber ? '' : q
  newCustModal.phone = isNumber ? q : ''
  newCustModal.email = ''
  newCustModal.error = ''
  newCustModal.open = true
  custDropOpen.value = false
}

async function submitNewCustomer() {
  if (!newCustModal.name.trim() || !newCustModal.phone.trim()) {
    newCustModal.error = 'Customer name and phone number are required.'
    return
  }

  newCustModal.loading = true
  newCustModal.error = ''
  try {
    const created = await admin.createCustomer({
      name: newCustModal.name.trim(),
      phone: newCustModal.phone.trim(),
      email: newCustModal.email.trim() || null,
    })
    pickCustomer(created)
    admin.toast('success', `Customer "${created.name}" created and selected!`)
    newCustModal.open = false
  } catch (err) {
    newCustModal.error = err?.response?.data?.message || 'Failed to create customer. Phone number might already exist.'
  } finally {
    newCustModal.loading = false
  }
}
const filteredCusts = computed(() => {
  const q = custQ.value.trim().toLowerCase()
  if (!q) return admin.customers.slice(0, 8)
  return admin.customers.filter(c =>
    c.name.toLowerCase().includes(q) || c.phone.includes(q)
  ).slice(0, 8)
})
function pickCustomer(c) {
  admin.posData.customerId = c.id
  admin.posData.custName = c.name
  admin.posData.custPhone = c.phone
  custQ.value = ''
  custDropOpen.value = false
}
function clearCustomer() {
  admin.posData.customerId = null
  admin.posData.custName = ''
  admin.posData.custPhone = ''
}

onMounted(() => {
  if (!admin.inventory.length) admin.fetchAllInventory()
  if (!admin.technicians.length) admin.fetchTechnicians()
  if (!admin.services.length) admin.fetchServices()
  if (!admin.rawCustomers.length && !admin.customers.length) admin.fetchCustomers()

  if (!admin.posData) {
    admin.posData = admin.freshPos?.() || {
      custName: '', custPhone: '',
      repairs: [{ device: '', imei: '', passcode: '', condition: '', services: [{ name: '', cost: '', worker: 'Tunde' }] }],
      products: [], discount: '', payAmount: '', payMethod: 'Cash',
    }
  }
})

// Store grid state
const storeSearch = ref('')
const storeCategory = ref('All')
const storeSubcategory = ref('All')
const storePage = ref(1)
const ITEMS_PER_PAGE = 24

const dynamicCategories = computed(() => {
  const cats = new Set(admin.inventory.map(i => i.category).filter(Boolean))
  return ['All', ...Array.from(cats).sort()]
})

const dynamicSubcategories = computed(() => {
  if (storeCategory.value === 'All') return []
  const subs = new Set(
    admin.inventory
      .filter(i => i.category === storeCategory.value && i.subcategory)
      .map(i => i.subcategory)
  )
  return Array.from(subs).sort()
})

const filteredStoreInventory = computed(() => {
  const q = storeSearch.value.toLowerCase()
  return admin.inventory.filter(i => {
    const matchSearch = !q || i.name?.toLowerCase().includes(q) || (i.model || '').toLowerCase().includes(q) || (i.variant || '').toLowerCase().includes(q) || (i.subcategory || '').toLowerCase().includes(q)
    const matchCat = storeCategory.value === 'All' || i.category === storeCategory.value
    const matchSub = storeSubcategory.value === 'All' || i.subcategory === storeSubcategory.value
    return matchSearch && matchCat && matchSub
  })
})

const totalPages = computed(() => Math.ceil(filteredStoreInventory.value.length / ITEMS_PER_PAGE) || 1)

const pagedInventory = computed(() => {
  const start = (storePage.value - 1) * ITEMS_PER_PAGE
  return filteredStoreInventory.value.slice(start, start + ITEMS_PER_PAGE)
})

function addToCart(p) {
  if (p.stock < 1) return
  admin.addProductToPos(p)
}

const posSubtotal = computed(() => {
  if (!admin.posData) return 0
  const repTotal = (admin.posData.repairs || []).reduce((s, r) =>
    s + (r.services || []).reduce((ss, sv) => ss + (Number(sv.cost) || 0), 0), 0)
  const prodTotal = (admin.posData.products || []).reduce((s, p) => s + (p.price * p.qty), 0)
  return repTotal + prodTotal
})

const posLineDiscounts = computed(() => {
  if (!admin.posData) return 0
  const repDisc = (admin.posData.repairs || []).reduce((s, r) =>
    s + (r.services || []).reduce((ss, sv) => ss + (Number(sv.discount) || 0), 0), 0)
  const prodDisc = (admin.posData.products || []).reduce((s, p) => s + (Number(p.discount) || 0), 0)
  return repDisc + prodDisc
})

const posTotal = computed(() => {
  return Math.max(0, posSubtotal.value - posLineDiscounts.value - (Number(admin.posData?.discount) || 0))
})

const posBalance = computed(() => {
  return posTotal.value - (Number(admin.posData?.payAmount) || 0)
})

const canSubmit = computed(() => {
  if (!admin.posData) return false
  const hasCustomer = admin.posData.customerId && admin.posData.custName?.trim()
  const hasItems =
    (admin.posData.repairs || []).some(r => r.services?.some(s => s.name && s.cost)) ||
    (admin.posData.products || []).length > 0
  return hasCustomer && hasItems
})

async function handleSubmit() {
  if (!canSubmit.value || admin.posLoading) return
  const newId = await admin.submitPos()
  if (newId) {
    const prefix = auth.user?.role === 'secretary' ? '/secretary' : '/admin'
    router.push(`${prefix}/orders/${newId}`)
  }
}

const ALL_DEVICE_MODELS = [
  'iPhone 16 Pro Max','iPhone 16 Pro','iPhone 16 Plus','iPhone 16',
  'iPhone 15 Pro Max','iPhone 15 Pro','iPhone 15 Plus','iPhone 15',
  'iPhone 14 Pro Max','iPhone 14 Pro','iPhone 14 Plus','iPhone 14',
  'iPhone 13 Pro Max','iPhone 13 Pro','iPhone 13','iPhone 13 mini',
  'iPhone 12 Pro Max','iPhone 12 Pro','iPhone 12','iPhone 12 mini',
  'iPhone 11 Pro Max','iPhone 11 Pro','iPhone 11',
  'iPhone XS Max','iPhone XS','iPhone XR','iPhone X',
  'iPhone 8 Plus','iPhone 8','iPhone 7 Plus','iPhone 7',
  'iPhone 6s Plus','iPhone 6s','iPhone 6 Plus','iPhone 6',
  'iPhone SE (2022)','iPhone SE (2020)','iPhone SE (1st Gen)',
  'iPad Pro 12.9" (M4)','iPad Pro 12.9" (M2)','iPad Pro 12.9" (2021)','iPad Pro 12.9" (2020)',
  'iPad Pro 12.9" (2018)','iPad Pro 11" (M4)','iPad Pro 11" (M2)','iPad Pro 11" (2021)','iPad Pro 11" (2020)','iPad Pro 11" (2018)',
  'iPad Air (M2)','iPad Air (5th Gen)','iPad Air (4th Gen)','iPad Air (3rd Gen)',
  'iPad (10th Gen)','iPad (9th Gen)','iPad (8th Gen)','iPad (7th Gen)',
  'iPad mini (6th Gen)','iPad mini (5th Gen)','iPad mini (4th Gen)',
  'Apple Watch Ultra 2','Apple Watch Ultra',
  'Apple Watch Series 9','Apple Watch Series 8','Apple Watch Series 7',
  'Apple Watch Series 6','Apple Watch Series 5','Apple Watch Series 4','Apple Watch Series 3',
  'Apple Watch SE (2nd)','Apple Watch SE',
  'Samsung S24 Ultra','Samsung S24+','Samsung S24',
  'Samsung S23 Ultra','Samsung S23+','Samsung S23',
  'Samsung S22 Ultra','Samsung S22+','Samsung S22',
  'Samsung A54','Samsung A34','Samsung A14',
  'Tecno Camon 20 Pro','Tecno Camon 20','Infinix Note 30 Pro','Infinix Note 30',
]

function onServiceNameChange(svc, name, deviceModel) {
  svc.name = name
  const match = admin.services.find(s => s.name.toLowerCase() === name.toLowerCase())
  if (!match) { svc._priceFromRule = false; return }
  const price = admin.lookupServicePrice(match.id, deviceModel)
  if (price !== null) {
    svc.cost = price
    svc._priceFromRule = true
  } else if (!svc.cost) {
    svc.cost = match.price || ''
    svc._priceFromRule = false
  }
}

function onDeviceModelChange(repair, model) {
  repair.device = model
  repair.services.forEach(svc => {
    if (!svc.name) return
    const match = admin.services.find(s => s.name.toLowerCase() === svc.name.toLowerCase())
    if (!match) return
    const price = admin.lookupServicePrice(match.id, model)
    if (price !== null) {
      svc.cost = price
      svc._priceFromRule = true
    }
  })
}
</script>
