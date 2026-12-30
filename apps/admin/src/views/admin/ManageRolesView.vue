<template>
  <div style="min-height:100vh;background:#F8FAFC;font-family:'Inter',system-ui,sans-serif;padding-bottom:80px;">

    <!-- ── Header ─────────────────────────────────────────────────────────── -->
    <div style="min-height:60px;height:auto;flex-wrap:wrap;gap:12px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:12px 24px;position:sticky;top:0;z-index:20;box-shadow:0 1px 3px rgba(15,23,42,0.03);">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#7C3AED,#6D28D9);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(124,58,237,0.25);">
          <Shield :size="19" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:900;color:#0F172A;line-height:1.2;letter-spacing:-0.01em;">
            Roles &amp; Access Control
          </div>
          <div style="font-size:11.5px;color:#64748B;font-weight:500;">
            Manage team roles, page access, and sidebar visibility
          </div>
        </div>
      </div>

      <div style="display:flex;align-items:center;gap:8px;">
        <!-- Refresh Button with Spinner -->
        <button @click="refreshRoles" :disabled="admin.rolesLoading"
          style="display:flex;align-items:center;gap:6px;background:#fff;color:#475569;border:1px solid #CBD5E1;border-radius:10px;padding:8px 13px;font-size:12px;font-weight:700;cursor:pointer;transition:all .15s;">
          <RefreshCw :size="13" :class="admin.rolesLoading ? 'animate-spin text-purple-600' : ''" />
          <span>{{ admin.rolesLoading ? 'Syncing...' : 'Refresh' }}</span>
        </button>

        <button @click="openCreateModal"
          style="display:flex;align-items:center;gap:6px;background:linear-gradient(135deg,#7C3AED,#6D28D9);color:#fff;border:none;border-radius:10px;padding:8px 16px;font-size:12px;font-weight:800;cursor:pointer;box-shadow:0 2px 8px rgba(124,58,237,0.3);transition:all .15s;">
          <Plus :size="15" />
          <span>Create New Role</span>
        </button>
      </div>
    </div>

    <!-- ── Main Content Container ─────────────────────────────────────────── -->
    <div style="max-width:1280px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:22px;">

      <!-- ── Stat Cards with Skeleton Support ────────────────────────────── -->
      <div v-if="admin.rolesLoading && !admin.roles.length" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;">
        <div v-for="i in 4" :key="i" class="skeleton-card" style="height:90px;border-radius:16px;"></div>
      </div>

      <div v-else style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;">
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;">Total Roles</div>
          <div style="font-size:28px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;margin-top:4px;">{{ admin.roles.length }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:2px;">Configured in system</div>
        </div>

        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;">System Roles</div>
          <div style="font-size:28px;font-weight:900;letter-spacing:-0.02em;color:#2563EB;margin-top:4px;">{{ admin.roles.filter(r => r.is_system).length }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:2px;">Built-in core workflows</div>
        </div>

        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;">Custom Roles</div>
          <div style="font-size:28px;font-weight:900;letter-spacing:-0.02em;color:#7C3AED;margin-top:4px;">{{ admin.roles.filter(r => !r.is_system).length }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:2px;">Tailored staff permissions</div>
        </div>

        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;">Assigned Staff</div>
          <div style="font-size:28px;font-weight:900;letter-spacing:-0.02em;color:#16A34A;margin-top:4px;">
            {{ admin.roles.reduce((sum, r) => sum + (r.users_count || 0), 0) }}
          </div>
          <div style="font-size:11px;color:#94A3B8;margin-top:2px;">Active staff members</div>
        </div>
      </div>

      <!-- ── Search & Filter Controls ─────────────────────────────────────── -->
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <!-- Search Input with Clear Button -->
        <div style="position:relative;flex:1;min-width:260px;max-width:420px;">
          <Search :size="15" style="position:absolute;left:13px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none;" />
          <input
            v-model="search"
            placeholder="Search roles by name, slug, or description…"
            style="width:100%;padding:10px 36px 10px 36px;border:1px solid #CBD5E1;border-radius:12px;font-size:13px;outline:none;background:#fff;box-sizing:border-box;transition:border-color .15s;"
            onfocus="this.style.borderColor='#7C3AED'"
            onblur="this.style.borderColor='#CBD5E1'"
          />
          <button v-if="search" @click="search = ''"
            style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;color:#94A3B8;cursor:pointer;padding:2px;display:flex;align-items:center;">
            <X :size="14" />
          </button>
        </div>

        <!-- Filter Tabs with Count Pills -->
        <div style="display:flex;gap:6px;background:#E2E8F0;padding:3px;border-radius:12px;">
          <button
            v-for="tab in [
              { key: 'all', label: 'All Roles', count: admin.roles.length },
              { key: 'system', label: 'System', count: admin.roles.filter(r => r.is_system).length },
              { key: 'custom', label: 'Custom', count: admin.roles.filter(r => !r.is_system).length }
            ]"
            :key="tab.key"
            @click="filterTab = tab.key"
            :style="`padding:6px 14px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;border:none;display:flex;align-items:center;gap:6px;transition:all .15s;${filterTab === tab.key ? 'background:#fff;color:#0F172A;box-shadow:0 1px 3px rgba(0,0,0,0.1);' : 'background:transparent;color:#64748B;'}`">
            <span>{{ tab.label }}</span>
            <span style="font-size:10px;padding:1px 6px;border-radius:99px;"
              :style="filterTab === tab.key ? 'background:#F1F5F9;color:#7C3AED;font-weight:800;' : 'background:rgba(255,255,255,0.5);color:#64748B;'">
              {{ tab.count }}
            </span>
          </button>
        </div>
      </div>

      <!-- ── Realistic Shimmer Skeleton Grid ──────────────────────────────── -->
      <div v-if="admin.rolesLoading" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:18px;">
        <div v-for="i in 6" :key="i"
          style="background:#fff;border-radius:18px;border:1px solid #E2E8F0;padding:22px;display:flex;flex-direction:column;gap:16px;box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          
          <!-- Top Row Skeleton -->
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
            <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
              <div class="skeleton-bar" style="width:140px;height:18px;border-radius:6px;"></div>
              <div style="display:flex;gap:6px;">
                <div class="skeleton-bar" style="width:80px;height:14px;border-radius:4px;"></div>
                <div class="skeleton-bar" style="width:60px;height:14px;border-radius:99px;"></div>
              </div>
            </div>
            <div class="skeleton-bar" style="width:70px;height:24px;border-radius:8px;"></div>
          </div>

          <!-- Description Lines Skeleton -->
          <div style="display:flex;flex-direction:column;gap:6px;padding-top:4px;">
            <div class="skeleton-bar" style="width:100%;height:12px;border-radius:4px;"></div>
            <div class="skeleton-bar" style="width:75%;height:12px;border-radius:4px;"></div>
          </div>

          <!-- Metadata Rows Skeleton -->
          <div style="border-top:1px solid #F1F5F9;padding-top:12px;display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;">
              <div class="skeleton-bar" style="width:90px;height:12px;border-radius:4px;"></div>
              <div class="skeleton-bar" style="width:110px;height:12px;border-radius:4px;"></div>
            </div>
            <div style="display:flex;justify-content:space-between;">
              <div class="skeleton-bar" style="width:80px;height:12px;border-radius:4px;"></div>
              <div class="skeleton-bar" style="width:130px;height:12px;border-radius:4px;"></div>
            </div>
            <div style="display:flex;justify-content:space-between;">
              <div class="skeleton-bar" style="width:110px;height:12px;border-radius:4px;"></div>
              <div class="skeleton-bar" style="width:50px;height:12px;border-radius:4px;"></div>
            </div>
          </div>

          <!-- Buttons Skeleton -->
          <div style="border-top:1px solid #F1F5F9;padding-top:14px;display:flex;gap:8px;">
            <div class="skeleton-bar" style="flex:1;height:36px;border-radius:10px;"></div>
            <div class="skeleton-bar" style="width:36px;height:36px;border-radius:10px;"></div>
          </div>

        </div>
      </div>

      <!-- ── Empty State ─────────────────────────────────────────────────── -->
      <div v-else-if="filteredRoles.length === 0"
        style="background:#fff;border-radius:20px;border:1px dashed #CBD5E1;padding:64px 20px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;">
        <div style="width:52px;height:52px;border-radius:16px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;">
          <Shield :size="26" />
        </div>
        <div>
          <div style="font-size:16px;font-weight:800;color:#0F172A;margin-bottom:4px;">No Roles Found</div>
          <div style="font-size:12.5px;color:#64748B;max-width:340px;">
            No roles match "{{ search }}". Try clearing your search query or reset your tab filters.
          </div>
        </div>
        <button v-if="search" @click="search = ''; filterTab = 'all'"
          style="background:#F1F5F9;color:#475569;border:1px solid #CBD5E1;border-radius:10px;padding:8px 16px;font-size:12px;font-weight:700;cursor:pointer;">
          Reset Filters
        </button>
      </div>

      <!-- ── Roles Grid ──────────────────────────────────────────────────── -->
      <div v-else style="display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:18px;">
        <div v-for="role in filteredRoles" :key="role.id"
          style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;padding:22px;display:flex;flex-direction:column;justify-content:space-between;gap:16px;box-shadow:0 1px 3px rgba(0,0,0,0.02);transition:all .15s;"
          onmouseover="this.style.borderColor='#7C3AED';this.style.boxShadow='0 8px 24px rgba(124,58,237,0.06)';this.style.transform='translateY(-2px)'"
          onmouseout="this.style.borderColor='#E2E8F0';this.style.boxShadow='0 1px 3px rgba(0,0,0,0.02)';this.style.transform='translateY(0)'">
          
          <div>
            <!-- Top row -->
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px;">
              <div>
                <div style="font-size:16px;font-weight:800;color:#0F172A;line-height:1.2;">{{ role.name }}</div>
                <div style="display:flex;align-items:center;gap:6px;margin-top:5px;">
                  <code style="font-size:11px;color:#7C3AED;background:#F5F3FF;padding:2px 7px;border-radius:6px;font-weight:700;border:1px solid #EDE9FE;">
                    {{ role.slug }}
                  </code>
                  <span :style="`font-size:10px;font-weight:800;padding:2px 8px;border-radius:99px;${role.is_system ? 'background:#EFF6FF;color:#2563EB;border:1px solid #BFDBFE;' : 'background:#FDF4FF;color:#9333EA;border:1px solid #F0ABFC;'}`">
                    {{ role.is_system ? 'System Role' : 'Custom Role' }}
                  </span>
                </div>
              </div>

              <!-- Staff Count Badge -->
              <div style="font-size:12px;font-weight:700;color:#64748B;background:#F8FAFC;border:1px solid #E2E8F0;padding:5px 10px;border-radius:10px;display:flex;align-items:center;gap:6px;">
                <Users :size="13" style="color:#7C3AED;" />
                <span>{{ role.users_count || 0 }} Staff</span>
              </div>
            </div>

            <!-- Description -->
            <p style="font-size:12.5px;color:#64748B;line-height:1.5;margin:8px 0 14px;min-height:36px;">
              {{ role.description || 'No description provided for this role.' }}
            </p>

            <!-- Features & Route Info -->
            <div style="display:flex;flex-direction:column;gap:7px;border-top:1px solid #F1F5F9;padding-top:12px;font-size:11.5px;color:#475569;">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span style="color:#94A3B8;font-weight:600;">Navigation:</span>
                <span :style="`font-weight:700;display:flex;align-items:center;gap:5px;${role.has_sidebar ? 'color:#16A34A;' : 'color:#D97706;'}`">
                  <LayoutGrid :size="12" /> {{ role.has_sidebar ? 'Sidebar Enabled' : 'Standalone (No Sidebar)' }}
                </span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span style="color:#94A3B8;font-weight:600;">Landing Home:</span>
                <span style="font-weight:700;color:#0F172A;max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" :title="getLandingPageLabel(role.default_route)">
                  {{ getLandingPageLabel(role.default_route) }}
                </span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span style="color:#94A3B8;font-weight:600;">Active Tools:</span>
                <span style="font-weight:800;color:#7C3AED;background:#F5F3FF;padding:2px 8px;border-radius:99px;">
                  {{ countAccessibleModules(role) }} Permitted
                </span>
              </div>
            </div>
          </div>

          <!-- Bottom Actions -->
          <div style="display:flex;gap:8px;border-top:1px solid #F1F5F9;padding-top:14px;">
            <template v-if="String(role.slug || role.name || '').toLowerCase() === 'ceo'">
              <div style="flex:1;background:#F8FAFC;color:#64748B;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px;">
                <Shield :size="14" style="color:#7C3AED;" />
                <span>Full System Access (Unrestricted)</span>
              </div>
            </template>
            <template v-else>
              <button @click="openEditModal(role)"
                style="flex:1;background:#F5F3FF;color:#7C3AED;border:1px solid #EDE9FE;border-radius:10px;padding:9px;font-size:12.5px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:all .15s;">
                <Settings :size="14" />
                <span>Edit Permissions</span>
              </button>
              <button v-if="!role.is_system" @click="handleDelete(role)"
                :title="role.users_count > 0 ? `Delete role and reassign ${role.users_count} staff member(s)` : 'Delete Role'"
                style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:10px;padding:9px 12px;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .15s;">
                <Trash2 :size="14" />
              </button>
            </template>
          </div>

        </div>
      </div>

    </div>

    <!-- ── CREATE / EDIT ROLE MODAL ────────────────────────────────────── -->
    <div v-if="modal.open" @click.self="closeModal"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.65);backdrop-filter:blur(4px);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px;">
      <div style="background:#fff;border-radius:22px;width:100%;max-width:800px;max-height:92vh;display:flex;flex-direction:column;box-shadow:0 24px 64px rgba(0,0,0,0.3);overflow:hidden;animation:modalEnter 0.2s ease-out;">

        <!-- Modal Header -->
        <div style="background:#F8FAFC;padding:18px 24px;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:36px;height:36px;border-radius:10px;background:#F5F3FF;display:flex;align-items:center;justify-content:center;">
              <Shield :size="18" style="color:#7C3AED;" />
            </div>
            <div>
              <div style="font-size:15.5px;font-weight:800;color:#0F172A;">
                {{ modal.isEdit ? `Edit Role: ${modal.role?.name}` : 'Create New Custom Role' }}
              </div>
              <div style="font-size:11.5px;color:#64748B;">Configure role access rules, landing home, and module matrix</div>
            </div>
          </div>
          <button @click="closeModal" style="background:none;border:none;color:#94A3B8;cursor:pointer;padding:6px;border-radius:8px;display:flex;align-items:center;">
            <X :size="20" />
          </button>
        </div>

        <!-- Modal Body (Scrollable) -->
        <div style="flex:1;overflow-y:auto;padding:24px;display:flex;flex-direction:column;gap:22px;" class="no-scrollbar">
          
          <!-- Basic Info -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
            <div>
              <label style="font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px;">Role Title *</label>
              <input v-model="form.name" placeholder="e.g. Store Keeper, Cashier, Supervisor"
                style="width:100%;border:1px solid #CBD5E1;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;box-sizing:border-box;" />
            </div>
            <div>
              <label style="font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px;">Role Identifier / Slug</label>
              <input v-model="form.slug" :disabled="modal.isEdit && modal.role?.is_system" placeholder="auto-generated from title"
                :style="`width:100%;border:1px solid #CBD5E1;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;box-sizing:border-box;font-family:monospace;${modal.isEdit && modal.role?.is_system ? 'background:#F1F5F9;cursor:not-allowed;' : ''}`" />
            </div>
          </div>

          <div>
            <label style="font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px;">Role Description</label>
            <input v-model="form.description" placeholder="Brief summary of duties and responsibilities..."
              style="width:100%;border:1px solid #CBD5E1;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;box-sizing:border-box;" />
          </div>

          <!-- Layout & Landing Route -->
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:16px;display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:center;">
            <!-- Landing Page Selector with Groups -->
            <div>
              <label style="font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px;">Default Landing Page (On Login)</label>
              <select v-model="form.default_route"
                style="width:100%;border:1px solid #CBD5E1;border-radius:10px;padding:9px 12px;font-size:12.5px;font-weight:600;color:#0F172A;outline:none;background:#fff;cursor:pointer;">
                <optgroup v-for="grp in LANDING_PAGE_OPTIONS" :key="grp.group" :label="grp.group">
                  <option v-for="opt in grp.options" :key="opt.value" :value="opt.value">
                    {{ opt.label }} — {{ opt.desc }}
                  </option>
                </optgroup>
              </select>
            </div>

            <div>
              <label style="font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px;">Sidebar Navigation</label>
              <label style="display:flex;align-items:center;gap:10px;cursor:pointer;padding-top:4px;">
                <input type="checkbox" v-model="form.has_sidebar" style="width:16px;height:16px;accent-color:#7C3AED;" />
                <span style="font-size:13px;font-weight:600;color:#0F172A;">Show Standard Sidebar Layout</span>
              </label>
            </div>
          </div>

          <!-- Permissions Matrix Section -->
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
              <div>
                <div style="font-size:13.5px;font-weight:800;color:#0F172A;">Page &amp; Module Permissions Matrix</div>
                <div style="font-size:11.5px;color:#64748B;">Specify read-only or read/write access and sidebar links</div>
              </div>
              
              <!-- Quick Preset Buttons -->
              <div style="display:flex;gap:6px;">
                <button type="button" @click="setPreset('all_write')"
                  style="background:#F5F3FF;color:#7C3AED;border:1px solid #DDD6FE;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;">
                  All Full Access
                </button>
                <button type="button" @click="setPreset('all_read')"
                  style="background:#EFF6FF;color:#2563EB;border:1px solid #BFDBFE;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;">
                  All Read-Only
                </button>
                <button type="button" @click="setPreset('none')"
                  style="background:#F1F5F9;color:#64748B;border:1px solid #E2E8F0;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;">
                  Clear All
                </button>
              </div>
            </div>

            <!-- Permission Table -->
            <div style="border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;background:#fff;">
              <table style="width:100%;border-collapse:collapse;text-align:left;font-size:12px;">
                <thead>
                  <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;color:#64748B;font-weight:700;">
                    <th style="padding:10px 14px;">Module / Section</th>
                    <th style="padding:10px 14px;width:240px;">Access Level</th>
                    <th style="padding:10px 14px;width:110px;text-align:center;">In Sidebar</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="mod in modules" :key="mod.key" style="border-bottom:1px solid #F1F5F9;">
                    <td style="padding:10px 14px;">
                      <div style="font-weight:700;color:#0F172A;display:flex;align-items:center;gap:6px;">
                        <span>{{ mod.label }}</span>
                        <span style="font-size:9.5px;font-weight:700;color:#64748B;background:#F1F5F9;padding:1px 6px;border-radius:4px;">{{ mod.category }}</span>
                      </div>
                      <div style="font-size:10.5px;color:#64748B;margin-top:2px;">{{ mod.description }}</div>
                    </td>
                    <td style="padding:10px 14px;">
                      <div style="display:flex;gap:4px;">
                        <button type="button" @click="setAccess(mod.key, 'none')"
                          :style="`padding:4px 8px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;border:1px solid;${getAccessLevel(mod.key) === 'none' ? 'background:#F1F5F9;border-color:#CBD5E1;color:#475569;' : 'background:#fff;border-color:#E2E8F0;color:#94A3B8;'}`">
                          None
                        </button>
                        <button type="button" @click="setAccess(mod.key, 'read')"
                          :style="`padding:4px 8px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;border:1px solid;${getAccessLevel(mod.key) === 'read' ? 'background:#EFF6FF;border-color:#3B82F6;color:#1D4ED8;' : 'background:#fff;border-color:#E2E8F0;color:#94A3B8;'}`">
                          Read-Only
                        </button>
                        <button type="button" @click="setAccess(mod.key, 'write')"
                          :style="`padding:4px 8px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;border:1px solid;${getAccessLevel(mod.key) === 'write' ? 'background:#F5F3FF;border-color:#7C3AED;color:#6D28D9;' : 'background:#fff;border-color:#E2E8F0;color:#94A3B8;'}`">
                          Read &amp; Write
                        </button>
                      </div>
                    </td>
                    <td style="padding:10px 14px;text-align:center;">
                      <input type="checkbox" v-model="form.permissions[mod.key].sidebar"
                        :disabled="!form.permissions[mod.key].view"
                        style="width:16px;height:16px;accent-color:#7C3AED;cursor:pointer;" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="modalError"
            style="background:#FEF2F2;border:1px solid #FECACA;border-radius:10px;padding:10px 14px;color:#DC2626;font-size:12px;font-weight:600;">
            {{ modalError }}
          </div>

        </div>

        <!-- Modal Footer -->
        <div style="background:#F8FAFC;padding:16px 24px;border-top:1px solid #E2E8F0;display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-shrink:0;">
          <button type="button" @click="closeModal"
            style="background:#fff;border:1px solid #CBD5E1;border-radius:10px;padding:9px 16px;font-size:13px;font-weight:700;color:#475569;cursor:pointer;">
            Cancel
          </button>
          <button type="button" @click="handleSaveRole" :disabled="modalSaving || !form.name"
            :style="`background:linear-gradient(135deg,#7C3AED,#6D28D9);color:#fff;border:none;border-radius:10px;padding:9px 22px;font-size:13px;font-weight:800;cursor:pointer;display:flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(124,58,237,0.25);${modalSaving || !form.name ? 'opacity:0.5;cursor:not-allowed;' : ''}`">
            <LoaderCircle v-if="modalSaving" :size="15" class="animate-spin" />
            <span>{{ modalSaving ? 'Saving…' : (modal.isEdit ? 'Save Changes' : 'Create Role') }}</span>
          </button>
        </div>

      </div>
    </div>

    <!-- ── UNIFIED DELETE & REASSIGN ROLE MODAL ────────────────────────────────────── -->
    <div v-if="deleteModal.open" @click.self="closeDeleteModal"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.7);backdrop-filter:blur(6px);z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;">
      <div style="background:#fff;border-radius:24px;width:100%;max-width:520px;display:flex;flex-direction:column;box-shadow:0 24px 64px rgba(0,0,0,0.35);overflow:hidden;animation:modalEnter 0.2s ease-out;border:1px solid #F1F5F9;">
        
        <!-- Header -->
        <div style="background:#FEF2F2;padding:20px 24px;border-bottom:1px solid #FECACA;display:flex;align-items:center;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:40px;height:40px;border-radius:12px;background:#FEE2E2;color:#DC2626;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(220,38,38,0.15);">
              <Trash2 :size="20" />
            </div>
            <div>
              <div style="font-size:16px;font-weight:900;color:#991B1B;letter-spacing:-0.01em;">
                Delete Role
              </div>
              <div style="font-size:12px;color:#B91C1C;font-weight:500;">Permanently remove this role configuration</div>
            </div>
          </div>
          <button @click="closeDeleteModal" style="background:none;border:none;color:#991B1B;cursor:pointer;padding:6px;border-radius:8px;display:flex;align-items:center;">
            <X :size="20" />
          </button>
        </div>

        <!-- Body -->
        <div style="padding:22px 24px;display:flex;flex-direction:column;gap:18px;">
          
          <!-- Role Detail Summary Pill Card -->
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:14px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <div>
              <div style="font-size:15px;font-weight:800;color:#0F172A;">{{ deleteModal.role?.name }}</div>
              <div style="display:flex;align-items:center;gap:6px;margin-top:4px;">
                <code style="font-size:11px;color:#7C3AED;background:#F5F3FF;padding:1px 6px;border-radius:4px;font-weight:700;border:1px solid #EDE9FE;">
                  {{ deleteModal.role?.slug }}
                </code>
                <span :style="`font-size:10px;font-weight:800;padding:1px 7px;border-radius:99px;${deleteModal.role?.is_system ? 'background:#EFF6FF;color:#2563EB;' : 'background:#FDF4FF;color:#9333EA;'}`">
                  {{ deleteModal.role?.is_system ? 'System Role' : 'Custom Role' }}
                </span>
              </div>
            </div>

            <div style="font-size:12px;font-weight:700;color:#64748B;background:#fff;border:1px solid #CBD5E1;padding:6px 12px;border-radius:10px;display:flex;align-items:center;gap:6px;">
              <Users :size="14" style="color:#7C3AED;" />
              <span>{{ deleteModal.role?.users_count || 0 }} Staff</span>
            </div>
          </div>

          <!-- Scenario A: Role has assigned staff (> 0) -->
          <div v-if="deleteModal.role?.users_count > 0" style="display:flex;flex-direction:column;gap:14px;">
            <div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:14px;padding:14px 16px;display:flex;gap:12px;align-items:flex-start;">
              <AlertTriangle :size="20" style="color:#D97706;flex-shrink:0;margin-top:2px;" />
              <div style="font-size:12.5px;color:#92400E;line-height:1.5;">
                <strong>{{ deleteModal.role?.users_count }} staff member(s)</strong> are currently assigned to this role. Please choose a replacement role below so their dashboard access remains uninterrupted.
              </div>
            </div>

            <div>
              <label style="font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px;">
                Reassign Active Staff To *
              </label>
              <select v-model="deleteModal.reassignTo"
                style="width:100%;border:1px solid #CBD5E1;border-radius:12px;padding:11px 14px;font-size:13.5px;font-weight:700;color:#0F172A;outline:none;background:#fff;cursor:pointer;box-sizing:border-box;">
                <option value="" disabled>-- Select a replacement role --</option>
                <option v-for="r in replacementRoles" :key="r.id" :value="r.slug">
                  {{ r.name }} ({{ r.slug }}) — {{ r.is_system ? 'System Role' : 'Custom Role' }}
                </option>
              </select>
            </div>
          </div>

          <!-- Scenario B: Role has 0 assigned staff -->
          <div v-else style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:14px;padding:14px 16px;display:flex;gap:12px;align-items:flex-start;">
            <Check :size="18" style="color:#16A34A;flex-shrink:0;margin-top:2px;" />
            <div style="font-size:12.5px;color:#166534;line-height:1.5;">
              No staff members are currently assigned to this role. Are you sure you want to permanently delete it? This action cannot be undone.
            </div>
          </div>

          <!-- Inline Error Banner -->
          <div v-if="deleteModal.error"
            style="background:#FEF2F2;border:1px solid #FECACA;border-radius:12px;padding:12px 14px;color:#DC2626;font-size:12px;font-weight:600;display:flex;align-items:center;gap:8px;">
            <AlertTriangle :size="16" class="flex-shrink-0" />
            <span>{{ deleteModal.error }}</span>
          </div>

        </div>

        <!-- Footer -->
        <div style="background:#F8FAFC;padding:16px 24px;border-top:1px solid #E2E8F0;display:flex;align-items:center;justify-content:flex-end;gap:10px;">
          <button @click="closeDeleteModal"
            style="background:#fff;border:1px solid #CBD5E1;border-radius:10px;padding:10px 18px;font-size:13px;font-weight:700;color:#475569;cursor:pointer;">
            Cancel
          </button>
          <button @click="confirmDelete" :disabled="deleteModal.loading || (deleteModal.role?.users_count > 0 && !deleteModal.reassignTo)"
            :style="`background:#DC2626;color:#fff;border:none;border-radius:10px;padding:10px 22px;font-size:13px;font-weight:800;cursor:pointer;display:flex;align-items:center;gap:8px;box-shadow:0 2px 8px rgba(220,38,38,0.25);${deleteModal.loading || (deleteModal.role?.users_count > 0 && !deleteModal.reassignTo) ? 'opacity:0.5;cursor:not-allowed;' : ''}`">
            <LoaderCircle v-if="deleteModal.loading" :size="15" class="animate-spin" />
            <span>{{ deleteModal.loading ? 'Deleting...' : (deleteModal.role?.users_count > 0 ? 'Reassign Staff & Delete' : 'Permanently Delete Role') }}</span>
          </button>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { useAdminStore } from '../../stores/adminStore'
import {
  Shield, Plus, Search, Users, Settings, Trash2, X, Check,
  LayoutGrid, LoaderCircle, RefreshCw, AlertTriangle
} from 'lucide-vue-next'

const admin = useAdminStore()
const search = ref('')
const filterTab = ref('all')

const DEFAULT_MODULES = [
  { key: 'dashboard', label: 'Dashboard Overview', description: 'View business KPIs, high-level repair charts, and shop overview.', category: 'Core Operations' },
  { key: 'pos', label: 'Point of Sale & Intake', description: 'Create new repair tickets, sell products/parts, and process walk-in intake.', category: 'Core Operations' },
  { key: 'orders', label: 'Orders & Repairs', description: 'Browse all repair orders, assign technicians, track statuses, and view job details.', category: 'Core Operations' },
  { key: 'devices', label: 'Device Manager', description: 'Manage brand catalogs, device models, and device diagnostic checklists.', category: 'Inventory & Catalog' },
  { key: 'store', label: 'Store & Inventory', description: 'Manage parts catalog, retail products, stock adjustments, and reorder levels.', category: 'Inventory & Catalog' },
  { key: 'stock_purchases', label: 'Stock Purchases & Batches', description: 'Track supplier purchases, invoice attachments, and inventory batch intake.', category: 'Inventory & Catalog' },
  { key: 'customers', label: 'Customer Directory', description: 'Browse customer profiles, history, outstanding debt balances, and direct contacts.', category: 'Customer & Debt' },
  { key: 'debt_analysis', label: 'Debt & Receivable Analysis', description: 'Monitor customer outstanding balances, payment collections, and debt aging.', category: 'Customer & Debt' },
  { key: 'performance', label: 'Staff Performance & Metrics', description: 'Track repair turnaround time, jobs completed per technician, and sales leaderboards.', category: 'Reports & Finance' },
  { key: 'payroll', label: 'Payroll & Technician Payouts', description: 'Calculate technician commissions, split labor earnings, and log payment payouts.', category: 'Reports & Finance' },
  { key: 'expenses', label: 'Expense Tracker', description: 'Record shop overheads, utilities, salaries, and miscellaneous operational costs.', category: 'Reports & Finance' },
  { key: 'payments', label: 'Payment Register & Audit', description: 'Cash flow, POS transactions, bank transfers, payment verification, and audit logs.', category: 'Reports & Finance' },
  { key: 'warranties', label: 'Item Warranties', description: 'Product and spare part warranty tracking, expiry dates, and claims.', category: 'Service & Quality' },
  { key: 'service_warranty', label: 'Service Warranties', description: 'Repair craftsmanship warranties, rework tracking, and return logs.', category: 'Service & Quality' },
  { key: 'pending_approvals', label: 'Pending Approvals', description: 'Review pending order modifications, void requests, and new staff signups.', category: 'Service & Quality' },
  { key: 'service_prices', label: 'Service Pricing Rules', description: 'Define standard labor and repair pricing formulas per device brand and model.', category: 'System & Config' },
  { key: 'messages', label: 'Messaging & Notifications', description: 'SMS/WhatsApp customer notifications and automated repair status broadcasts.', category: 'System & Config' },
  { key: 'activity_log', label: 'System Activity Log', description: 'Detailed audit trails of staff actions, deletes, unloggings, and status updates.', category: 'System & Config' },
  { key: 'settings', label: 'Shop Settings', description: 'Company profile, shop details, terms, notification templates, and system configs.', category: 'System & Config' },
  { key: 'workbench', label: 'Technician Workbench', description: 'Direct technician job cards, part logging, justifications, and completion workflows.', category: 'Technician Portal' },
]

const modules = ref([...DEFAULT_MODULES])
const modal = reactive({
  open: false,
  isEdit: false,
  role: null,
})
const modalSaving = ref(false)
const modalError = ref('')

const deleteModal = reactive({
  open: false,
  role: null,
  reassignTo: '',
  loading: false,
  error: '',
})

const LANDING_PAGE_OPTIONS = [
  {
    group: 'Core Portals & Dashboards',
    options: [
      { value: '/admin/workspace', label: 'Dynamic Role Workspace', desc: 'Custom home tailored to permitted tools' },
      { value: '/admin/dashboard', label: 'Admin Dashboard', desc: 'Executive overview & business metrics' },
      { value: '/technician/dashboard', label: 'Technician Workbench', desc: 'Assigned repairs, diagnostics & parts' },
      { value: '/secretary/dashboard', label: 'Secretary Portal', desc: 'Front-desk intake & ticket lookups' },
    ]
  },
  {
    group: 'Operations & Sales',
    options: [
      { value: '/admin/pos', label: 'POS & Quick Intake', desc: 'Walk-in sales, intake & instant receipts' },
      { value: '/admin/orders', label: 'Orders & Repairs Manager', desc: 'Manage all customer repair tickets' },
      { value: '/admin/devices', label: 'Devices In Shop', desc: 'Physical workshop device tracker' },
    ]
  },
  {
    group: 'Inventory & Store',
    options: [
      { value: '/admin/store', label: 'Store & Inventory Hub', desc: 'Parts catalog, stock levels & lookup' },
      { value: '/admin/stock-purchases', label: 'Stock Purchases', desc: 'Supplier orders & batch intake' },
      { value: '/admin/service-prices', label: 'Service Price Catalog', desc: 'Service definitions & labor pricing' },
    ]
  },
  {
    group: 'Finance & Customers',
    options: [
      { value: '/admin/payments', label: 'Cash & Payment Register', desc: 'Daily payment collection logs' },
      { value: '/admin/customers', label: 'Customer Directory', desc: 'Customer profiles & contact history' },
      { value: '/admin/expenses', label: 'Expenses Tracker', desc: 'Workshop expenditure & vouchers' },
      { value: '/admin/payroll', label: 'Payroll & Performance', desc: 'Staff commission & salary payouts' },
    ]
  },
]

const form = reactive({
  name: '',
  slug: '',
  description: '',
  has_sidebar: true,
  default_route: '/admin/workspace',
  permissions: {},
})

onMounted(async () => {
  await refreshRoles()
})

async function refreshRoles() {
  await Promise.allSettled([
    admin.fetchRoles(),
    loadModuleCatalog(),
  ])
}

async function loadModuleCatalog() {
  try {
    const list = await admin.fetchRoleModules()
    if (list && list.length) {
      modules.value = list
    }
  } catch {
    // Keep DEFAULT_MODULES
  }
}

const filteredRoles = computed(() => {
  let list = admin.roles || []
  if (filterTab.value === 'system') {
    list = list.filter(r => r.is_system)
  } else if (filterTab.value === 'custom') {
    list = list.filter(r => !r.is_system)
  }

  const q = search.value.trim().toLowerCase()
  if (!q) return list
  return list.filter(r =>
    (r.name && r.name.toLowerCase().includes(q)) ||
    (r.slug && r.slug.toLowerCase().includes(q)) ||
    (r.description && r.description.toLowerCase().includes(q))
  )
})

const replacementRoles = computed(() => {
  if (!deleteModal.role) return []
  return (admin.roles || []).filter(r => r.id !== deleteModal.role.id)
})

function getLandingPageLabel(routePath) {
  for (const grp of LANDING_PAGE_OPTIONS) {
    const found = grp.options.find(o => o.value === routePath)
    if (found) return found.label
  }
  return routePath || 'Dashboard'
}

function countAccessibleModules(role) {
  if (!role.permissions || typeof role.permissions !== 'object') return 0
  return Object.values(role.permissions).filter(p => p && p.view).length
}

function initPermissionsObject() {
  const obj = {}
  for (const m of modules.value) {
    obj[m.key] = { view: false, write: false, sidebar: false }
  }
  return obj
}

function openCreateModal() {
  modal.open = true
  modal.isEdit = false
  modal.role = null
  modalError.value = ''
  form.name = ''
  form.slug = ''
  form.description = ''
  form.has_sidebar = true
  form.default_route = '/admin/workspace'
  form.permissions = initPermissionsObject()
}

function openEditModal(role) {
  if (String(role?.slug || role?.name || '').toLowerCase() === 'ceo') return
  modal.open = true
  modal.isEdit = true
  modal.role = role
  modalError.value = ''
  form.name = role.name || ''
  form.slug = role.slug || ''
  form.description = role.description || ''
  form.has_sidebar = role.has_sidebar ?? true
  form.default_route = role.default_route || '/admin/workspace'
  
  const perms = initPermissionsObject()
  if (role.permissions && typeof role.permissions === 'object') {
    for (const k of Object.keys(perms)) {
      if (role.permissions[k]) {
        perms[k] = {
          view: Boolean(role.permissions[k].view),
          write: Boolean(role.permissions[k].write),
          sidebar: Boolean(role.permissions[k].sidebar),
        }
      }
    }
  }
  form.permissions = perms
}

function closeModal() {
  modal.open = false
}

function getAccessLevel(key) {
  const p = form.permissions[key]
  if (!p || !p.view) return 'none'
  if (p.write) return 'write'
  return 'read'
}

function setAccess(key, level) {
  if (!form.permissions[key]) {
    form.permissions[key] = { view: false, write: false, sidebar: false }
  }
  if (level === 'none') {
    form.permissions[key].view = false
    form.permissions[key].write = false
    form.permissions[key].sidebar = false
  } else if (level === 'read') {
    form.permissions[key].view = true
    form.permissions[key].write = false
    form.permissions[key].sidebar = true
  } else if (level === 'write') {
    form.permissions[key].view = true
    form.permissions[key].write = true
    form.permissions[key].sidebar = true
  }
}

function setPreset(type) {
  for (const m of modules.value) {
    if (type === 'all_write') {
      form.permissions[m.key] = { view: true, write: true, sidebar: true }
    } else if (type === 'all_read') {
      form.permissions[m.key] = { view: true, write: false, sidebar: true }
    } else {
      form.permissions[m.key] = { view: false, write: false, sidebar: false }
    }
  }
}

async function handleSaveRole() {
  if (!form.name.trim()) return
  modalSaving.value = true
  modalError.value = ''
  try {
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      has_sidebar: form.has_sidebar,
      default_route: form.default_route,
      permissions: form.permissions,
    }

    if (modal.isEdit && modal.role?.id) {
      await admin.updateRole(modal.role.id, payload)
    } else {
      await admin.createRole(payload)
    }
    closeModal()
  } catch (err) {
    modalError.value = err.response?.data?.message || err.message || 'Failed to save role.'
  } finally {
    modalSaving.value = false
  }
}

function handleDelete(role) {
  deleteModal.open = true
  deleteModal.role = role
  deleteModal.reassignTo = ''
  deleteModal.error = ''
  deleteModal.loading = false
}

function closeDeleteModal() {
  deleteModal.open = false
  deleteModal.role = null
}

async function confirmDelete() {
  if (!deleteModal.role) return
  if (deleteModal.role.users_count > 0 && !deleteModal.reassignTo) return
  
  deleteModal.loading = true
  deleteModal.error = ''
  try {
    await admin.deleteRole(deleteModal.role.id, deleteModal.reassignTo || null)
    closeDeleteModal()
  } catch (err) {
    deleteModal.error = err.response?.data?.message || err.message || 'Failed to delete role.'
  } finally {
    deleteModal.loading = false
  }
}
</script>

<style scoped>
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes modalEnter {
  from { opacity: 0; transform: scale(0.96) translateY(8px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

.skeleton-card {
  background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-bar {
  background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
</style>
