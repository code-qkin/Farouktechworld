<template>
  <div style="padding:20px;max-width:1400px;margin:0 auto;">

    <!-- Header -->
    <div style="margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
      <div>
        <h1 style="font-family:var(--font-display);font-size:24px;font-weight:700;color:var(--admin-ink);margin:0;letter-spacing:-0.02em;">{{ greeting }}, {{ firstName }}</h1>
        <p style="font-size:13px;color:var(--admin-muted);margin:3px 0 0;">{{ today }}</p>
      </div>
    </div>

    <!-- Error banner -->
    <div v-if="fetchError"
      style="background:#FEF2F2;border:1px solid #FECACA;border-radius:12px;padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;gap:10px;color:#DC2626;font-size:13px;font-weight:600;">
      <AlertTriangle :size="16" /> {{ fetchError }}
    </div>

    <!-- Stat cards -->
    <div v-if="loading && !hasLoadedOnce" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:20px;">
      <div v-for="i in 5" :key="i" class="skeleton-card" style="height:92px;border-radius:14px;border:1px solid #E3DAD0;"></div>
    </div>

    <div v-else style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:20px;">
      <div v-for="card in statCards" :key="card.label"
        style="background:#fff;border-radius:14px;padding:16px;border:1px solid #E3DAD0;box-shadow:0 1px 3px rgba(15,23,42,0.05);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
          <span style="font-size:11px;font-weight:600;color:#766770;text-transform:uppercase;letter-spacing:0.06em;">{{ card.label }}</span>
          <div :style="`width:30px;height:30px;border-radius:8px;${card.iconBg};display:flex;align-items:center;justify-content:center;`">
            <component :is="card.icon" :size="14" :style="`color:${card.iconColor}`" />
          </div>
        </div>
        <div style="font-size:26px;font-weight:800;color:#1D1419;line-height:1;">{{ card.value }}</div>
        <div style="font-size:11px;color:#766770;margin-top:4px;">{{ card.sub }}</div>
      </div>

      <!-- Performance mini-card -->
      <div style="background:var(--admin-field);border:1px solid var(--admin-rule-dark);border-radius:14px;padding:16px;color:var(--admin-on-field);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
          <span style="font-size:12px;font-weight:600;color:var(--admin-on-field-muted);">This Month</span>
          <TrendingUp :size="14" style="color:#D78BB0;" aria-hidden="true" />
        </div>
        <div style="font-family:var(--font-display);font-size:26px;font-weight:700;line-height:1;">{{ stats.completed_this_month ?? 0 }}</div>
        <div style="font-size:11.5px;color:var(--admin-on-field-muted);margin-top:4px;">{{ stats.completed_total ?? 0 }} all time</div>
        <div style="margin-top:10px;height:4px;background:var(--admin-field-elevated);border-radius:99px;overflow:hidden;">
          <div :style="`height:100%;background:#D78BB0;border-radius:99px;width:${Math.min(100,(stats.completed_this_month??0)*10)}%;transition:transform 0.4s;`"></div>
        </div>
      </div>
    </div>

    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
      <!-- Tab bar (pill style) -->
      <div style="background:#fff;border-radius:14px;padding:6px;display:inline-flex;gap:4px;box-shadow:0 1px 3px rgba(15,23,42,0.07);border:1px solid #E3DAD0;">
        <button v-for="tab in tabs" :key="tab.key" @click="switchTab(tab.key)"
          :style="activeTab === tab.key
            ? 'padding:7px 18px;border-radius:10px;border:none;background:#7A1E4E;color:#fff;font-size:13px;font-weight:700;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .15s;box-shadow:0 2px 8px rgba(122,30,78,0.35);'
            : 'padding:7px 18px;border-radius:10px;border:none;background:transparent;color:#766770;font-size:13px;font-weight:600;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .15s;'">
          {{ tab.label }}
          <span v-if="tab.count > 0" :style="`display:inline-flex;align-items:center;justify-content:center;margin-left:6px;min-width:18px;height:18px;padding:0 4px;border-radius:99px;font-size:10px;font-weight:800;${activeTab===tab.key ? 'background:rgba(255,255,255,0.25);color:#fff' : 'background:#F4EFE8;color:#4A3D44'}`">{{ tab.count }}</span>
        </button>
      </div>
      
      <button @click="openFactoryDefectModal" 
        style="display:inline-flex;align-items:center;gap:6px;padding:8px 16px;background:linear-gradient(135deg,#DC2626,#B91C1C);color:#fff;border:none;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(220,38,38,0.25);transition:opacity 0.2s;">
        <AlertTriangle :size="14" /> Report Factory Defect
      </button>
    </div>

    <!-- Skeleton Loaders -->
    <div v-if="loading" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px;">
      <div v-for="i in 3" :key="i" style="background:#fff;border-radius:16px;padding:20px;border:1px solid #E3DAD0;">
        <div class="skeleton" style="height:14px;border-radius:6px;margin-bottom:10px;width:60%;"></div>
        <div class="skeleton" style="height:10px;border-radius:6px;margin-bottom:8px;width:40%;"></div>
        <div class="skeleton" style="height:40px;border-radius:10px;margin-top:16px;"></div>
        <div class="skeleton" style="height:40px;border-radius:10px;margin-top:8px;"></div>
      </div>
    </div>

    <!-- ── Work tab (Ticket-Grouped with Search, Filter & Pagination) ── -->
    <div v-else-if="activeTab === 'work'">
      <!-- Search & Filter Bar -->
      <div style="background:#fff;border:1px solid #E3DAD0;border-radius:14px;padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="position:relative;flex:1;min-width:220px;">
          <Search :size="14" style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#766770;" />
          <input v-model="workSearch" @input="workPage = 1" placeholder="Search by ticket ID, customer, phone, device or service..."
            style="width:100%;box-sizing:border-box;padding:8px 12px 8px 32px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;outline:none;background:#fff;" />
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <div style="display:inline-flex;background:#F4EFE8;padding:3px;border-radius:9px;gap:2px;">
            <button v-for="st in ['all', 'Pending', 'In Progress']" :key="st" @click="workStatusFilter = st; workPage = 1"
              :style="workStatusFilter === st
                ? 'padding:5px 10px;border-radius:7px;border:none;background:#7A1E4E;color:#fff;font-size:11px;font-weight:700;cursor:pointer;'
                : 'padding:5px 10px;border-radius:7px;border:none;background:transparent;color:#766770;font-size:11px;font-weight:600;cursor:pointer;'">
              {{ st === 'all' ? 'All' : st }}
            </button>
          </div>
          <select v-model.number="workPerPage" @change="workPage = 1"
            style="padding:6px 10px;border:1px solid #E3DAD0;border-radius:8px;font-size:12px;font-weight:700;color:#334155;background:#fff;outline:none;cursor:pointer;">
            <option :value="12">12 / page</option>
            <option :value="24">24 / page</option>
            <option :value="48">48 / page</option>
          </select>
          <span style="font-size:12px;font-weight:700;color:#1D1419;background:#F4EFE8;padding:4px 10px;border-radius:99px;">
            {{ filteredWorkTickets.length }} Ticket{{ filteredWorkTickets.length !== 1 ? 's' : '' }}
          </span>
        </div>
      </div>

      <div v-if="paginatedWorkTickets.length === 0"
        style="grid-column:1/-1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:60px 20px;background:#fff;border-radius:16px;border:1px solid #E3DAD0;">
        <Briefcase :size="40" style="color:#D2C5B8;margin-bottom:12px;" />
        <p style="color:#766770;font-weight:600;font-size:14px;margin:0;">
          {{ workSearch || workStatusFilter !== 'all' ? 'No active tickets match your filter' : 'No services assigned to you yet' }}
        </p>
      </div>

      <TransitionGroup name="work" tag="div" v-else
        style="display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:14px;align-items:start;position:relative;">
        <div v-for="ticket in paginatedWorkTickets" :key="ticket.key"
          style="background:#fff;border-radius:16px;border:1px solid #E3DAD0;box-shadow:0 1px 4px rgba(15,23,42,0.06);overflow:hidden;display:flex;flex-direction:column;">

          <!-- Ticket Header (shown ONCE per ticket/device) -->
          <div style="padding:12px 16px 10px;border-bottom:1px solid #F4EFE8;background:#FAFBFD;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <code style="font-size:11px;font-weight:700;background:#fff;border:1px solid #E3DAD0;color:#6366F1;padding:2px 7px;border-radius:6px;letter-spacing:0.04em;">{{ ticket.ticket_id }}</code>
                <span style="font-size:10px;font-weight:800;background:#F7EAF0;color:#7A1E4E;padding:2px 8px;border-radius:99px;">
                  {{ ticket.services.length }} service{{ ticket.services.length !== 1 ? 's' : '' }}
                </span>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                <span style="font-size:10px;color:#766770;white-space:nowrap;">{{ timeAgo(ticket.created_at) }}</span>
                <button @click="toggleTicketCollapse(ticket.key)" :title="collapsedTickets.has(ticket.key) ? 'Expand services' : 'Collapse services'"
                  style="background:#fff;border:1px solid #E3DAD0;border-radius:6px;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;color:#766770;cursor:pointer;">
                  <ChevronDown :size="12" :style="collapsedTickets.has(ticket.key) ? 'transform:rotate(-90deg);transition:.2s' : 'transition:.2s'" />
                </button>
              </div>
            </div>
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
              <div style="font-size:13px;font-weight:700;color:#1D1419;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ ticket.customer_name }}</div>
              <div v-if="ticket.customer_phone" style="font-size:11px;color:#766770;white-space:nowrap;flex-shrink:0;">{{ ticket.customer_phone }}</div>
            </div>
            <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:5px;">
              <span style="display:inline-flex;align-items:center;gap:5px;background:#1D1419;color:#fff;font-size:11px;font-weight:700;padding:4px 10px;border-radius:8px;">
                <Smartphone :size="11" /> {{ ticket.hasMultipleDevices ? `${ticket.deviceList.length} Devices` : (ticket.device || 'Unknown device') }}
              </span>
              <span v-if="ticket.color" style="display:inline-flex;align-items:center;gap:4px;background:#F4EFE8;color:#4A3D44;font-size:11px;font-weight:600;padding:4px 8px;border-radius:6px;">
                <Palette :size="10" /> {{ ticket.color }}
              </span>
              <span v-if="ticket.passcode" style="display:inline-flex;align-items:center;gap:4px;background:#F4EFE8;color:#4A3D44;font-size:11px;font-weight:600;padding:4px 8px;border-radius:6px;">
                <Lock :size="10" /> {{ ticket.passcode }}
              </span>
              <span v-if="ticket.condition" style="display:inline-flex;align-items:center;gap:4px;background:#F4EFE8;color:#4A3D44;font-size:11px;font-weight:600;padding:4px 8px;border-radius:6px;">
                <AlertTriangle :size="10" /> {{ ticket.condition }}
              </span>
            </div>
          </div>

          <!-- Per-Service Rows inside the Ticket Card -->
          <div v-if="!collapsedTickets.has(ticket.key)" style="display:flex;flex-direction:column;">
            <div v-for="(svc, sIdx) in ticket.services" :key="svc.id"
              :style="`padding:11px 16px;${sIdx > 0 ? 'border-top:1px dashed #E3DAD0;' : ''}`">
              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;margin-bottom:8px;">
                <div style="flex:1;min-width:0;">
                  <div v-if="ticket.hasMultipleDevices && svc._order?.device" style="font-size:10.5px;font-weight:700;color:#7A1E4E;margin-bottom:2px;display:inline-flex;align-items:center;gap:4px;">
                    <Smartphone :size="10" /> {{ svc._order.device }}
                  </div>
                  <div style="font-size:14px;font-weight:800;color:#1D1419;">{{ svc.service_name }}</div>
                  <div style="font-size:11.5px;color:#766770;margin-top:1px;">{{ formatCost(svc.cost) }}</div>
                </div>
                <span :style="`font-size:10px;font-weight:700;padding:3px 8px;border-radius:99px;flex-shrink:0;${svcStatusStyle(svc.status)}`">{{ svc.status }}</span>
              </div>

              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                <button v-if="svc.status !== 'Completed'" @click="completeService(svc._order, svc)" :disabled="isServiceBusy(svc.id)"
                  :style="`display:inline-flex;align-items:center;gap:4px;background:#1D1419;color:#fff;border:1px solid #1D1419;padding:5px 11px;border-radius:7px;font-size:11px;font-weight:700;cursor:pointer;${isServiceBusy(svc.id) ? 'opacity:0.5;cursor:not-allowed;' : ''}`">
                  <LoaderCircle v-if="isServiceBusy(svc.id)" :size="11" class="animate-spin" />
                  <CheckCircle v-else :size="11" /> {{ isServiceBusy(svc.id) ? 'Saving...' : 'Complete' }}
                </button>
                <button v-if="svc.status === 'Completed' && !svc.item_collected" @click="undoComplete(svc._order, svc)" :disabled="isServiceBusy(svc.id)"
                  :style="`display:inline-flex;align-items:center;gap:4px;background:#F4EFE8;color:#4A3D44;border:1px solid #D2C5B8;padding:5px 10px;border-radius:7px;font-size:11px;font-weight:700;cursor:pointer;${isServiceBusy(svc.id) ? 'opacity:0.5;cursor:not-allowed;' : ''}`">
                  <LoaderCircle v-if="isServiceBusy(svc.id)" :size="11" class="animate-spin" />
                  <Undo2 v-else :size="11" /> {{ isServiceBusy(svc.id) ? 'Saving...' : 'Undo' }}
                </button>
                <span v-if="svc.status === 'Completed' && svc.item_collected"
                  style="display:inline-flex;align-items:center;gap:4px;background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;padding:5px 10px;border-radius:7px;font-size:11px;font-weight:700;">
                  <CheckCircle :size="11" /> Collected
                </span>
                <button v-if="svc.status !== 'Completed'" @click="openNoPart(svc._order, svc)"
                  :disabled="Boolean(svc.has_pending_justification || svc.has_approved_justification || svc.parts_used?.length)"
                  :title="svc.parts_used?.length ? 'Parts already logged for this service' : (svc.has_approved_justification ? 'No-part justification approved' : (svc.has_pending_justification ? 'Justification pending approval' : 'Submit no-part justification'))"
                  :style="`display:inline-flex;align-items:center;gap:4px;border-radius:7px;padding:5px 9px;font-size:11px;font-weight:700;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.15s;` +
                    (svc.has_pending_justification || svc.has_approved_justification || svc.parts_used?.length
                      ? 'background:#F4EFE8;color:#766770;border:1px solid #E3DAD0;opacity:0.45;filter:grayscale(1);cursor:not-allowed;'
                      : 'background:#FAF7F2;color:#4A3D44;border:1px solid #E3DAD0;cursor:pointer;')">
                  <Ban :size="11" /> No Part
                </button>
                <button v-if="svc.status !== 'Completed'" @click="openPartModal(svc._order, svc)"
                  style="display:inline-flex;align-items:center;gap:4px;background:#FAF7F2;color:#4A3D44;border:1px solid #E3DAD0;padding:5px 9px;border-radius:7px;font-size:11px;font-weight:700;cursor:pointer;">
                  <Package :size="11" /> Select Part
                </button>
                <button v-if="svc.status !== 'Completed'" @click="openSpoilt(svc._order, svc)"
                  style="display:inline-flex;align-items:center;gap:4px;background:#FAF7F2;color:#4A3D44;border:1px solid #E3DAD0;padding:5px 9px;border-radius:7px;font-size:11px;font-weight:700;cursor:pointer;">
                  <AlertTriangle :size="11" /> Spoilt
                </button>
                <button v-if="svc.parts_used?.length" @click="toggleParts(svc.id)"
                  style="display:inline-flex;align-items:center;gap:4px;background:#F3F0FF;color:#63173F;border:1px solid #E5CAD8;padding:5px 9px;border-radius:7px;font-size:11px;font-weight:700;cursor:pointer;">
                  <ChevronDown :size="11" :style="expandedParts.has(svc.id) ? 'transform:rotate(180deg);transition:.2s' : 'transition:.2s'" />
                  Parts ({{ svc.parts_used.length }})
                </button>
              </div>

              <!-- Approved No-Part Justification -->
              <div v-if="svc.has_approved_justification"
                style="margin-top:8px;padding:7px 10px;background:#F0FDF4;border:1px solid #BBF7D0;border-radius:9px;font-size:11px;font-weight:700;color:#16A34A;display:flex;align-items:center;justify-content:space-between;gap:6px">
                <div style="display:flex;align-items:center;gap:6px;">
                  <Ban :size="12" />
                  <span>No Part Required (Approved)</span>
                </div>
                <button v-if="!['Completed', 'Void', 'Returned'].includes(svc.status) && !svc.item_collected" @click="undoNoPart(svc)"
                  title="Remove this no-part justification"
                  style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:6px;padding:3px 8px;font-size:10px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:3px;flex-shrink:0;">
                  <Undo2 :size="9" /> Undo
                </button>
              </div>

              <!-- Pending No-Part Justification -->
              <div v-else-if="svc.has_pending_justification"
                style="margin-top:8px;background:#FFFBEB;border:1px solid #FCD34D;border-radius:9px;padding:7px 10px;display:flex;align-items:flex-start;justify-content:space-between;gap:7px;">
                <div style="display:flex;align-items:flex-start;gap:7px;">
                  <Clock :size="13" style="color:#D97706;flex-shrink:0;margin-top:2px;" />
                  <div>
                    <div style="font-size:11px;font-weight:700;color:#92400E;">No Part Justification: Pending Approval</div>
                    <div v-if="svc.pending_reason" style="font-size:10px;color:#92400E;margin-top:1px;">{{ svc.pending_reason }}</div>
                  </div>
                </div>
                <button v-if="!['Completed', 'Void', 'Returned'].includes(svc.status) && !svc.item_collected" @click="undoNoPart(svc)"
                  title="Cancel this pending justification"
                  style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:6px;padding:3px 8px;font-size:10px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:3px;flex-shrink:0;">
                  <Undo2 :size="9" /> Undo
                </button>
              </div>

              <!-- Collapsible Parts Used Section -->
              <div v-if="expandedParts.has(svc.id) && svc.parts_used?.length"
                style="margin-top:8px;border-radius:10px;overflow:hidden;border:1px solid #E3DAD0;">
                <div v-for="part in svc.parts_used" :key="part.id"
                  :style="'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-bottom:1px solid #F4EFE8;' + partRowBg(part.part_type)">
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;flex-wrap:wrap;">
                      <span :style="partTypeBadge(part.part_type)">{{ partTypeLabel(part.part_type) }}</span>
                      <span style="font-size:12px;font-weight:700;color:#1D1419;">{{ part.part_name }}</span>
                    </div>
                    <div style="font-size:10px;color:#766770;">Qty: {{ part.qty }}{{ part.notes ? ' · ' + part.notes : '' }}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                    <span style="font-size:10px;color:#766770;">{{ formatTime(part.created_at) }}</span>
                    <button v-if="part.part_type === 'normal'" @click="undoPart(part.id)"
                      style="display:inline-flex;align-items:center;gap:3px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;padding:3px 8px;border-radius:6px;font-size:10px;font-weight:700;cursor:pointer;">
                      <Undo2 :size="9" /> Undo
                    </button>
                    <button v-else-if="part.part_type === 'spoilt' && (!part.spoilt_status || part.spoilt_status === 'pending_review')"
                      @click="undoSpoiltPart(part.spoilt_part_id || part.id, part)"
                      style="display:inline-flex;align-items:center;gap:3px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;padding:3px 8px;border-radius:6px;font-size:10px;font-weight:700;cursor:pointer;"
                      title="Undo both this spoilt part and its replacement from inventory">
                      <Undo2 :size="9" /> Undo Spoilt
                    </button>
                    <span v-else-if="part.part_type === 'replacement'" style="font-size:10px;font-weight:600;color:#766770;font-style:italic;">
                      (Linked to spoilt)
                    </span>
                    <button v-else-if="!part.spoilt_status || part.spoilt_status === 'pending_review'" @click="undoPart(part.id)"
                      style="display:inline-flex;align-items:center;gap:3px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;padding:3px 8px;border-radius:6px;font-size:10px;font-weight:700;cursor:pointer;">
                      <Undo2 :size="9" /> Undo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Collapsed Summary Bar -->
          <div v-else @click="toggleTicketCollapse(ticket.key)"
            style="padding:9px 16px;font-size:12px;color:#766770;cursor:pointer;display:flex;align-items:center;justify-content:space-between;">
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ ticket.services.map(s => s.service_name).join(' · ') }}</span>
            <span style="font-size:11px;font-weight:700;color:#7A1E4E;flex-shrink:0;margin-left:8px;">Expand</span>
          </div>
        </div>
      </TransitionGroup>

      <!-- Work Tab Pagination -->
      <div v-if="workTotalPages > 1"
        style="margin-top:18px;display:flex;align-items:center;justify-content:space-between;background:#fff;border:1px solid #E3DAD0;border-radius:12px;padding:10px 16px;flex-wrap:wrap;gap:10px;">
        <span style="font-size:12px;color:#766770;font-weight:600;">
          Showing {{ workStartIndex + 1 }}–{{ Math.min(workEndIndex, filteredWorkTickets.length) }} of {{ filteredWorkTickets.length }} tickets
        </span>
        <div style="display:flex;align-items:center;gap:6px;">
          <button @click="workPage = Math.max(1, workPage - 1)" :disabled="workPage <= 1"
            :style="`padding:6px 12px;border-radius:8px;border:1px solid #E3DAD0;background:#fff;font-size:12px;font-weight:700;color:#334155;cursor:pointer;${workPage <= 1 ? 'opacity:0.45;cursor:not-allowed;' : ''}`">
            Prev
          </button>
          <span style="font-size:12px;font-weight:700;color:#1D1419;padding:0 8px;">Page {{ workPage }} / {{ workTotalPages }}</span>
          <button @click="workPage = Math.min(workTotalPages, workPage + 1)" :disabled="workPage >= workTotalPages"
            :style="`padding:6px 12px;border-radius:8px;border:1px solid #E3DAD0;background:#fff;font-size:12px;font-weight:700;color:#334155;cursor:pointer;${workPage >= workTotalPages ? 'opacity:0.45;cursor:not-allowed;' : ''}`">
            Next
          </button>
        </div>
      </div>
    </div>

    <!-- ── History tab (collapsible, neatly arranged ledger) ─────────────────────── -->
    <div v-else-if="activeTab === 'history'">
      <!-- Search & Controls Bar -->
      <div style="background:#fff;border:1px solid #E3DAD0;border-radius:14px;padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="position:relative;flex:1;min-width:220px;">
          <Search :size="14" style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#766770;" aria-hidden="true" />
          <input v-model="historySearch" @input="historyPage = 1" placeholder="Search by ticket ID, customer name, phone, device or service..."
            style="width:100%;box-sizing:border-box;padding:8px 12px 8px 32px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;outline:none;background:#fff;color:#1D1419;" />
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <button
            v-if="paginatedHistoryTickets.length > 0"
            type="button"
            @click="toggleAllHistoryTickets"
            style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:1px solid #E3DAD0;border-radius:8px;font-size:12px;font-weight:600;color:#4A3D44;background:#FAF7F2;cursor:pointer;white-space:nowrap;transition:background-color 0.15s,border-color 0.15s;"
          >
            <ChevronDown :size="13" :style="allHistoryExpanded ? 'transform:rotate(0deg);transition:transform 0.18s' : 'transform:rotate(-90deg);transition:transform 0.18s'" aria-hidden="true" />
            <span>{{ allHistoryExpanded ? 'Collapse all' : 'Expand all' }}</span>
          </button>
          <span style="font-size:12px;font-weight:600;color:#766770;">Per page</span>
          <select v-model.number="historyPerPage" @change="historyPage = 1"
            style="padding:6px 10px;border:1px solid #E3DAD0;border-radius:8px;font-size:12px;font-weight:700;color:#1D1419;background:#fff;outline:none;cursor:pointer;">
            <option :value="12">12</option>
            <option :value="24">24</option>
            <option :value="48">48</option>
          </select>
          <span style="font-size:12px;font-weight:700;color:#1D1419;background:#F4EFE8;border:1px solid #E3DAD0;padding:5px 10px;border-radius:99px;font-variant-numeric:tabular-nums;">
            Total: {{ historyTotal }}
          </span>
        </div>
      </div>

      <div v-if="historyLoading" style="background:#fff;border-radius:14px;border:1px solid #E3DAD0;overflow:hidden;">
        <div v-for="i in 4" :key="i" :style="`padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;${i > 1 ? 'border-top:1px solid #E3DAD0;' : ''}`">
          <div style="display:flex;align-items:center;gap:12px;flex:1;">
            <div class="skeleton" style="height:22px;width:110px;border-radius:6px;"></div>
            <div class="skeleton" style="height:14px;width:160px;border-radius:6px;"></div>
            <div class="skeleton" style="height:22px;width:100px;border-radius:6px;"></div>
          </div>
          <div class="skeleton" style="height:20px;width:90px;border-radius:99px;"></div>
        </div>
      </div>

      <div v-else-if="paginatedHistoryTickets.length === 0"
        style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:60px;background:#fff;border-radius:14px;border:1px solid #E3DAD0;">
        <CheckCircle :size="40" style="color:#D2C5B8;margin-bottom:12px;" aria-hidden="true" />
        <p style="color:#766770;font-weight:600;font-size:14px;margin:0;">No completed tickets match your search</p>
      </div>

      <div v-else style="background:#fff;border-radius:14px;border:1px solid #E3DAD0;box-shadow:0 1px 2px rgba(29,20,25,0.04);overflow:hidden;">
        <div
          v-for="(ticket, tIdx) in paginatedHistoryTickets"
          :key="ticket.key"
          :style="tIdx > 0 ? 'border-top:1px solid #E3DAD0;' : ''"
        >
          <!-- Always-visible compact summary row -->
          <button
            type="button"
            @click="toggleHistoryTicket(ticket.key)"
            :aria-expanded="expandedHistoryTickets.has(ticket.key)"
            :style="`width:100%;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:14px 18px;border:none;text-align:left;cursor:pointer;transition:background-color 0.15s;${expandedHistoryTickets.has(ticket.key) ? 'background:#FAF7F2;' : 'background:#fff;'}`"
          >
            <!-- Left: Chevron + Ticket ID + Customer + Device -->
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1 1 300px;flex-wrap:wrap;">
              <span
                aria-hidden="true"
                style="width:26px;height:26px;border-radius:7px;background:#F4EFE8;border:1px solid #E3DAD0;color:#4A3D44;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;"
              >
                <ChevronDown
                  :size="14"
                  :style="expandedHistoryTickets.has(ticket.key) ? 'transform:rotate(0deg);transition:transform 0.18s;' : 'transform:rotate(-90deg);transition:transform 0.18s;'"
                />
              </span>
              <code style="font-family:var(--font-mono);font-size:11.5px;font-weight:600;background:#F7EAF0;border:1px solid #E5CAD8;color:#7A1E4E;padding:2px 8px;border-radius:6px;flex-shrink:0;">
                {{ ticket.ticket_id }}
              </code>
              <div style="min-width:0;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;">
                <span style="font-size:13.5px;font-weight:700;color:#1D1419;white-space:nowrap;">{{ ticket.customer_name }}</span>
                <span v-if="ticket.customer_phone" style="font-size:11.5px;color:#766770;white-space:nowrap;font-variant-numeric:tabular-nums;">{{ ticket.customer_phone }}</span>
              </div>
              <span style="display:inline-flex;align-items:center;gap:5px;background:#1D1419;color:#FAF7F2;font-size:11px;font-weight:600;padding:3px 9px;border-radius:6px;flex-shrink:0;">
                <Smartphone :size="11" aria-hidden="true" />
                {{ ticket.hasMultipleDevices ? `${ticket.deviceList.length} Devices` : (ticket.device || 'Unknown device') }}
              </span>
            </div>

            <!-- Middle: Brief service summary when collapsed -->
            <div
              v-if="!expandedHistoryTickets.has(ticket.key)"
              style="flex:1 1 180px;min-width:0;font-size:12.5px;color:#766770;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"
            >
              {{ ticket.services.map(s => s.service_name).join(', ') }}
            </div>

            <!-- Right: Count + Total + Time -->
            <div style="display:flex;align-items:center;gap:12px;flex-shrink:0;margin-left:auto;">
              <span style="font-size:11px;font-weight:700;background:#EBF7F0;color:#1D6F42;border:1px solid #C3E6D1;padding:3px 9px;border-radius:99px;white-space:nowrap;font-variant-numeric:tabular-nums;">
                {{ ticket.services.length }} completed
              </span>
              <span style="font-size:13px;font-weight:700;color:#1D1419;font-variant-numeric:tabular-nums;min-width:74px;text-align:right;">
                {{ formatCost(ticketTotalCost(ticket)) }}
              </span>
              <span style="font-size:11.5px;color:#766770;white-space:nowrap;min-width:68px;text-align:right;">
                {{ timeAgo(ticket.updated_at) }}
              </span>
            </div>
          </button>

          <!-- Collapsible Details Panel -->
          <div
            v-if="expandedHistoryTickets.has(ticket.key)"
            style="background:#FAF7F2;border-top:1px solid #E3DAD0;padding:12px 18px 16px;"
          >
            <!-- Device metadata chips -->
            <div
              v-if="ticket.color || ticket.passcode || ticket.condition"
              style="margin-bottom:10px;display:flex;flex-wrap:wrap;gap:6px;"
            >
              <span v-if="ticket.color" style="display:inline-flex;align-items:center;gap:4px;background:#fff;border:1px solid #E3DAD0;color:#4A3D44;font-size:11px;font-weight:600;padding:3px 8px;border-radius:6px;">
                <Palette :size="10" aria-hidden="true" /> {{ ticket.color }}
              </span>
              <span v-if="ticket.passcode" style="display:inline-flex;align-items:center;gap:4px;background:#fff;border:1px solid #E3DAD0;color:#4A3D44;font-size:11px;font-weight:600;padding:3px 8px;border-radius:6px;">
                <Lock :size="10" aria-hidden="true" /> {{ ticket.passcode }}
              </span>
              <span v-if="ticket.condition" style="display:inline-flex;align-items:center;gap:4px;background:#fff;border:1px solid #E3DAD0;color:#4A3D44;font-size:11px;font-weight:600;padding:3px 8px;border-radius:6px;">
                <AlertTriangle :size="10" aria-hidden="true" /> {{ ticket.condition }}
              </span>
            </div>

            <!-- Completed Service Rows inside Ticket -->
            <div style="background:#fff;border:1px solid #E3DAD0;border-radius:10px;overflow:hidden;">
              <div
                v-for="(svc, sIdx) in ticket.services"
                :key="svc.id"
                :style="`padding:12px 16px;${sIdx > 0 ? 'border-top:1px solid #E3DAD0;' : ''}`"
              >
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:8px;flex-wrap:wrap;">
                  <div style="flex:1;min-width:180px;">
                    <div v-if="ticket.hasMultipleDevices && svc._order?.device" style="font-size:11px;font-weight:700;color:#7A1E4E;margin-bottom:2px;display:inline-flex;align-items:center;gap:4px;">
                      <Smartphone :size="10" aria-hidden="true" /> {{ svc._order.device }}
                    </div>
                    <div style="font-size:14px;font-weight:700;color:#1D1419;">{{ svc.service_name }}</div>
                    <div style="font-size:12px;color:#766770;margin-top:2px;font-variant-numeric:tabular-nums;">{{ formatCost(svc.cost) }}</div>
                  </div>
                  <span :style="`font-size:11px;font-weight:700;padding:3px 9px;border-radius:99px;flex-shrink:0;${svcStatusStyle(svc.status)}`">
                    {{ svc.status }}
                  </span>
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                  <button
                    v-if="svc.status === 'Completed' && !svc.item_collected"
                    type="button"
                    @click="undoComplete(svc._order, svc)"
                    :disabled="isServiceBusy(svc.id)"
                    :style="`display:inline-flex;align-items:center;gap:4px;background:#F4EFE8;color:#4A3D44;border:1px solid #D2C5B8;padding:5px 10px;border-radius:7px;font-size:11.5px;font-weight:700;cursor:pointer;${isServiceBusy(svc.id) ? 'opacity:0.5;cursor:not-allowed;' : ''}`"
                  >
                    <LoaderCircle v-if="isServiceBusy(svc.id)" :size="11" class="animate-spin" aria-hidden="true" />
                    <Undo2 v-else :size="11" aria-hidden="true" /> {{ isServiceBusy(svc.id) ? 'Saving...' : 'Undo' }}
                  </button>
                  <span
                    v-if="svc.status === 'Completed' && svc.item_collected"
                    style="display:inline-flex;align-items:center;gap:4px;background:#EBF7F0;color:#1D6F42;border:1px solid #C3E6D1;padding:5px 10px;border-radius:7px;font-size:11.5px;font-weight:700;"
                  >
                    <CheckCircle :size="11" aria-hidden="true" /> Collected
                  </span>
                  <button
                    v-if="svc.parts_used?.length"
                    type="button"
                    @click="toggleParts(svc.id)"
                    style="display:inline-flex;align-items:center;gap:5px;background:#F7EAF0;color:#7A1E4E;border:1px solid #E5CAD8;padding:5px 10px;border-radius:7px;font-size:11.5px;font-weight:700;cursor:pointer;"
                  >
                    <Package :size="12" style="color:#7A1E4E" aria-hidden="true" />
                    <span>{{ svc.parts_used.length }} Part{{ svc.parts_used.length !== 1 ? 's' : '' }}</span>
                    <ChevronDown :size="11" :style="expandedParts.has(svc.id) ? 'transform:rotate(180deg);transition:transform 0.18s' : 'transition:transform 0.18s'" aria-hidden="true" />
                  </button>
                </div>

                <!-- Collapsible Parts Used / Justification Section for History -->
                <div
                  v-if="expandedParts.has(svc.id) && svc.parts_used?.length"
                  style="margin-top:10px;border-radius:10px;overflow:hidden;border:1px solid #E3DAD0;background:#fff;"
                >
                  <div
                    v-for="part in svc.parts_used"
                    :key="part.id"
                    :style="'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-bottom:1px solid #F4EFE8;' + partRowBg(part.part_type)"
                  >
                    <div style="flex:1;min-width:0;">
                      <div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;flex-wrap:wrap;">
                        <span :style="partTypeBadge(part.part_type)">{{ partTypeLabel(part.part_type) }}</span>
                        <span style="font-size:12px;font-weight:700;color:#1D1419;">{{ part.part_name }}</span>
                        <span v-if="part.model" style="font-size:10.5px;color:#766770;background:#F4EFE8;padding:1px 5px;border-radius:4px">{{ part.model }}</span>
                      </div>
                      <div style="font-size:11px;color:#766770;">Qty: {{ part.qty }}{{ part.notes ? ', ' + part.notes : '' }}</div>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                      <span style="font-size:11px;color:#766770;">{{ formatTime(part.created_at) }}</span>
                    </div>
                  </div>
                </div>
                <div
                  v-else-if="svc.has_approved_justification"
                  style="margin-top:8px;padding:7px 10px;background:#EBF7F0;border:1px solid #C3E6D1;border-radius:8px;font-size:11.5px;font-weight:700;color:#1D6F42;display:flex;align-items:center;gap:6px"
                >
                  <Ban :size="12" aria-hidden="true" /> No Part Required (Approved)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination Footer -->
      <div v-if="historyTotalPages > 1"
        style="background:#fff;border:1px solid #E3DAD0;border-radius:14px;padding:12px 20px;margin-top:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="font-size:12px;font-weight:600;color:#766770;font-variant-numeric:tabular-nums;">
          Showing {{ historyTotal === 0 ? 0 : historyStartIndex + 1 }}–{{ Math.min(historyEndIndex, historyTotal) }} of {{ historyTotal }} items
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" @click="historyPage--" :disabled="historyPage <= 1"
            style="padding:6px 14px;border:1px solid #D2C5B8;border-radius:8px;font-size:12px;font-weight:700;background:#fff;cursor:pointer;color:#1D1419;"
            class="disabled:opacity-40">
            Previous
          </button>
          <span style="font-size:12px;font-weight:700;color:#1D1419;font-variant-numeric:tabular-nums;">
            Page {{ historyPage }} of {{ historyTotalPages }}
          </span>
          <button type="button" @click="historyPage++" :disabled="historyPage >= historyTotalPages"
            style="padding:6px 14px;border:1px solid #D2C5B8;border-radius:8px;font-size:12px;font-weight:700;background:#fff;cursor:pointer;color:#1D1419;"
            class="disabled:opacity-40">
            Next
          </button>
        </div>
      </div>
    </div>

    <!-- ── Factory Defects tab ───────────────────────────────────────── -->
    <div v-else-if="activeTab === 'defects'" style="background:#fff;border-radius:16px;border:1px solid #E3DAD0;box-shadow:0 1px 4px rgba(15,23,42,0.06);overflow:hidden;">
      <div style="padding:16px 20px;border-bottom:1px solid #F4EFE8;background:#FAF7F2;display:flex;align-items:center;justify-content:space-between;">
        <div>
          <h3 style="margin:0;font-size:15px;font-weight:800;color:#1D1419;">My Factory Defects</h3>
          <p style="margin:2px 0 0;font-size:12px;color:#766770;">Pending defective parts you reported. Undo if a mistake was made.</p>
        </div>
      </div>
      
      <div v-if="loadingDefects" style="padding:20px;">
        <div v-for="i in 3" :key="i" style="display:flex;gap:12px;margin-bottom:12px;">
          <div class="skeleton" style="height:40px;border-radius:8px;flex:1;"></div>
          <div class="skeleton" style="height:40px;border-radius:8px;width:100px;"></div>
          <div class="skeleton" style="height:40px;border-radius:8px;width:100px;"></div>
        </div>
      </div>
      <div v-else-if="factoryDefects.length === 0" style="padding:40px;text-align:center;color:#766770;font-size:13px;font-weight:600;">
        You have no pending factory defects.
      </div>
      <div v-else style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;min-width:600px">
          <thead>
            <tr style="background:#FAF7F2;border-bottom:1px solid #E3DAD0">
              <th style="padding:12px 20px;text-align:left;font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em">Part Details</th>
              <th style="padding:12px 20px;text-align:left;font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em">Qty Reported</th>
              <th style="padding:12px 20px;text-align:left;font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em">Notes</th>
              <th style="padding:12px 20px;text-align:right;font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em">Action</th>
            </tr>
          </thead>
          <TransitionGroup name="list" tag="tbody">
            <tr v-for="defect in factoryDefects" :key="defect.id" style="border-bottom:1px solid #F4EFE8;transition:background 0.15s">
              <td style="padding:16px 20px">
                <div style="font-size:13px;font-weight:700;color:#1D1419">{{ defect.spoilt_inventory?.name || 'Unknown Part' }}</div>
                <div style="font-size:11px;color:#766770;margin-top:2px">{{ defect.spoilt_inventory?.model || '' }} · {{ defect.spoilt_inventory?.category || '' }}</div>
              </td>
              <td style="padding:16px 20px">
                <span style="background:#FEF2F2;color:#DC2626;padding:4px 10px;border-radius:8px;font-size:13px;font-weight:800;display:inline-flex;align-items:center;gap:6px">
                  <AlertTriangle :size="12" /> {{ defect.quantity }}
                </span>
              </td>
              <td style="padding:16px 20px;font-size:12px;color:#4A3D44;">
                {{ defect.notes || '-' }}
              </td>
              <td style="padding:16px 20px;text-align:right">
                <button v-if="defect.status === 'pending_review'" @click="undoFactoryDefect(defect.id)"
                  style="background:#F4EFE8;color:#4A3D44;border:1px solid #D2C5B8;padding:7px 14px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">
                  <Undo2 :size="12" /> Undo
                </button>
                <span v-else style="font-size:11px;font-weight:700;color:#16A34A;background:#F0FDF4;padding:4px 10px;border-radius:20px;">
                  Returned to Supplier
                </span>
              </td>
            </tr>
          </TransitionGroup>
        </table>
      </div>
    </div>


    <!-- ── Part log modal ───────────────────────────────────────────── -->
    <div v-if="partModal.open"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);backdrop-filter:blur(4px);z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;"
      @click.self="closePartModal">
      <div style="background:#fff;border-radius:20px;width:100%;max-width:480px;max-height:90vh;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(15,23,42,0.3);">

        <!-- Modal header -->
        <div style="padding:20px 20px 14px;border-bottom:1px solid #F4EFE8;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;">
          <div>
            <div style="font-size:15px;font-weight:800;color:#1D1419;">Log Part Used</div>
            <div style="font-size:12px;color:#766770;margin-top:2px;">{{ partModal.svc?.service_name }}</div>
          </div>
          <button @click="closePartModal" style="background:#F4EFE8;border:none;width:32px;height:32px;border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;">
            <X :size="14" style="color:#766770;" />
          </button>
        </div>

        <!-- Search + category filter -->
        <div style="padding:12px 16px;border-bottom:1px solid #F4EFE8;display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0;">
          <div style="flex:1;min-width:160px;position:relative;">
            <Search :size="13" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#766770;" />
            <input v-model="partSearch" placeholder="Search parts..."
              style="width:100%;box-sizing:border-box;padding:8px 10px 8px 30px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;outline:none;" />
          </div>
          <select v-model="partCategory" @change="partSubcategory = ''"
            style="padding:8px 10px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;color:#4A3D44;background:#fff;outline:none;">
            <option value="">All</option>
            <option v-for="cat in inventoryCategories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
          <select v-if="partCategory && partSubcategories.length > 0" v-model="partSubcategory"
            style="padding:8px 10px;border:1px solid #E5CAD8;border-radius:10px;font-size:13px;color:#7A1E4E;background:#FAF7F2;outline:none;">
            <option value="">All Subcategories</option>
            <option v-for="sub in partSubcategories" :key="sub" :value="sub">{{ sub }}</option>
          </select>
        </div>

        <!-- Inventory multi-select list -->
        <div style="flex:1;overflow-y:auto;padding:10px 16px;">
          <div v-if="invLoading" style="padding:10px;">
            <div v-for="i in 3" :key="i" style="display:flex;align-items:center;gap:10px;padding:10px;margin-bottom:4px;border-radius:10px;border:1px solid #E3DAD0;background:#FAF7F2;">
              <div class="skeleton" style="width:18px;height:18px;border-radius:5px;"></div>
              <div style="flex:1;">
                <div class="skeleton" style="height:12px;width:60%;margin-bottom:6px;border-radius:4px;"></div>
                <div class="skeleton" style="height:10px;width:40%;border-radius:4px;"></div>
              </div>
              <div class="skeleton" style="width:50px;height:12px;border-radius:4px;"></div>
            </div>
          </div>
          <div v-else-if="filteredInventory.length === 0" style="text-align:center;padding:30px;color:#766770;font-size:13px;">No parts found</div>
          <div v-for="item in filteredInventory" :key="item.id"
            @click="togglePartSelection(item)"
            :style="`display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;cursor:pointer;margin-bottom:4px;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .1s;${isPartSelected(item.id) ? 'background:#F3F0FF;border:1px solid #7A1E4E;' : 'background:#FAF7F2;border:1px solid transparent;'}`">
            <div :style="`width:18px;height:18px;border-radius:5px;flex-shrink:0;display:flex;align-items:center;justify-content:center;${isPartSelected(item.id) ? 'background:#7A1E4E;border:2px solid #7A1E4E;' : 'border:2px solid #D2C5B8;background:#fff;'}`">
              <CheckCircle v-if="isPartSelected(item.id)" :size="12" style="color:#fff;" />
            </div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:700;color:#1D1419;">{{ item.name }}</div>
              <div style="font-size:11px;color:#766770;">{{ item.model || '' }} · {{ item.category }}{{ item.subcategory ? ' › ' + item.subcategory : '' }}</div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <div style="font-size:12px;font-weight:700;color:#7A1E4E;">{{ item.quantity }} in stock</div>
            </div>
          </div>
        </div>

        <!-- Selected parts cart -->
        <div v-if="selectedParts.length" style="padding:10px 16px;border-top:1px solid #F4EFE8;background:#FAFAFF;max-height:200px;overflow-y:auto;flex-shrink:0;">
          <div style="font-size:11px;font-weight:700;color:#7A1E4E;margin-bottom:8px;">Selected ({{ selectedParts.length }})</div>
          <div v-for="sel in selectedParts" :key="sel.inventory_id"
            style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
            <div style="flex:1;font-size:12px;font-weight:600;color:#1D1419;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ sel.part_name }}</div>
            <input v-model.number="sel.qty" type="number" min="1"
              style="width:52px;padding:4px 6px;border:1px solid #E5CAD8;border-radius:7px;font-size:12px;font-weight:700;color:#7A1E4E;text-align:center;outline:none;" />
            <button @click.stop="removePartSelection(sel.inventory_id)"
              style="background:#FEF2F2;border:none;color:#DC2626;border-radius:6px;width:24px;height:24px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
              <X :size="11" />
            </button>
          </div>
        </div>

        <!-- Error + submit -->
        <div style="padding:12px 16px;border-top:1px solid #F4EFE8;display:flex;flex-direction:column;gap:8px;flex-shrink:0;">
          <div v-if="partError" style="background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:8px 12px;font-size:12px;color:#DC2626;font-weight:600;">
            {{ partError }}
          </div>
          <button @click="submitParts"
            :disabled="!selectedParts.length || partSaving"
            :style="`background:linear-gradient(135deg,#7A1E4E,#63173F);color:#fff;border:none;padding:11px;border-radius:11px;font-size:14px;font-weight:700;cursor:pointer;transition:opacity .15s;${(!selectedParts.length || partSaving) ? 'opacity:0.5;cursor:not-allowed;' : ''}`">
            {{ partSaving ? 'Logging parts...' : `Log ${selectedParts.length || ''} Part${selectedParts.length !== 1 ? 's' : ''}` }}
          </button>
        </div>
      </div>
    </div>

    <!-- ── No Part modal ───────────────────────────────────────────── -->
    <div v-if="noPartModal.open"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);backdrop-filter:blur(4px);z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;"
      @click.self="closeNoPart">
      <div style="background:#fff;border-radius:20px;width:100%;max-width:420px;box-shadow:0 20px 60px rgba(15,23,42,0.3);">
        <div style="padding:20px 20px 14px;border-bottom:1px solid #F4EFE8;display:flex;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-size:15px;font-weight:800;color:#1D1419;">No Part Justification</div>
            <div style="font-size:12px;color:#766770;margin-top:2px;">{{ noPartModal.svc?.service_name }}</div>
          </div>
          <button @click="closeNoPart" style="background:#F4EFE8;border:none;width:32px;height:32px;border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;">
            <X :size="14" style="color:#766770;" />
          </button>
        </div>
        <div style="padding:16px 20px 20px;display:flex;flex-direction:column;gap:12px;">
          <div style="background:#FFFBEB;border:1px solid #FCD34D;border-radius:10px;padding:10px 12px;font-size:12px;color:#92400E;">
            Explain why no physical part is needed for this service. An admin will review and approve your reason.
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;display:block;margin-bottom:6px;">Reason</label>
            <textarea v-model="noPartForm.reason" rows="3" placeholder="e.g. Software issue only, no hardware part required..."
              style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;outline:none;resize:vertical;font-family:inherit;"></textarea>
          </div>
          <div v-if="noPartError" style="background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:8px 12px;font-size:12px;color:#DC2626;font-weight:600;">{{ noPartError }}</div>
          <button @click="submitNoPart"
            :disabled="!noPartForm.reason.trim() || noPartSaving"
            :style="`background:linear-gradient(135deg,#F97316,#EA580C);color:#fff;border:none;padding:11px;border-radius:11px;font-size:14px;font-weight:700;cursor:pointer;transition:opacity .15s;${(!noPartForm.reason.trim() || noPartSaving) ? 'opacity:0.5;cursor:not-allowed;' : ''}`">
            {{ noPartSaving ? 'Submitting...' : 'Submit Justification' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ── Spoilt Part modal ─────────────────────────────────────────── -->
    <div v-if="spoiltModal.open"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);backdrop-filter:blur(4px);z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;"
      @click.self="closeSpoilt">
      <div style="background:#fff;border-radius:20px;width:100%;max-width:440px;max-height:90vh;overflow-y:auto;box-shadow:0 20px 60px rgba(15,23,42,0.3);">

        <!-- Header -->
        <div style="padding:18px 20px 14px;border-bottom:1px solid #F4EFE8;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:#fff;border-radius:20px 20px 0 0;z-index:1;">
          <div>
            <div style="font-size:15px;font-weight:800;color:#1D1419;">Report Spoilt Part</div>
            <div style="font-size:12px;color:#766770;margin-top:2px;">{{ spoiltModal.svc?.service_name }}</div>
          </div>
          <button @click="closeSpoilt" style="background:#F4EFE8;border:none;width:32px;height:32px;border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;">
            <X :size="14" style="color:#766770;" />
          </button>
        </div>

        <div style="padding:16px 20px 20px;display:flex;flex-direction:column;gap:13px;">

          <!-- Part type -->
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:8px;">Whose part was it?</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button v-for="opt in spoiltTypeOpts" :key="opt.value" @click="spoiltForm.type = opt.value"
                :style="`border-radius:9px;padding:10px 6px;font-size:11px;font-weight:700;cursor:pointer;border:2px solid;text-align:center;transition:.15s;` +
                  (spoiltForm.type === opt.value ? opt.activeStyle : 'background:#FAF7F2;border-color:#E3DAD0;color:#766770;')">
                {{ opt.label }}
              </button>
            </div>
          </div>

          <!-- Shop part: multi-select from inventory (same style as Select Part) -->
          <div v-if="spoiltForm.type === 'shop_part'">
            <label style="font-size:11px;font-weight:700;color:#766770;display:block;margin-bottom:6px;">
              Which stock item(s) were spoilt? <span style="font-weight:500;color:#766770;">(select one or more)</span>
            </label>
            <!-- Search + category -->
            <div style="display:flex;gap:8px;margin-bottom:8px;">
              <div style="flex:1;position:relative;">
                <Search :size="13" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#766770;" />
                <input v-model="spoiltInvSearch" placeholder="Search parts..."
                  style="width:100%;box-sizing:border-box;padding:8px 10px 8px 30px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;outline:none;" />
              </div>
              <select v-model="spoiltInvCategory"
                style="padding:8px 10px;border:1px solid #E3DAD0;border-radius:10px;font-size:12px;color:#4A3D44;background:#fff;outline:none;">
                <option value="">All</option>
                <option v-for="cat in inventoryCategories" :key="cat" :value="cat">{{ cat }}</option>
              </select>
            </div>
            <!-- List -->
            <div style="border:1px solid #E3DAD0;border-radius:10px;max-height:190px;overflow-y:auto;">
              <div v-if="invLoading" style="padding:10px;">
                <div v-for="i in 3" :key="i" style="display:flex;align-items:center;gap:10px;padding:10px;margin-bottom:4px;border-radius:8px;background:#FAF7F2;">
                  <div class="skeleton" style="width:18px;height:18px;border-radius:5px;"></div>
                  <div style="flex:1;">
                    <div class="skeleton" style="height:12px;width:60%;margin-bottom:6px;border-radius:4px;"></div>
                    <div class="skeleton" style="height:10px;width:40%;border-radius:4px;"></div>
                  </div>
                </div>
              </div>
              <div v-else-if="filteredSpoiltInv.length === 0" style="padding:20px;text-align:center;font-size:12px;color:#766770;">No parts found</div>
              <div v-for="item in filteredSpoiltInv" :key="item.id" @click="toggleSpoiltItem(item)"
                :style="'cursor:pointer;display:flex;align-items:center;gap:10px;padding:10px;margin:4px;border-radius:8px;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .1s;' + (spoiltItemSelected(item.id) ? 'background:#FFF7ED;border:1px solid #F97316;' : 'background:#FAF7F2;border:1px solid transparent;')">
                <div :style="'width:18px;height:18px;border-radius:5px;flex-shrink:0;display:flex;align-items:center;justify-content:center;' + (spoiltItemSelected(item.id) ? 'background:#D97706;border:2px solid #D97706;' : 'border:2px solid #D2C5B8;background:#fff;')">
                  <CheckCircle v-if="spoiltItemSelected(item.id)" :size="12" style="color:#fff;" />
                </div>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:13px;font-weight:700;color:#1D1419;">{{ item.name }}</div>
                  <div style="font-size:11px;color:#766770;">{{ item.model || '' }}{{ item.category ? ' · ' + item.category : '' }}</div>
                </div>
                <div style="text-align:right;flex-shrink:0;">
                  <div style="font-size:12px;font-weight:700;color:#D97706;">{{ item.quantity }} in stock</div>
                </div>
              </div>
            </div>
            <!-- Cart -->
            <div v-if="selectedSpoiltItems.length" style="margin-top:8px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:10px;padding:10px;">
              <div style="font-size:11px;font-weight:700;color:#D97706;margin-bottom:8px;">Selected spoilt ({{ selectedSpoiltItems.length }})</div>
              <div v-for="si in selectedSpoiltItems" :key="si.inventory_id"
                style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                <div style="flex:1;font-size:12px;font-weight:600;color:#1D1419;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ si.name }}</div>
                <input v-model.number="si.qty" type="number" min="1"
                  style="width:52px;padding:4px 6px;border:1px solid #FDE68A;border-radius:7px;font-size:12px;font-weight:700;color:#D97706;text-align:center;outline:none;" />
                <button @click.stop="removeSpoiltItem(si.inventory_id)"
                  style="background:#FEF2F2;border:none;color:#DC2626;border-radius:6px;width:24px;height:24px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  <X :size="11" />
                </button>
              </div>
            </div>
          </div>

          <!-- Customer/factory part: manual name -->
          <div v-else>
            <label style="font-size:11px;font-weight:700;color:#766770;display:block;margin-bottom:6px;">Describe the spoilt part</label>
            <input v-model="spoiltForm.part_name" placeholder="e.g. Customer's iPhone 13 Pro screen"
              style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;outline:none;" />
          </div>

          <!-- What happened -->
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;display:block;margin-bottom:6px;">What happened?</label>
            <textarea v-model="spoiltForm.notes" rows="2" placeholder="Briefly describe how the part was spoilt..."
              style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;outline:none;resize:none;font-family:inherit;"></textarea>
          </div>

          <div style="border-top:1px solid #F4EFE8;"></div>

          <!-- Replacement type -->
          <div>
            <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:8px;">Was it replaced?</label>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
              <button v-for="opt in replacementTypeOpts" :key="opt.value" @click="spoiltForm.replacement_type = opt.value; selectedReplacementItems = []"
                :style="`border-radius:9px;padding:9px 4px;font-size:11px;font-weight:700;cursor:pointer;border:2px solid;text-align:center;transition:.15s;` +
                  (spoiltForm.replacement_type === opt.value ? opt.activeStyle : 'background:#FAF7F2;border-color:#E3DAD0;color:#766770;')">
                {{ opt.label }}
              </button>
            </div>
          </div>

          <!-- Inventory replacement: multi-select (same style as Select Part) -->
          <div v-if="spoiltForm.replacement_type === 'inventory'">
            <label style="font-size:11px;font-weight:700;color:#766770;display:block;margin-bottom:6px;">
              Pick replacement from stock <span style="font-weight:500;color:#766770;">(select one or more)</span>
            </label>
            <!-- Search + category -->
            <div style="display:flex;gap:8px;margin-bottom:8px;">
              <div style="flex:1;position:relative;">
                <Search :size="13" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#766770;" />
                <input v-model="replacementInvSearch" placeholder="Search parts..."
                  style="width:100%;box-sizing:border-box;padding:8px 10px 8px 30px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;outline:none;" />
              </div>
              <select v-model="replacementInvCategory"
                style="padding:8px 10px;border:1px solid #E3DAD0;border-radius:10px;font-size:12px;color:#4A3D44;background:#fff;outline:none;">
                <option value="">All</option>
                <option v-for="cat in inventoryCategories" :key="cat" :value="cat">{{ cat }}</option>
              </select>
            </div>
            <!-- List -->
            <div style="border:1px solid #E3DAD0;border-radius:10px;max-height:190px;overflow-y:auto;">
              <div v-if="invLoading" style="padding:10px;">
                <div v-for="i in 3" :key="i" style="display:flex;align-items:center;gap:10px;padding:10px;margin-bottom:4px;border-radius:8px;background:#FAF7F2;">
                  <div class="skeleton" style="width:18px;height:18px;border-radius:5px;"></div>
                  <div style="flex:1;">
                    <div class="skeleton" style="height:12px;width:60%;margin-bottom:6px;border-radius:4px;"></div>
                    <div class="skeleton" style="height:10px;width:40%;border-radius:4px;"></div>
                  </div>
                </div>
              </div>
              <div v-else-if="filteredReplacementInv.length === 0" style="padding:20px;text-align:center;font-size:12px;color:#766770;">No parts found</div>
              <div v-for="item in filteredReplacementInv" :key="item.id" @click="toggleReplacementItem(item)"
                :style="'cursor:pointer;display:flex;align-items:center;gap:10px;padding:10px;margin:4px;border-radius:8px;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .1s;' + (replacementItemSelected(item.id) ? 'background:#F7EAF0;border:1px solid #7A1E4E;' : 'background:#FAF7F2;border:1px solid transparent;')">
                <div :style="'width:18px;height:18px;border-radius:5px;flex-shrink:0;display:flex;align-items:center;justify-content:center;' + (replacementItemSelected(item.id) ? 'background:#7A1E4E;border:2px solid #7A1E4E;' : 'border:2px solid #D2C5B8;background:#fff;')">
                  <CheckCircle v-if="replacementItemSelected(item.id)" :size="12" style="color:#fff;" />
                </div>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:13px;font-weight:700;color:#1D1419;">{{ item.name }}</div>
                  <div style="font-size:11px;color:#766770;">{{ item.model || '' }}{{ item.category ? ' · ' + item.category : '' }}</div>
                </div>
                <div style="text-align:right;flex-shrink:0;">
                  <div style="font-size:12px;font-weight:700;color:#7A1E4E;">{{ item.quantity }} in stock</div>
                </div>
              </div>
            </div>
            <!-- Cart -->
            <div v-if="selectedReplacementItems.length" style="margin-top:8px;background:#F7EAF0;border:1px solid #E5CAD8;border-radius:10px;padding:10px;">
              <div style="font-size:11px;font-weight:700;color:#7A1E4E;margin-bottom:8px;">Selected replacement ({{ selectedReplacementItems.length }})</div>
              <div v-for="ri in selectedReplacementItems" :key="ri.inventory_id"
                style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                <div style="flex:1;font-size:12px;font-weight:600;color:#1D1419;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ ri.name }}</div>
                <input v-model.number="ri.qty" type="number" min="1"
                  style="width:52px;padding:4px 6px;border:1px solid #E5CAD8;border-radius:7px;font-size:12px;font-weight:700;color:#7A1E4E;text-align:center;outline:none;" />
                <button @click.stop="removeReplacementItem(ri.inventory_id)"
                  style="background:#FEF2F2;border:none;color:#DC2626;border-radius:6px;width:24px;height:24px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  <X :size="11" />
                </button>
              </div>
            </div>
          </div>

          <!-- External replacement -->
          <div v-if="spoiltForm.replacement_type === 'external'" style="display:flex;flex-direction:column;gap:8px;">
            <div>
              <label style="font-size:11px;font-weight:700;color:#766770;display:block;margin-bottom:5px;">Replacement Part Name</label>
              <input v-model="spoiltForm.replacement_name" placeholder="e.g. iPhone 13 screen (aftermarket)"
                style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;outline:none;" />
            </div>
            <div>
              <label style="font-size:11px;font-weight:700;color:#766770;display:block;margin-bottom:5px;">Cost Paid (₦)</label>
              <input v-model.number="spoiltForm.replacement_cost" type="number" min="0" placeholder="0"
                style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;outline:none;" />
            </div>
          </div>

          <!-- Error -->
          <div v-if="spoiltError" style="background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:8px 12px;font-size:12px;color:#DC2626;font-weight:600;">{{ spoiltError }}</div>

          <button @click="submitSpoilt" :disabled="spoiltDisabled || spoiltSaving"
            :style="`background:linear-gradient(135deg,#DC2626,#B91C1C);color:#fff;border:none;padding:11px;border-radius:11px;font-size:14px;font-weight:700;cursor:pointer;transition:opacity .15s;${(spoiltDisabled || spoiltSaving) ? 'opacity:0.5;cursor:not-allowed;' : ''}`">
            {{ spoiltSaving ? 'Reporting...' : 'Report Spoilt Part' }}
          </button>
        </div>
      </div>
    </div>

  </div>
    <!-- ── Factory Defect modal ─────────────────────────────────────────── -->
    <div v-if="factoryDefectModal.open"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);backdrop-filter:blur(4px);z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;"
      @click.self="closeFactoryDefectModal">
      <div style="background:#fff;border-radius:20px;width:100%;max-width:480px;max-height:90vh;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(15,23,42,0.3);">

        <!-- Header -->
        <div style="padding:20px 20px 14px;border-bottom:1px solid #F4EFE8;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;">
          <div>
            <div style="font-size:15px;font-weight:800;color:#1D1419;">Report Factory Defect</div>
            <div style="font-size:12px;color:#766770;margin-top:2px;">Log parts that arrived dead/broken from supplier</div>
          </div>
          <button @click="closeFactoryDefectModal" style="background:#F4EFE8;border:none;width:32px;height:32px;border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;">
            <X :size="14" style="color:#766770;" />
          </button>
        </div>

        <!-- Search + filter -->
        <div style="padding:12px 16px;border-bottom:1px solid #F4EFE8;display:flex;gap:8px;flex-shrink:0;">
          <div style="flex:1;position:relative;">
            <Search :size="13" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#766770;" />
            <input v-model="fdSearch" placeholder="Search factory defective part..."
              style="width:100%;box-sizing:border-box;padding:8px 10px 8px 30px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;outline:none;" />
          </div>
          <select v-model="fdCategory"
            style="padding:8px 10px;border:1px solid #E3DAD0;border-radius:10px;font-size:13px;color:#4A3D44;background:#fff;outline:none;">
            <option value="">All Categories</option>
            <option v-for="cat in inventoryCategories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
        </div>

        <!-- Inventory List -->
        <div style="flex:1;overflow-y:auto;padding:10px 16px;">
          <div v-if="invLoading" style="padding:10px;">
            <div v-for="i in 3" :key="i" style="display:flex;align-items:center;gap:10px;padding:10px;margin-bottom:4px;border-radius:10px;border:1px solid #E3DAD0;background:#FAF7F2;">
              <div class="skeleton" style="width:18px;height:18px;border-radius:5px;"></div>
              <div style="flex:1;">
                <div class="skeleton" style="height:12px;width:60%;margin-bottom:6px;border-radius:4px;"></div>
                <div class="skeleton" style="height:10px;width:40%;border-radius:4px;"></div>
              </div>
              <div class="skeleton" style="width:50px;height:12px;border-radius:4px;"></div>
            </div>
          </div>
          <div v-else-if="fdFilteredInventory.length === 0" style="text-align:center;padding:30px;color:#766770;font-size:13px;">No parts found</div>
          <div v-for="item in fdFilteredInventory" :key="item.id"
            @click="factoryDefectModal.inventory_id = item.id"
            :style="`display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;cursor:pointer;margin-bottom:4px;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s .1s;${factoryDefectModal.inventory_id === item.id ? 'background:#F3F0FF;border:1px solid #7A1E4E;' : 'background:#FAF7F2;border:1px solid transparent;'}`">
            <div :style="`width:18px;height:18px;border-radius:5px;flex-shrink:0;display:flex;align-items:center;justify-content:center;${factoryDefectModal.inventory_id === item.id ? 'background:#7A1E4E;border:2px solid #7A1E4E;' : 'border:2px solid #D2C5B8;background:#fff;'}`">
              <CheckCircle v-if="factoryDefectModal.inventory_id === item.id" :size="12" style="color:#fff;" />
            </div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:700;color:#1D1419;">{{ item.name }}</div>
              <div style="font-size:11px;color:#766770;">{{ item.model || '' }} · {{ item.category }}{{ item.subcategory ? ' › ' + item.subcategory : '' }}</div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <div style="font-size:12px;font-weight:700;color:#7A1E4E;">{{ item.quantity }} in stock</div>
            </div>
          </div>
        </div>

        <!-- Form fields -->
        <div style="padding:12px 16px;border-top:1px solid #F4EFE8;display:flex;flex-direction:column;gap:10px;flex-shrink:0;background:#FAFAFF;">
          <div style="display:flex;gap:10px;">
            <div style="width:100px;">
              <label style="font-size:11px;font-weight:700;color:#766770;display:block;margin-bottom:4px;">Qty Defective</label>
              <input v-model.number="factoryDefectModal.quantity" type="number" min="1"
                style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #E3DAD0;border-radius:8px;font-size:13px;outline:none;" />
            </div>
            <div style="flex:1;">
              <label style="font-size:11px;font-weight:700;color:#766770;display:block;margin-bottom:4px;">Notes (Optional)</label>
              <input v-model="factoryDefectModal.notes" placeholder="e.g. Screen cracked in box"
                style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #E3DAD0;border-radius:8px;font-size:13px;outline:none;" />
            </div>
          </div>
        </div>

        <!-- Submit -->
        <div style="padding:12px 16px;border-top:1px solid #F4EFE8;display:flex;flex-direction:column;gap:8px;flex-shrink:0;">
          <div v-if="factoryDefectModal.error" style="background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:8px 12px;font-size:12px;color:#DC2626;font-weight:600;">
            {{ factoryDefectModal.error }}
          </div>
          <button @click="submitFactoryDefect"
            :disabled="!factoryDefectModal.inventory_id || factoryDefectModal.saving"
            :style="`display:flex;align-items:center;justify-content:center;gap:6px;background:linear-gradient(135deg,#DC2626,#B91C1C);color:#fff;border:none;padding:11px;border-radius:11px;font-size:14px;font-weight:700;cursor:pointer;transition:opacity .15s;${(!factoryDefectModal.inventory_id || factoryDefectModal.saving) ? 'opacity:0.5;cursor:not-allowed;' : ''}`">
            <LoaderCircle v-if="factoryDefectModal.saving" class="animate-spin" :size="16" />
            <span>{{ factoryDefectModal.saving ? 'Reporting...' : 'Report Defect & Return to Supplier' }}</span>
          </button>
        </div>
      </div>
    </div>
</template>
<script setup>
import { ref, reactive, computed, onMounted, inject, watch } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import { useAdminStore } from '../../stores/adminStore'
import http, { getErrorMessage } from '../../api/http'
import confetti from 'canvas-confetti'
import {
  TrendingUp, Wrench, Clock, CheckCircle, Briefcase, Package,
  ChevronDown, Smartphone, Palette, Lock, AlertTriangle,
  X, Search, ClipboardList, Hand, Ban, Undo2, LoaderCircle
} from 'lucide-vue-next'

const auth  = useAuthStore()
const admin = useAdminStore()
const toast = inject('toast', () => {})

// ── State ────────────────────────────────────────────────────────
const loading      = ref(true)
const hasLoadedOnce = ref(false)
const fetchError   = ref('')
const jobs         = ref([])
const stats        = ref({ completed_this_month: 0, completed_total: 0 })
const factoryDefects = ref([])
const loadingDefects = ref(false)

async function fetchFactoryDefects() {
  loadingDefects.value = true
  try {
    const res = await http.get('/spoilt-parts?type=factory_defect&reported_by=me')
    factoryDefects.value = res.data.data || res.data
  } catch (e) {
    console.error('Failed to fetch factory defects', e)
  } finally {
    loadingDefects.value = false
  }
}

async function undoFactoryDefect(id) {
  admin.showConfirm({
    title: 'Undo Factory Defect',
    message: 'Are you sure you want to undo this factory defect report? The stock will be restored.',
    confirmLabel: 'Undo Report',
    onConfirm: async () => {
      try {
        await http.delete(`/spoilt-parts/${id}`)
        toast('success', 'Factory defect undone - stock restored')
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 }, colors: ['#f43f5e', '#fb7185'] })
        fetchFactoryDefects()
        admin.fetchInventory()
      } catch (e) {
        toast('error', errMsg(e))
      }
    },
  })
}


const activeTab    = ref('work')
const expandedParts = ref(new Set())

const partModal       = ref({ open: false, order: null, svc: null })
const selectedParts   = ref([])   // [{ inventory_id, part_name, qty }]
const partSearch      = ref('')
const partCategory    = ref('')
const partSubcategory = ref('')
const partSaving      = ref(false)
const partError       = ref('')

const noPartModal  = ref({ open: false, order: null, svc: null })
const noPartForm   = ref({ reason: '' })
const noPartSaving = ref(false)
const noPartError  = ref('')

const spoiltModal  = ref({ open: false, order: null, svc: null })
const spoiltForm   = ref({ type: 'shop_part', part_name: '', notes: '', replacement_type: 'none', replacement_name: '', replacement_cost: null })
const selectedSpoiltItems       = ref([]) // [{ inventory_id, name, qty }]
const selectedReplacementItems  = ref([]) // [{ inventory_id, name, qty }]
const spoiltSaving           = ref(false)
const spoiltError            = ref('')
const invLoading             = ref(false)
const spoiltInvSearch        = ref('')
const spoiltInvCategory      = ref('')
const replacementInvSearch   = ref('')
const replacementInvCategory = ref('')

const spoiltTypeOpts = [
  { value: 'customer_part', label: "Customer's Part",  activeStyle: 'background:#DBEAFE;border-color:#1D4ED8;color:#1D4ED8;' },
  { value: 'shop_part',     label: "Shop Part",         activeStyle: 'background:#FEF3C7;border-color:#D97706;color:#D97706;' },
]
const replacementTypeOpts = [
  { value: 'inventory', label: 'From Stock',    activeStyle: 'background:#F7EAF0;border-color:#7A1E4E;color:#7A1E4E;' },
  { value: 'external',  label: 'Bought Outside',activeStyle: 'background:#F0FDF4;border-color:#16A34A;color:#16A34A;' },
  { value: 'none',      label: 'No Replacement',activeStyle: 'background:#FEF2F2;border-color:#DC2626;color:#DC2626;' },
]

const filteredSpoiltInv = computed(() => {
  const q   = spoiltInvSearch.value.toLowerCase()
  const cat = spoiltInvCategory.value
  return (admin.inventory || []).filter(i =>
    i.quantity > 0 &&
    (!q || i.name?.toLowerCase().includes(q) || i.model?.toLowerCase().includes(q) || (i.subcategory || '').toLowerCase().includes(q)) &&
    (!cat || i.category === cat || i.type === cat)
  )
})
const filteredReplacementInv = computed(() => {
  const q   = replacementInvSearch.value.toLowerCase()
  const cat = replacementInvCategory.value
  return (admin.inventory || []).filter(i =>
    i.quantity > 0 &&
    (!q || i.name?.toLowerCase().includes(q) || i.model?.toLowerCase().includes(q) || (i.subcategory || '').toLowerCase().includes(q)) &&
    (!cat || i.category === cat || i.type === cat)
  )
})

const spoiltDisabled = computed(() => {
  const f = spoiltForm.value
  if (!f.type || !f.replacement_type) return true
  if (f.type === 'shop_part' && selectedSpoiltItems.value.length === 0) return true
  if (f.type !== 'shop_part' && !f.part_name.trim()) return true
  if (f.replacement_type === 'inventory' && selectedReplacementItems.value.length === 0) return true
  if (f.replacement_type === 'external' && !f.replacement_name.trim()) return true
  return false
})

// ── Computed ─────────────────────────────────────────────────────
const greeting = computed(() => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
})
const firstName = computed(() => (auth.user?.name || auth.user?.email || 'Technician').split(' ')[0])
const today = computed(() => new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))

// Flatten orders → one card per service (sorted by date newest first)
const allServiceCards = computed(() =>
  jobs.value.flatMap(order =>
    (order.services || []).map(svc => ({
      ...svc,
      _order: {
        id: order.id, ticket_id: order.ticket_id, status: order.status,
        customer_name: order.customer_name, customer_phone: order.customer_phone,
        device: svc.device_model || order.device || 'Unknown device',
        color: svc.device_color || order.color,
        passcode: svc.passcode || order.passcode,
        condition: svc.condition || order.condition,
        created_at: order.created_at,
      }
    }))
  ).sort((a, b) => {
    const timeA = new Date(a._order?.created_at || a.created_at || 0).getTime()
    const timeB = new Date(b._order?.created_at || b.created_at || 0).getTime()
    if (timeB !== timeA) return timeB - timeA
    return (b.id || 0) - (a.id || 0)
  })
)
const workServiceCards    = computed(() => allServiceCards.value.filter(s => s.status !== 'Completed' && !s.item_collected && s._order?.status !== 'Collected'))
const historyServiceCards = computed(() => allServiceCards.value.filter(s => s.status === 'Completed' || s.item_collected || s._order?.status === 'Collected'))

// ── Work Tab Grouping, Search, Filter & Pagination ───────────────
const workSearch       = ref('')
const workStatusFilter = ref('all')
const workPage         = ref(1)
const workPerPage      = ref(12)
const collapsedTickets = ref(new Set())

function toggleTicketCollapse(key) {
  const next = new Set(collapsedTickets.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  collapsedTickets.value = next
}

function groupServiceCardsByTicket(cards) {
  const map = new Map()
  for (const svc of cards) {
    const o = svc._order || {}
    const key = String(o.ticket_id || o.id || '').trim()
    if (!map.has(key)) {
      map.set(key, {
        key,
        ticket_id: o.ticket_id || o.id,
        customer_name: o.customer_name || 'Walk-in Customer',
        customer_phone: o.customer_phone || '',
        device: o.device || 'Unknown device',
        devices: new Set(o.device ? [o.device] : []),
        color: o.color || '',
        passcode: o.passcode || '',
        condition: o.condition || '',
        created_at: o.created_at || svc.created_at,
        updated_at: svc.updated_at || o.created_at,
        services: [],
      })
    }
    const group = map.get(key)
    if (o.device) group.devices.add(o.device)
    group.services.push(svc)
    if (new Date(svc.updated_at || 0) > new Date(group.updated_at || 0)) {
      group.updated_at = svc.updated_at
    }
  }
  return [...map.values()].map(g => ({
    ...g,
    deviceList: [...g.devices],
    hasMultipleDevices: g.devices.size > 1,
  }))
}

const filteredWorkTickets = computed(() => {
  let cards = workServiceCards.value
  if (workStatusFilter.value !== 'all') {
    cards = cards.filter(s => s.status === workStatusFilter.value)
  }
  const q = workSearch.value.trim().toLowerCase()
  if (q) {
    cards = cards.filter(s =>
      String(s._order?.ticket_id || '').toLowerCase().includes(q) ||
      String(s._order?.customer_name || '').toLowerCase().includes(q) ||
      String(s._order?.customer_phone || '').toLowerCase().includes(q) ||
      String(s._order?.device || '').toLowerCase().includes(q) ||
      String(s.service_name || '').toLowerCase().includes(q)
    )
  }
  return groupServiceCardsByTicket(cards)
})

const workTotalPages = computed(() => Math.ceil(filteredWorkTickets.value.length / workPerPage.value) || 1)
const workStartIndex = computed(() => (workPage.value - 1) * workPerPage.value)
const workEndIndex   = computed(() => workStartIndex.value + workPerPage.value)
const paginatedWorkTickets = computed(() => filteredWorkTickets.value.slice(workStartIndex.value, workEndIndex.value))

// ── History Tab Search & Pagination ──────────────────────────────
const historySearch  = ref('')
const historyPage    = ref(1)
const historyPerPage = ref(12)
const historyData    = ref([])
const historyTotal   = ref(0)
const historyLoading = ref(false)
const expandedHistoryTickets = ref(new Set())

function toggleHistoryTicket(key) {
  const next = new Set(expandedHistoryTickets.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  expandedHistoryTickets.value = next
}

function ticketTotalCost(ticket) {
  return (ticket.services || []).reduce((sum, s) => sum + (Number(s.cost) || 0), 0)
}

const historyTotalPages = computed(() => Math.ceil(historyTotal.value / historyPerPage.value) || 1)
const historyStartIndex = computed(() => (historyPage.value - 1) * historyPerPage.value)
const historyEndIndex   = computed(() => historyStartIndex.value + historyPerPage.value)

const paginatedHistoryCards = computed(() => {
  const cards = historyData.value.flatMap(order =>
    (order.services || []).map(svc => ({
      ...svc,
      _order: {
        id: order.id, ticket_id: order.ticket_id, status: order.status,
        customer_name: order.customer_name, customer_phone: order.customer_phone,
        device: svc.device_model || order.device || 'Unknown device',
        color: svc.device_color || order.color,
        passcode: svc.passcode || order.passcode,
        condition: svc.condition || order.condition,
        created_at: order.created_at,
      }
    }))
  )
  return cards.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
})

const paginatedHistoryTickets = computed(() => groupServiceCardsByTicket(paginatedHistoryCards.value))

const allHistoryExpanded = computed(() =>
  paginatedHistoryTickets.value.length > 0 &&
  paginatedHistoryTickets.value.every(t => expandedHistoryTickets.value.has(t.key))
)

function toggleAllHistoryTickets() {
  if (allHistoryExpanded.value) {
    expandedHistoryTickets.value = new Set()
  } else {
    expandedHistoryTickets.value = new Set(paginatedHistoryTickets.value.map(t => t.key))
  }
}

const tabs = computed(() => [
  { key: 'work',    label: 'My Work',  count: groupServiceCardsByTicket(workServiceCards.value).length },
  { key: 'history', label: 'History',  count: stats.value.completed_total || historyServiceCards.value.length },
  { key: 'defects', label: 'Factory Defects', count: factoryDefects.value?.length || 0 },
])

const statCards = computed(() => [
  { label: 'Total Services', value: workServiceCards.value.length + (stats.value.completed_total || historyServiceCards.value.length), sub: 'assigned to me',  icon: ClipboardList, iconBg: 'background:#EEF2FF', iconColor: '#6366F1' },
  { label: 'In Progress',    value: workServiceCards.value.filter(s => s.status === 'In Progress').length,    sub: 'active now',      icon: Wrench,        iconBg: 'background:#FFF7ED', iconColor: '#F97316' },
  { label: 'Completed',      value: stats.value.completed_total || historyServiceCards.value.length,          sub: 'total done',      icon: CheckCircle,   iconBg: 'background:#F0FDF4', iconColor: '#16A34A' },
  { label: 'Pending',        value: workServiceCards.value.filter(s => s.status === 'Pending').length,        sub: 'awaiting start',  icon: Clock,         iconBg: 'background:#FFFBEB', iconColor: '#D97706' },
])

const inventoryList       = computed(() => admin.inventory || [])
const inventoryCategories = computed(() => [...new Set(inventoryList.value.map(i => i.category || i.type).filter(Boolean))])
const partSubcategories   = computed(() => {
  if (!partCategory.value) return []
  return [...new Set(
    inventoryList.value
      .filter(i => (i.category === partCategory.value || i.type === partCategory.value) && i.subcategory)
      .map(i => i.subcategory)
  )].sort()
})
const filteredInventory   = computed(() => {
  const q = partSearch.value.toLowerCase()
  return inventoryList.value.filter(i => {
    const matchSearch = !q || i.name?.toLowerCase().includes(q) || i.model?.toLowerCase().includes(q) || (i.subcategory || '').toLowerCase().includes(q)
    const matchCat    = !partCategory.value || i.category === partCategory.value || i.type === partCategory.value
    const matchSub    = !partSubcategory.value || i.subcategory === partSubcategory.value
    return matchSearch && matchCat && matchSub
  })
})

// ── Cache helpers ────────────────────────────────────────────────
const userCachePrefix = computed(() => `ftw_tech_${auth.user?.id || 'anon'}`)

function persistJobs() {
  try {
    localStorage.setItem(`${userCachePrefix.value}_jobs`, JSON.stringify(jobs.value))
    localStorage.setItem(`${userCachePrefix.value}_stats`, JSON.stringify(stats.value))
  } catch {}
}

function findSvcInJobs(svcId) {
  for (const order of jobs.value) {
    const svc = (order.services || []).find(s => s.id === svcId)
    if (svc) return svc
  }
  return null
}

// ── Data fetching ────────────────────────────────────────────────
async function fetchJobs(silent = false) {
  // Clear legacy un-scoped cache if present
  try { localStorage.removeItem('ftw_tech_jobs') } catch {}

  // Hydrate from user-scoped cache immediately if available
  if (!hasLoadedOnce.value && !jobs.value.length) {
    try {
      const cachedJobs = localStorage.getItem(`${userCachePrefix.value}_jobs`)
      const cachedStats = localStorage.getItem(`${userCachePrefix.value}_stats`)
      if (cachedJobs) jobs.value = JSON.parse(cachedJobs)
      if (cachedStats) stats.value = JSON.parse(cachedStats)
    } catch {}
  }
  if (!silent && !hasLoadedOnce.value) loading.value = true
  fetchError.value = ''
  try {
    const res  = await http.get('/my-jobs')
    const data = res.data
    if (Array.isArray(data)) {
      jobs.value = data
    } else {
      jobs.value  = data.jobs  || []
      stats.value = data.stats || { completed_this_month: 0, completed_total: 0 }
    }
    hasLoadedOnce.value = true
    persistJobs()
  } catch (e) {
    if (!silent) {
      fetchError.value = e.response?.status === 403
        ? 'Access denied — your account may not have technician permissions.'
        : `Failed to load jobs: ${errMsg(e)}`
    }
  } finally {
    loading.value = false
  }
}


let historyTimeout = null
async function fetchHistory() {
  historyLoading.value = true
  try {
    const res = await http.get('/my-history', {
      params: { search: historySearch.value, page: historyPage.value, per_page: historyPerPage.value }
    })
    historyData.value = res.data.data || []
    historyTotal.value = res.data.total || 0
  } catch(e) {
    console.error('Failed to fetch history', e)
  } finally {
    historyLoading.value = false
  }
}

watch(historySearch, () => {
  clearTimeout(historyTimeout)
  historyTimeout = setTimeout(() => {
    historyPage.value = 1
    fetchHistory()
  }, 300)
})

watch([historyPage, historyPerPage], () => {
  fetchHistory()
})

watch(activeTab, (newTab) => {
  if (newTab === 'history' && historyData.value.length === 0) {
    fetchHistory()
  }
})

// ── Helpers ──────────────────────────────────────────────────────
function errMsg(e) {
  return getErrorMessage(e, 'Something went wrong. Please try again.')
}

// ── Actions ──────────────────────────────────────────────────────
// Track in-flight service actions to prevent duplicate submissions on double-click
const busyServices = ref(new Set())
function isServiceBusy(id) { return busyServices.value.has(id) }
function setServiceBusy(id, busy) {
  const s = new Set(busyServices.value)
  busy ? s.add(id) : s.delete(id)
  busyServices.value = s
}

async function completeService(order, svc) {
  if (busyServices.value.has(svc.id)) return
  setServiceBusy(svc.id, true)
  try {
    await http.patch(`/order-services/${svc.id}`, { status: 'Completed' })
    toast('success', 'Service marked complete')
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } })
    // Optimistic: update the cached service in place (no full refetch)
    const target = findSvcInJobs(svc.id)
    if (target) {
      target.status = 'Completed'
      target.updated_at = new Date().toISOString()
    }
    stats.value.completed_total = (stats.value.completed_total || 0) + 1
    stats.value.completed_this_month = (stats.value.completed_this_month || 0) + 1
    persistJobs()
    // History tab reads from its own endpoint; refresh it lazily on next open
    historyData.value = []
  } catch (e) {
    toast('error', errMsg(e))
  } finally {
    setServiceBusy(svc.id, false)
  }
}


async function undoComplete(order, svc) {
  if (busyServices.value.has(svc.id)) return
  setServiceBusy(svc.id, true)
  try {
    await http.patch(`/order-services/${svc.id}`, { status: 'In Progress' })
    toast('success', 'Service moved back to In Progress')
    confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 }, colors: ['#fbbf24', '#fcd34d'] })

    // Optimistic: flip the cached service back to In Progress (no full refetch).
    // If it's not in the cache (e.g. loaded straight into History), add it.
    const target = findSvcInJobs(svc.id)
    if (target) {
      target.status = 'In Progress'
      target.updated_at = new Date().toISOString()
    }
    stats.value.completed_total = Math.max(0, (stats.value.completed_total || 0) - 1)
    stats.value.completed_this_month = Math.max(0, (stats.value.completed_this_month || 0) - 1)
    persistJobs()

    // In the History tab, cards are driven by historyData. Optimistically remove the
    // service so the swipe-left animation plays.
    if (activeTab.value === 'history') {
      historyData.value = historyData.value
        .map(o => ({ ...o, services: (o.services || []).filter(s => s.id !== svc.id) }))
        .filter(o => (o.services || []).length > 0)
      historyTotal.value = Math.max(0, historyTotal.value - 1)
      // If the service wasn't in the jobs cache, resync it so it shows on the Work tab.
      if (!target) fetchJobs(true)
    }
  } catch (e) {

    toast('error', errMsg(e))
  } finally {
    setServiceBusy(svc.id, false)
  }
}


async function undoPart(partId) {
  admin.showConfirm({
    title: 'Remove Part',
    message: 'Are you sure you want to remove this part? The stock will be restored to inventory.',
    confirmLabel: 'Remove Part',
    onConfirm: async () => {
      try {
        await http.delete(`/parts-used/${partId}`)
        toast('success', 'Part removed — stock restored')
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 }, colors: ['#f43f5e', '#fb7185'] })
        // Optimistic: drop the part from whichever cached service holds it
        for (const order of jobs.value) {
          for (const s of (order.services || [])) {
            if (s.parts_used?.some(p => p.id === partId)) {
              s.parts_used = s.parts_used.filter(p => p.id !== partId)
            }
          }
        }
        persistJobs()
        admin.fetchAllInventory() // stock counts changed
      } catch (e) {

        toast('error', errMsg(e))
      }
    },
  })
}


async function undoSpoiltPart(spoiltPartIdOrPartId, part = null) {
  admin.showConfirm({
    title: 'Undo Spoilt Part & Replacement',
    message: 'Are you sure you want to undo this spoilt part log? Both the spoilt part and its replacement will be undone, and all deducted inventory stock will be restored.',
    confirmLabel: 'Undo Spoilt Log',
    onConfirm: async () => {
      try {
        const idToDelete = part?.spoilt_part_id || spoiltPartIdOrPartId
        try {
          await http.delete(`/spoilt-parts/${idToDelete}`)
        } catch (err) {
          // If not found as a spoilt_parts record, fallback to deleting the partUsed ID
          if (part?.id) {
            await http.delete(`/parts-used/${part.id}`)
          } else {
            throw err
          }
        }
        toast('success', 'Spoilt part and replacement undone — stock restored')
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 }, colors: ['#f43f5e', '#fb7185'] })
        
        // Optimistic: drop both the spoilt part AND any replacement part tied to this log from the cache
        const refTime = part?.created_at ? new Date(part.created_at).getTime() : null
        for (const order of jobs.value) {
          for (const s of (order.services || [])) {
            if (s.parts_used) {
              s.parts_used = s.parts_used.filter(p => {
                if (part?.spoilt_part_id && p.spoilt_part_id === part.spoilt_part_id) return false
                if (p.id === part?.id) return false
                if (refTime && ['spoilt', 'replacement'].includes(p.part_type) && Math.abs(new Date(p.created_at).getTime() - refTime) <= 10000) return false
                return true
              })
            }
          }
        }
        persistJobs()
        admin.fetchAllInventory() // Refresh inventory stats
        await fetchJobs(true)
      } catch (e) {
        toast('error', errMsg(e))
      }
    },
  })
}


function switchTab(key) {
  activeTab.value = key
}

// ── No Part ──────────────────────────────────────────────────────
function openNoPart(order, svc) {
  if (svc.parts_used?.length || svc.has_pending_justification || svc.has_approved_justification) return
  noPartModal.value = { open: true, order, svc }
  noPartForm.value  = { reason: '' }
  noPartError.value = ''
}
function closeNoPart() {
  noPartModal.value = { open: false, order: null, svc: null }
}
async function submitNoPart() {
  if (!noPartForm.value.reason.trim()) return
  noPartSaving.value = true
  noPartError.value  = ''
  try {
    const { svc } = noPartModal.value
    await http.post(`/order-items/${svc.order_item_id}/no-part-justification`, {
      reason: noPartForm.value.reason,
      order_service_id: svc.id,
    })
    const isAdminOrCeo = ['admin', 'ceo'].includes(auth.user?.role)
    toast('success', isAdminOrCeo ? 'Justification submitted and automatically approved' : 'Justification submitted — awaiting admin approval')
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 }, colors: ['#3b82f6', '#60a5fa'] })
    
    // Optimistically update service in memory cache immediately
    for (const order of jobs.value) {
      for (const s of (order.services || [])) {
        if (s.id === svc.id) {
          if (isAdminOrCeo) {
            s.has_approved_justification = true
            s.has_pending_justification = false
          } else {
            s.has_pending_justification = true
            s.has_approved_justification = false
            s.pending_reason = noPartForm.value.reason
          }
        }
      }
    }
    persistJobs()

    closeNoPart()
    await fetchJobs(true)
  } catch (e) {
    noPartError.value = errMsg(e)
  } finally {
    noPartSaving.value = false
  }
}

async function undoNoPart(svc) {
  admin.showConfirm({
    title: 'Remove No-Part Justification',
    message: `Are you sure you want to remove the no-part justification for "${svc.service_name}"? You will be able to select parts or submit a new justification.`,
    confirmLabel: 'Remove Justification',
    onConfirm: async () => {
      try {
        await http.delete(`/order-services/${svc.id}/no-part-justification`)
        toast('success', 'No-part justification removed')
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 }, colors: ['#f43f5e', '#fb7185'] })
        
        // Optimistically update memory cache
        for (const order of jobs.value) {
          for (const s of (order.services || [])) {
            if (s.id === svc.id) {
              s.has_approved_justification = false
              s.has_pending_justification = false
              s.pending_reason = null
            }
          }
        }
        persistJobs()
        await fetchJobs(true)
      } catch (e) {
        toast('error', errMsg(e))
      }
    }
  })
}

// ── Spoilt Part ──────────────────────────────────────────────────
async function openSpoilt(order, svc) {
  spoiltModal.value              = { open: true, order, svc }
  spoiltForm.value               = { type: 'shop_part', part_name: '', notes: '', replacement_type: 'none', replacement_name: '', replacement_cost: null }
  selectedSpoiltItems.value      = []
  selectedReplacementItems.value = []
  spoiltError.value              = ''
  spoiltInvSearch.value          = ''
  spoiltInvCategory.value        = ''
  replacementInvSearch.value     = ''
  replacementInvCategory.value   = ''
  
  // Fetch ONCE: Only load from server if not already in memory
  if (!admin.invFullyLoaded) {
    invLoading.value = true
    await admin.fetchAllInventory()
    invLoading.value = false
  }
}
function closeSpoilt() {
  spoiltModal.value = { open: false, order: null, svc: null }
}

// Spoilt items multi-select helpers
function spoiltItemSelected(id) { return selectedSpoiltItems.value.some(s => s.inventory_id === id) }
function getSpoiltQty(id) { return selectedSpoiltItems.value.find(s => s.inventory_id === id)?.qty ?? 1 }
function toggleSpoiltItem(item) {
  const idx = selectedSpoiltItems.value.findIndex(s => s.inventory_id === item.id)
  if (idx >= 0) selectedSpoiltItems.value.splice(idx, 1)
  else selectedSpoiltItems.value.push({ inventory_id: item.id, name: item.name, qty: 1 })
}
function changeSpoiltQty(id, delta) {
  const entry = selectedSpoiltItems.value.find(s => s.inventory_id === id)
  if (entry) entry.qty = Math.max(1, entry.qty + delta)
}
function removeSpoiltItem(id) {
  selectedSpoiltItems.value = selectedSpoiltItems.value.filter(s => s.inventory_id !== id)
}

// Replacement items multi-select helpers
function replacementItemSelected(id) { return selectedReplacementItems.value.some(s => s.inventory_id === id) }
function getReplacementQty(id) { return selectedReplacementItems.value.find(s => s.inventory_id === id)?.qty ?? 1 }
function toggleReplacementItem(item) {
  const idx = selectedReplacementItems.value.findIndex(s => s.inventory_id === item.id)
  if (idx >= 0) selectedReplacementItems.value.splice(idx, 1)
  else selectedReplacementItems.value.push({ inventory_id: item.id, name: item.name, qty: 1 })
}
function changeReplacementQty(id, delta) {
  const entry = selectedReplacementItems.value.find(s => s.inventory_id === id)
  if (entry) entry.qty = Math.max(1, entry.qty + delta)
}
function removeReplacementItem(id) {
  selectedReplacementItems.value = selectedReplacementItems.value.filter(s => s.inventory_id !== id)
}

async function submitSpoilt() {
  if (spoiltDisabled.value) return
  spoiltSaving.value = true
  spoiltError.value  = ''
  try {
    const { svc } = spoiltModal.value
    const f = spoiltForm.value
    await http.post(`/order-items/${svc.order_item_id}/spoilt-parts`, {
      order_service_id:  svc.id,
      type:              f.type,
      part_name:         f.type !== 'shop_part' ? f.part_name : undefined,
      notes:             f.notes || undefined,
      spoilt_items:      f.type === 'shop_part'
                           ? selectedSpoiltItems.value.map(s => ({ inventory_id: s.inventory_id, quantity: s.qty }))
                           : undefined,
      replacement_type:  f.replacement_type,
      replacement_items: f.replacement_type === 'inventory'
                           ? selectedReplacementItems.value.map(r => ({ inventory_id: r.inventory_id, quantity: r.qty }))
                           : undefined,
      replacement_name:  f.replacement_type === 'external' ? f.replacement_name : undefined,
      replacement_cost:  f.replacement_cost || undefined,
    })
    toast('success', 'Spoilt part reported — admin will review')
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 }, colors: ['#f97316', '#fb923c'] })
    closeSpoilt()
    // Action Invalidation: refresh inventory stock counts after reporting spoilt part
    admin.fetchAllInventory()
    fetchJobs(true)
  } catch (e) {
    spoiltError.value = errMsg(e)
  } finally {
    spoiltSaving.value = false
  }
}

function partTypeLabel(t) {
  if (t === 'spoilt')      return 'Spoilt Part'
  if (t === 'replacement') return 'Replacement Part'
  return 'Part Used'
}
function partTypeBadge(t) {
  const base = 'font-size:9px;font-weight:800;padding:2px 7px;border-radius:99px;white-space:nowrap;flex-shrink:0;'
  if (t === 'spoilt')      return base + 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;'
  if (t === 'replacement') return base + 'background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;'
  return base + 'background:#F7EAF0;color:#7A1E4E;border:1px solid #E5CAD8;'
}
function partRowBg(t) {
  if (t === 'spoilt')      return 'background:#FFFBFB;'
  if (t === 'replacement') return 'background:#F0FDF4;'
  return 'background:#fff;'
}

function toggleParts(svcId) {
  const s = new Set(expandedParts.value)
  s.has(svcId) ? s.delete(svcId) : s.add(svcId)
  expandedParts.value = s
}

async function openPartModal(order, svc) {
  partModal.value  = { open: true, order, svc }
  selectedParts.value = []
  partSearch.value    = ''
  partCategory.value  = ''
  partSubcategory.value = ''
  partError.value     = ''
  // Fetch ONCE: Only load from server if not already in memory
  if (!admin.invFullyLoaded) {
    invLoading.value = true
    await admin.fetchAllInventory()
    invLoading.value = false
  }
}
function closePartModal() {
  partModal.value = { open: false, order: null, svc: null }
}
function isPartSelected(id) {
  return selectedParts.value.some(p => p.inventory_id === id)
}
function togglePartSelection(item) {
  const idx = selectedParts.value.findIndex(p => p.inventory_id === item.id)
  if (idx >= 0) {
    selectedParts.value.splice(idx, 1)
  } else {
    selectedParts.value.push({ inventory_id: item.id, part_name: item.name || item.part_name, qty: 1 })
  }
}
function removePartSelection(id) {
  selectedParts.value = selectedParts.value.filter(p => p.inventory_id !== id)
}
async function submitParts() {
  if (!selectedParts.value.length) return
  partSaving.value = true
  partError.value  = ''
  const { svc } = partModal.value

  const promises = selectedParts.value.map(sel =>
    http.post(`/order-items/${svc.order_item_id}/parts-used`, {
      inventory_id: sel.inventory_id,
      quantity:     sel.qty,
      order_service_id: svc.id,
    })
  )

  try {
    await Promise.all(promises)
    toast('success', `${selectedParts.value.length} part(s) logged successfully`)
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 }, colors: ['#22c55e', '#4ade80'] })
    closePartModal()
    // Action Invalidation: refresh inventory stock counts after parts used
    admin.fetchAllInventory()
    fetchJobs(true)
  } catch (e) {
    partError.value = errMsg(e)
  } finally {
    partSaving.value = false
  }
}

// ── Helpers ──────────────────────────────────────────────────────
function timeAgo(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const diff = (Date.now() - d) / 1000
  if (diff < 60)    return 'just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatTime(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

function formatCost(cost) {
  if (!cost && cost !== 0) return '—'
  return `₦${Number(cost).toLocaleString()}`
}

function orderStatusStyle(s) {
  if (s === 'In Progress') return 'background:#FFF7ED;color:#C2410C;'
  if (s === 'Completed')   return 'background:#DCFCE7;color:#166534;'
  if (s === 'Ready for Pickup')       return 'background:#DBEAFE;color:#1E40AF;'
  return 'background:#F4EFE8;color:#4A3D44;'
}

function svcStatusStyle(s) {
  if (s === 'In Progress') return 'background:#FFF7ED;color:#C2410C;'
  if (s === 'Completed')   return 'background:#DCFCE7;color:#16A34A;'
  if (s === 'Voided')      return 'background:#FEF2F2;color:#DC2626;'
  return 'background:#F4EFE8;color:#4A3D44;'
}

// ── Mount ────────────────────────────────────────────────────────

// ── Factory Defect Logic ─────────────────────────────────────────
const factoryDefectModal = reactive({
  open: false,
  inventory_id: null,
  quantity: 1,
  notes: '',
  saving: false,
  error: ''
})
const fdSearch = ref('')
const fdCategory = ref('')

const fdFilteredInventory = computed(() => {
  let list = inventoryList.value
  if (fdCategory.value) list = list.filter(i => i.category === fdCategory.value)
  const q = fdSearch.value.trim().toLowerCase()
  if (q) {
    list = list.filter(i => i.name.toLowerCase().includes(q) || (i.model && i.model.toLowerCase().includes(q)) || (i.subcategory && i.subcategory.toLowerCase().includes(q)))
  }
  return list
})

async function openFactoryDefectModal() {
  factoryDefectModal.open = true
  factoryDefectModal.inventory_id = null
  factoryDefectModal.quantity = 1
  factoryDefectModal.notes = ''
  factoryDefectModal.saving = false
  factoryDefectModal.error = ''
  fdSearch.value = ''
  fdCategory.value = ''
  if (!admin.invFullyLoaded) {
    invLoading.value = true
    await admin.fetchAllInventory()
    invLoading.value = false
  }
}

function closeFactoryDefectModal() {
  factoryDefectModal.open = false
}

async function submitFactoryDefect() {
  if (!factoryDefectModal.inventory_id) {
    factoryDefectModal.error = 'Please select a part.'
    return
  }
  factoryDefectModal.saving = true
  factoryDefectModal.error = ''
  try {
    await http.post('/inventory/factory-defects', {
      inventory_id: factoryDefectModal.inventory_id,
      quantity: factoryDefectModal.quantity,
      notes: factoryDefectModal.notes
    })
    toast('success', 'Factory defect logged and moved to returns.')
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 }, colors: ['#7A1E4E', '#B96A92'] })
    closeFactoryDefectModal()
    admin.fetchInventory() // refresh stock
  } catch (e) {
    factoryDefectModal.error = errMsg(e)
  } finally {
    factoryDefectModal.saving = false
  }
}

onMounted(() => {
  fetchJobs()
  fetchFactoryDefects()
})

</script>
<style scoped>
@keyframes shimmer {
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}
.skeleton {
  background: #f6f7f8;
  background: linear-gradient(to right, #f6f7f8 8%, #edeef1 18%, #f6f7f8 33%);
  background-size: 1000px 100%;
  animation: shimmer 2s infinite linear;
}
.list-enter-active, .list-leave-active {
  transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.4s ease;
}
.list-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.list-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

/* Swipe-left: card slides out to the left (heading back to the workbench) */
.swipe-enter-active {
  transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.4s ease;
}
.swipe-leave-active {
  transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.45s cubic-bezier(0.4, 0, 0.2, 1);
  position: absolute;
  width: calc(100% - 32px);
}
.swipe-enter-from {
  opacity: 0;
  transform: translateX(40px);
}
.swipe-leave-to {
  opacity: 0;
  transform: translateX(-120%) scale(0.85);
}
.swipe-move {
  transition: transform 0.4s ease;
}

/* Work tab: returned card slides in from the right (arriving from History) */
.work-enter-active {
  transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.45s cubic-bezier(0.4, 0, 0.2, 1);
}
.work-leave-active {
  transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.35s ease;
  position: absolute;
  width: calc(100% - 32px);
}
.work-enter-from {
  opacity: 0;
  transform: translateX(120px) scale(0.9);
}
.work-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
.work-move {
  transition: transform 0.4s ease;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.skeleton-card {
  background: linear-gradient(90deg, #F4EFE8 25%, #E3DAD0 50%, #F4EFE8 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
</style>


