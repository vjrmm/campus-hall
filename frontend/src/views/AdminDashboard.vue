<!-- 📂 文件位置: frontend/src/views/AdminDashboard.vue -->
<script setup>
import { ref, onMounted, computed, watch, nextTick } from 'vue';
import axios from 'axios';
import * as echarts from 'echarts';

const activeTab = ref('all_users'); 

// ==========================================
// 🌟 1. 核心数据源与选中状态
// ==========================================
const reservationList = ref([]);
const allUserList = ref([]);
const venueList = ref([]); 
const recycleList = ref([]); 

const searchUserQuery = ref(''); 
const searchVenueQuery = ref(''); 
const searchResQuery = ref(''); 

const selectedUsers = ref([]);
const selectedVenues = ref([]);
const selectedReservations = ref([]);
const selectedRecycle = ref([]);
const batchImportText = ref('');

// ==========================================
// 🌟 2. 模态框控制状态
// ==========================================
// 统一设置相关
const showManageModal = ref(false);
const manageType = ref(''); 
const manageIds = ref([]);  
const manageAction = ref(''); 
const manageActionValue = ref(''); 

// 场馆新增相关
const showAddVenueModal = ref(false);
const batchImportVenueText = ref('');
const newVenue = ref({ 
  venue_name: '', capacity: 50, location: '', 
  open_time: '08:00', close_time: '22:00', description: '', file: null 
});

// ==========================================
// 🌟 3. 数据过滤与全选计算 (全字段检索拦截器)
// ==========================================
const filteredAllUsers = computed(() => {
  if (!searchUserQuery.value.trim()) return allUserList.value;
  return allUserList.value.filter(u => Object.values(u).some(val => String(val).toLowerCase().includes(searchUserQuery.value.toLowerCase())));
});

const filteredVenues = computed(() => {
  if (!searchVenueQuery.value.trim()) return venueList.value;
  return venueList.value.filter(v => Object.values(v).some(val => String(val).toLowerCase().includes(searchVenueQuery.value.toLowerCase())));
});

const filteredReservations = computed(() => {
  if (!searchResQuery.value.trim()) return reservationList.value;
  return reservationList.value.filter(r => Object.values(r).some(val => String(val).toLowerCase().includes(searchResQuery.value.toLowerCase())));
});

const selectAllUsers = computed({
  get: () => filteredAllUsers.value.length > 0 && selectedUsers.value.length === filteredAllUsers.value.length,
  set: (val) => { selectedUsers.value = val ? filteredAllUsers.value.map(u => u.user_id) : []; }
});
const selectAllVenues = computed({
  get: () => filteredVenues.value.length > 0 && selectedVenues.value.length === filteredVenues.value.length,
  set: (val) => { selectedVenues.value = val ? filteredVenues.value.map(v => v.venue_id) : []; }
});
const selectAllReservations = computed({
  get: () => filteredReservations.value.length > 0 && selectedReservations.value.length === filteredReservations.value.length,
  set: (val) => { selectedReservations.value = val ? filteredReservations.value.map(r => r.reservation_id) : []; }
});
const selectAllRecycle = computed({
  get: () => recycleList.value.length > 0 && selectedRecycle.value.length === recycleList.value.length,
  set: (val) => { selectedRecycle.value = val ? recycleList.value.map(i => i.id) : []; }
});

// ==========================================
// 📡 4. 核心数据拉取
// ==========================================
const fetchReservations = async () => { 
  const res = await axios.get('http://localhost:3000/api/admin/reservations'); 
  if (res.data.success) reservationList.value = res.data.data; 
};
const fetchAllUsers = async () => { 
  const res = await axios.get('http://localhost:3000/api/admin/all_users'); 
  if (res.data.success) allUserList.value = res.data.data; 
};
const fetchAdminVenues = async () => { 
  const res = await axios.get('http://localhost:3000/api/admin/venues'); 
  if (res.data.success) {
    // 注入行内编辑相关的私有字段
    venueList.value = res.data.data.map(v => ({ ...v, _isEditing: false, _editData: {} })); 
  }
};
const getImageUrl = (path) => { 
  if (!path) return ''; 
  if (path.startsWith('http')) return path; 
  return `http://localhost:3000/${path.replace(/\\/g, '/')}`; 
};

onMounted(() => { 
  fetchReservations(); fetchAllUsers(); fetchAdminVenues(); 
});

// ==========================================
// 🚀 5. 统一设置模态框逻辑
// ==========================================
const openManageModal = (type, singleId = null) => {
  manageType.value = type; 
  manageAction.value = ''; 
  manageActionValue.value = '';
  
  manageIds.value = type === 'user' ? 
    (singleId ? [singleId] : selectedUsers.value) : 
    (singleId ? [singleId] : selectedVenues.value);

  if (manageIds.value.length === 0) return alert('请先勾选数据！');
  showManageModal.value = true;
};

const submitManageAction = async () => {
  if (!manageAction.value) return alert('请选择操作！');
  const endpoint = manageType.value === 'user' ? '/api/admin/batch_users_action' : '/api/admin/batch_venues_action';
  const payload = manageType.value === 'user' ? 
    { user_ids: manageIds.value, action: manageAction.value, value: parseInt(manageActionValue.value) } : 
    { venue_ids: manageIds.value, action: manageAction.value };
  
  try {
    const res = await axios.post(`http://localhost:3000${endpoint}`, payload);
    alert(res.data.message);
    if (res.data.success) { 
      showManageModal.value = false; 
      if (manageType.value === 'user') { selectedUsers.value=[]; fetchAllUsers(); }
      else { selectedVenues.value=[]; fetchAdminVenues(); }
    }
  } catch (e) { alert('操作失败！'); }
};

// ==========================================
// 🚀 6. 回收站管理逻辑
// ==========================================
const recycleTab = ref('user'); 

const fetchRecycleData = async () => { 
  const res = await axios.get(`http://localhost:3000/api/admin/recycle_data?type=${recycleTab.value}`); 
  if (res.data.success) { recycleList.value = res.data.data; selectedRecycle.value = []; } 
};

const handleRecycleAction = async (actionStr) => {
  if (selectedRecycle.value.length === 0) return alert('请先勾选数据！');
  if (!confirm(`确定要执行此操作吗？`)) return;
  try {
    const res = await axios.post('http://localhost:3000/api/admin/recycle_action', { 
      ids: selectedRecycle.value, type: recycleTab.value, action: actionStr 
    });
    alert(res.data.message); 
    if (res.data.success) { 
      fetchRecycleData(); fetchAllUsers(); fetchAdminVenues(); fetchReservations(); 
    }
  } catch (e) { alert('操作失败！'); }
};

watch(activeTab, (newVal) => { if (newVal === 'recycle_bin') fetchRecycleData(); });
watch(recycleTab, () => { fetchRecycleData(); });

// ==========================================
// 🚀 7. 场馆专区 (行内编辑、直改状态、添加)
// ==========================================
// 场馆状态下拉框直改 (与行内编辑剥离，随时可点)
const changeVenueState = async (venue, val) => {
  if (val === 'delete') {
      if(!confirm(`确定要将【${venue.venue_name}】移入回收站吗？`)) { 
        fetchAdminVenues(); return; // 取消就重新拉取，让下拉框复位
      }
      await axios.post('http://localhost:3000/api/admin/batch_venues_action', { venue_ids: [venue.venue_id], action: 'delete'});
  } else {
      await axios.post('http://localhost:3000/api/admin/batch_venues_action', { venue_ids: [venue.venue_id], action: val == 0 ? 'open' : 'close' });
  }
  fetchAdminVenues(); // 动作完刷新列表
};

const handleSmartImportVenue = async () => {
  if (!batchImportVenueText.value.trim()) return alert('请粘贴文本！');
  const lines = batchImportVenueText.value.split('\n'); 
  const parsed = [];
  
  lines.forEach(line => {
    const p = line.trim().split(/\s+|,|，/);
    if (p.length >= 1) {
      parsed.push({ 
        venue_name: p[0], capacity: parseInt(p[1]) || 50, location: p[2] || '主校区', 
        open_time: p[3] || '08:00', close_time: p[4] || '22:00', description: p[5] || '暂无说明', image_url: p[6] || null 
      });
    }
  });

  try {
    const res = await axios.post('http://localhost:3000/api/admin/batch_add_venues', { venues: parsed });
    alert(res.data.message); 
    if (res.data.success) { batchImportVenueText.value = ''; showAddVenueModal.value = false; fetchAdminVenues(); }
  } catch (e) { alert('导入失败！'); }
};

const submitManualVenue = async () => {
  if(!newVenue.value.venue_name) return alert('场馆名称为必填项！');
  const fd = new FormData();
  Object.keys(newVenue.value).forEach(key => fd.append(key, newVenue.value[key]));
  
  try {
    const res = await axios.post('http://localhost:3000/api/admin/add_venue_single', fd, { 
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    alert(res.data.message); 
    if (res.data.success) { showAddVenueModal.value = false; fetchAdminVenues(); }
  } catch(e) { alert('添加失败！'); }
};

const startInlineEdit = (venue) => { venue._editData = { ...venue }; venue._isEditing = true; };
const cancelInlineEdit = (venue) => { venue._isEditing = false; venue._editFile = null; };
const handleEditFileChange = (e, venue) => { if (e.target.files.length > 0) venue._editFile = e.target.files[0]; };

const saveInlineEdit = async (venue) => {
  const fd = new FormData();
  ['venue_id', 'venue_name', 'capacity', 'location', 'open_time', 'close_time', 'description', 'status'].forEach(k => fd.append(k, venue._editData[k]));
  if (venue._editFile) fd.append('file', venue._editFile);

  try {
    const res = await axios.post('http://localhost:3000/api/admin/edit_venue_full', fd, { 
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    alert(res.data.message); 
    if (res.data.success) { venue._isEditing = false; fetchAdminVenues(); }
  } catch (error) { alert('保存失败！'); }
};

// ==========================================
// 🚀 8. 预约审批与用户管理
// ==========================================
const handleSmartImportUser = async () => {
  if (!batchImportText.value.trim()) return alert('请粘贴数据！');
  const parsed = [];
  batchImportText.value.split('\n').forEach(line => {
    const p = line.trim().split(/\s+|,|，/);
    if (p.length >= 2) parsed.push({ user_name: p[0], password: p[1], user_type: 0 });
  });

  try {
    const res = await axios.post('http://localhost:3000/api/admin/batch_add_users', { users: parsed });
    alert(res.data.message); 
    if (res.data.success) { batchImportText.value = ''; fetchAllUsers(); }
  } catch (e) { alert('导入失败！'); }
};

const handleAudit = async (id, newStatus) => {
  try { 
    const res = await axios.post('http://localhost:3000/api/admin/audit', { reservation_id: id, status: newStatus }); 
    alert(res.data.message); 
    if (res.data.success) fetchReservations(); 
  } catch (e) { alert('操作失败！'); } 
};

const handleBatchResAction = async (actionStr, singleId = null) => {
  const ids = singleId ? [singleId] : selectedReservations.value;
  if (ids.length === 0) return alert('请勾选记录！');
  if (!confirm(`确定要将这些记录移入回收站吗？`)) return;

  try {
    const res = await axios.post('http://localhost:3000/api/admin/batch_reservations_action', { reservation_ids: ids, action: actionStr });
    alert(res.data.message); 
    if (res.data.success) { selectedReservations.value = []; fetchReservations(); }
  } catch (e) { alert('删除失败！'); }
};

// ==========================================
// 📊 9. Echarts 看板
// ==========================================
const pieChartRef = ref(null); 
const lineChartRef = ref(null);

const initDashboard = async () => {
  try {
    const res = await axios.get('http://localhost:3000/api/admin/dashboard_data');
    if (res.data.success) {
      await nextTick();
      if (pieChartRef.value) {
        echarts.init(pieChartRef.value).setOption({ 
          title: { text: '🎯 场馆预约占比', left: 'center' }, 
          tooltip: { trigger: 'item' }, 
          series: [{ type: 'pie', radius: '60%', data: res.data.pieData }]
        });
      }
      if (lineChartRef.value) {
        echarts.init(lineChartRef.value).setOption({ 
          title: { text: '📈 七日预约走势', left: 'center' }, 
          xAxis: { type: 'category', data: res.data.lineData.map(i => i.date) }, 
          yAxis: { type: 'value' }, 
          series: [{ data: res.data.lineData.map(i => i.count), type: 'line', smooth: true }]
        });
      }
    }
  } catch (error) {}
};
watch(activeTab, (newVal) => { if (newVal === 'dashboard') initDashboard(); });
</script>

<template>
  <div class="admin-container">
    <h2>👑 管理员审批后台</h2>

    <!-- 导航标签栏 -->
    <div class="tabs">
      <button :class="['tab-btn', activeTab === 'all_users' ? 'active' : '']" @click="activeTab = 'all_users'">👥 用户管理</button>
      <button :class="['tab-btn', activeTab === 'manage_venues' ? 'active' : '']" @click="activeTab = 'manage_venues'">🏢 场馆配置</button>
      <button :class="['tab-btn', activeTab === 'reservations' ? 'active' : '']" @click="activeTab = 'reservations'">📑 预约审批</button>
      <button :class="['tab-btn', activeTab === 'dashboard' ? 'active' : '']" @click="activeTab = 'dashboard'">📊 数据看板</button>
      <button :class="['tab-btn', activeTab === 'recycle_bin' ? 'active' : '']" @click="activeTab = 'recycle_bin'" style="color: #f56c6c;">🗑️ 回收站</button>
    </div>

    <!-- 📊 数据看板 -->
    <div v-if="activeTab === 'dashboard'">
      <div class="charts-container">
        <div class="chart-box">
          <div ref="pieChartRef" style="width: 100%; height: 350px;"></div>
        </div>
        <div class="chart-box">
          <div ref="lineChartRef" style="width: 100%; height: 350px;"></div>
        </div>
      </div>
    </div>

    <!-- 👥 用户管理 -->
    <div v-if="activeTab === 'all_users'">
      <div class="tool-bar flex-between">
        <div class="left-tools" style="display:flex; align-items: center; gap: 15px;">
          <input type="text" v-model="searchUserQuery" placeholder="🔍 全字段模糊检索..." class="search-input-long"/>
          <button class="btn-primary" @click="openManageModal('user')">⚙️ 统一设置 (已选: {{ selectedUsers.length }})</button>
        </div>
        
        <div class="quick-import-box">
          <textarea v-model="batchImportText" placeholder="格式：账号,密码 (支持多行换行)" rows="2" class="quick-textarea"></textarea>
          <button class="btn-primary" @click="handleSmartImportUser">文本识别新增</button>
        </div>
      </div>

      <table class="data-table mt-20">
        <thead>
          <tr>
            <th><input type="checkbox" v-model="selectAllUsers" /></th>
            <th>编号</th>
            <th>账号</th>
            <th>身份</th>
            <th>信誉分</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredAllUsers" :key="user.user_id">
            <td><input type="checkbox" :value="user.user_id" v-model="selectedUsers" /></td>
            <td>{{ user.user_id }}</td>
            <td><strong>{{ user.user_name }}</strong></td>
            <td>
              <span :class="['tag', user.user_type === 0 ? 'tag-info' : 'tag-warning']">
                {{ user.user_type === 0 ? '校内' : '校外' }}
              </span>
            </td>
            <td>
              <strong :class="user.credit < 60 ? 'text-danger' : 'text-success'">{{ user.credit }}</strong> 分
            </td>
            <td>
              <span v-if="user.audit_status === 1" class="tag tag-success">正常</span>
              <span v-else-if="user.audit_status === 0" class="tag tag-warning">待审</span>
              <span v-else class="tag tag-danger">封禁</span>
            </td>
            <td>
              <button class="btn-info" @click="openManageModal('user', user.user_id)">⚙️ 设置</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 🏢 场馆配置 -->
    <div v-if="activeTab === 'manage_venues'">
      <div class="tool-bar flex-between">
        <div class="left-tools" style="display:flex; align-items: center; gap: 15px;">
          <input type="text" v-model="searchVenueQuery" placeholder="🔍 全字段模糊检索..." class="search-input-long"/>
          <button class="btn-primary" @click="openManageModal('venue')">⚙️ 批量修改设置 (已选: {{ selectedVenues.length }})</button>
          <button class="btn-success" @click="showAddVenueModal = true">➕ 综合新增场馆</button>
        </div>
      </div>

      <table class="data-table mt-20">
        <thead>
          <tr>
            <th><input type="checkbox" v-model="selectAllVenues" /></th>
            <th>封面</th>
            <th>名称</th>
            <th>容量</th>
            <th>位置</th>
            <th>时间范围</th>
            <th>状态(点我修改)</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="venue in filteredVenues" :key="venue.venue_id">
            <td><input type="checkbox" :value="venue.venue_id" v-model="selectedVenues" /></td>
            
            <td>
              <img v-if="!venue._isEditing" :src="getImageUrl(venue.image_url)" class="venue-thumb"/>
              <input v-else type="file" @change="(e) => handleEditFileChange(e, venue)" class="mini-input" accept="image/*"/>
            </td>

            <td>
              <span v-if="!venue._isEditing"><strong>{{ venue.venue_name }}</strong></span>
              <input v-else type="text" v-model="venue._editData.venue_name" class="mini-input" style="width: 80px;" />
            </td>

            <td>
              <span v-if="!venue._isEditing">{{ venue.capacity }}</span>
              <input v-else type="number" v-model="venue._editData.capacity" class="mini-input" style="width: 50px;" />
            </td>

            <td>
              <span v-if="!venue._isEditing">{{ venue.location }}</span>
              <input v-else type="text" v-model="venue._editData.location" class="mini-input" style="width: 80px;" />
            </td>

            <td>
              <span v-if="!venue._isEditing">{{ venue.open_time.slice(0,5) }}~{{ venue.close_time.slice(0,5) }}</span>
              <div v-else class="flex-col">
                <input type="time" v-model="venue._editData.open_time" class="mini-input mb-5" />
                <input type="time" v-model="venue._editData.close_time" class="mini-input" />
              </div>
            </td>

            <!-- 🌟 状态与操作融合：直接通过 select 切换并触发后台更新 -->
            <td>
              <select v-if="!venue._isEditing" :value="venue.status" @change="e => changeVenueState(venue, e.target.value)" class="mini-input" :style="{ color: venue.status === 0 ? '#67c23a' : '#e6a23c', fontWeight: 'bold' }">
                <option :value="0">✅ 开放中</option>
                <option :value="1">🚧 停用中</option>
                <option value="delete" style="color: red;">🗑️ 删入回收站</option>
              </select>
              
              <!-- 行内编辑时保留状态选择，但不立即触发网络请求 -->
              <select v-else v-model="venue._editData.status" class="mini-input">
                <option :value="0">开放</option>
                <option :value="1">停用</option>
              </select>
            </td>

            <td>
              <div v-if="!venue._isEditing" class="flex-col">
                <button class="btn-edit" @click="startInlineEdit(venue)">在线编辑</button>
              </div>
              <div v-else class="flex-col">
                <button class="btn-success mb-5" @click="saveInlineEdit(venue)">保存</button>
                <button class="btn-info" @click="cancelInlineEdit(venue)">取消</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- 🗑️ 回收站 -->
    <div v-if="activeTab === 'recycle_bin'">
       <div class="recycle-nav mb-20">
         <span style="font-weight: bold; margin-right: 15px;">查看分类：</span>
         <select v-model="recycleTab" class="search-input-small">
           <option value="user">👤 已删除的用户</option>
           <option value="venue">🏢 已删除的场馆</option>
           <option value="reservation">📑 已删除的预约</option>
         </select>
         
         <button class="btn-success ml-10" @click="handleRecycleAction('restore')">♻️ 批量恢复选中</button>
         <button class="btn-danger ml-10" @click="handleRecycleAction('hard_delete')">❌ 彻底物理删除</button>
       </div>

       <div v-if="recycleList.length === 0" style="text-align: center; color: #999; margin-top: 50px;">
          回收站空空如也~
       </div>

       <table v-else class="data-table">
        <thead>
          <tr>
            <th><input type="checkbox" v-model="selectAllRecycle" /></th>
            <th>数据编号</th>
            <th>数据名称/关键信息</th>
            <th>所属类别</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in recycleList" :key="item.id">
            <td><input type="checkbox" :value="item.id" v-model="selectedRecycle" /></td>
            <td>{{ item.id }}</td>
            <td><strong>{{ item.name }}</strong></td>
            <td><span class="tag tag-info">{{ item.type_label }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 📑 预约审批 -->
    <div v-if="activeTab === 'reservations'">
       <div class="tool-bar flex-between">
         <input type="text" v-model="searchResQuery" placeholder="🔍 全字段模糊检索(订单号/人名)..." class="search-input-long"/>
         <button class="btn-warning" @click="handleBatchResAction('delete')">🗑️ 移入回收站 (已选: {{ selectedReservations.length }})</button>
       </div>

       <table class="data-table mt-20">
         <thead>
          <tr>
            <th><input type="checkbox" v-model="selectAllReservations" /></th>
            <th>订单号</th>
            <th>申请人</th>
            <th>场馆</th>
            <th>时间</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredReservations" :key="item.reservation_id">
            <td><input type="checkbox" :value="item.reservation_id" v-model="selectedReservations" /></td>
            <td>{{ item.reservation_id }}</td>
            <td>{{ item.user_name }}</td>
            <td>{{ item.venue_name }}</td>
            <td style="font-size: 12px; color: #666;">
              {{ item.start_time.split(' ')[0] }}<br/>
              {{ item.start_time.split(' ')[1] }} ~ {{ item.end_time.split(' ')[1] }}
            </td>
            <td>
              <span v-if="item.status === 0" class="tag tag-warning">待审</span>
              <span v-else-if="item.status === 1" class="tag tag-success">通过</span>
              <span v-else class="tag tag-info">结束</span>
            </td>
            <td>
              <div class="flex-col">
                <div v-if="item.status === 0" class="mb-5">
                  <button class="btn-pass" @click="handleAudit(item.reservation_id, 1)">通过</button>
                </div>
                <button class="btn-warning" @click="handleBatchResAction('delete', item.reservation_id)">删入回收站</button>
              </div>
            </td>
          </tr>
        </tbody>
       </table>
    </div>

    <!-- ======================================= -->
    <!-- 🌟 统一设置模态框 (UI 降噪核心) -->
    <!-- ======================================= -->
    <div v-if="showManageModal" class="modal-overlay">
      <div class="modal-content">
        <h3>⚙️ {{ manageType === 'user' ? '用户' : '场馆' }}设置面板</h3>
        <p style="color: #666; font-size: 13px;">当前选中了 <strong>{{ manageIds.length }}</strong> 条数据</p>
        
        <div class="form-group mt-20">
          <label>请选择要统一执行的操作：</label>
          <select v-if="manageType === 'user'" v-model="manageAction" class="modal-select">
            <option value="" disabled>-- 选择指令 --</option>
            <option value="approve">✅ 审核通过 / 设为正常</option>
            <option value="ban">🚫 账号封禁</option>
            <option value="update_credit">💎 修改信誉分</option>
            <option value="delete" style="color: red;">🗑️ 移入回收站</option>
          </select>

          <select v-if="manageType === 'venue'" v-model="manageAction" class="modal-select">
            <option value="" disabled>-- 选择指令 --</option>
            <option value="open">✅ 恢复对外营业</option>
            <option value="close">🚧 暂时停用场馆</option>
            <option value="delete" style="color: red;">🗑️ 移入回收站</option>
          </select>
        </div>

        <div class="form-group" v-if="manageAction === 'update_credit'">
           <label>输入新的信誉分(0-100)：</label>
           <input type="number" v-model="manageActionValue" class="modal-input" placeholder="输入分数"/>
        </div>

        <div class="modal-actions">
          <button class="btn-info" @click="showManageModal = false">取消返回</button>
          <button class="btn-primary" @click="submitManageAction">立即执行</button>
        </div>
      </div>
    </div>

    <!-- ======================================= -->
    <!-- 🌟 综合新增场馆面板模态框 -->
    <!-- ======================================= -->
    <div v-if="showAddVenueModal" class="modal-overlay">
      <div class="modal-content" style="width: 500px;">
        <h3>➕ 综合新增场馆面板</h3>
        
        <!-- 智能文本识别区 -->
        <div class="smart-import-box mb-20" style="background:#f5f7fa; padding:15px; border-radius:8px;">
          <label style="font-weight:bold; color:#409EFF; display:block; margin-bottom:10px;">⚡ 智能文本识别（推荐）：</label>
          <textarea v-model="batchImportVenueText" placeholder="格式: 场馆名,容量,位置,08:00,22:00,简介,图片路径(可选)&#10;举例: 音乐实验室,80,艺术楼401,09:00,18:00,配有钢琴,uploads/1.png" rows="3" class="modal-input" style="width: 100%; box-sizing: border-box;"></textarea>
          <button class="btn-primary mt-10" style="width: 100%; margin-top:10px;" @click="handleSmartImportVenue">一键识别并添加</button>
        </div>

        <div style="text-align: center; color: #999; margin-bottom: 15px;">—— 或者通过表单手动填写 ——</div>

        <!-- 手动表单填写区 -->
        <div class="form-group">
          <input type="text" v-model="newVenue.venue_name" placeholder="场馆名称 (必填)" class="modal-input" />
          <input type="number" v-model="newVenue.capacity" placeholder="容纳人数" class="modal-input" />
          <input type="text" v-model="newVenue.location" placeholder="具体位置" class="modal-input" />
          
          <div style="display: flex; gap: 10px;">
            <input type="time" v-model="newVenue.open_time" class="modal-input" style="flex: 1;"/>
            <input type="time" v-model="newVenue.close_time" class="modal-input" style="flex: 1;"/>
          </div>
          
          <input type="text" v-model="newVenue.description" placeholder="简介说明" class="modal-input" />
          <input type="file" @change="e => newVenue.file = e.target.files[0]" class="modal-input" accept="image/*" />
        </div>

        <div class="modal-actions mt-20">
          <button class="btn-info" @click="showAddVenueModal = false">关闭面板</button>
          <button class="btn-success" @click="submitManualVenue">保存单条表单</button>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
/* 🌟 基础布局与表格 */
.admin-container { 
  max-width: 1300px; 
  width: 95%; 
  margin: 30px auto; 
  font-family: sans-serif; 
}
.tabs { 
  display: flex; gap: 8px; margin-bottom: 25px; border-bottom: 2px solid #f0f0f0; 
}
.tab-btn { 
  padding: 12px 24px; border: none; background: none; cursor: pointer; 
  font-size: 15px; color: #666; transition: 0.3s; border-radius: 8px 8px 0 0; 
}
.tab-btn.active { 
  color: #4CAF50; border-bottom: 3px solid #4CAF50; font-weight: bold; 
}
.data-table { 
  width: 100%; border-collapse: collapse; background: white; 
  border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); 
}
.data-table th, .data-table td { 
  padding: 12px; text-align: center; border-bottom: 1px solid #f0f0f0; font-size: 14px;
}

/* 🌟 图表容器 */
.charts-container { 
  margin-top: 20px; display: flex; gap: 20px; 
}
.chart-box {
  flex: 1; background: white; padding: 20px; border-radius: 12px; 
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

/* 🌟 标签色系 */
.tag { 
  padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: bold; color: white; 
}
.tag-success { background: #67c23a; } 
.tag-warning { background: #e6a23c; } 
.tag-danger { background: #f56c6c; } 
.tag-info { background: #909399; }

/* 🌟 辅助工具样式 */
.tool-bar { margin-bottom: 15px; }
.search-input-long { 
  padding: 10px 15px; border: 1px solid #ddd; border-radius: 6px; 
  width: 260px; outline: none; font-size: 14px;
}
.search-input-small { 
  padding: 8px; border: 1px solid #ddd; border-radius: 6px; 
  outline: none; font-size: 14px;
}
.flex-between { display: flex; justify-content: space-between; align-items: stretch;}
.flex-col { display: flex; flex-direction: column; gap: 6px; align-items: center; }
.ml-10 { margin-left: 10px; } 
.mt-20 { margin-top: 20px; } 
.mb-5 { margin-bottom: 5px; } 
.mb-20 { margin-bottom: 20px; }

/* 🌟 按钮系 */
.btn-pass, .btn-success { background: #67c23a; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; }
.btn-reject, .btn-warning { background: #e6a23c; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; }
.btn-danger { background: #f56c6c; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; }
.btn-edit, .btn-primary { background: #409EFF; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-weight: bold; }
.btn-info { background: #909399; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; }

/* 🌟 行内编辑与缩略图 */
.mini-input { 
  padding: 4px; border: 1px solid #409EFF; border-radius: 4px; 
  font-size: 13px; outline: none; width: 100%; box-sizing: border-box; 
}
.venue-thumb { 
  width: 50px; height: 35px; object-fit: cover; border-radius: 4px; border: 1px solid #eee; 
}

/* 🌟 快速导入栏 */
.quick-import-box { 
  display: flex; gap: 10px; align-items: center; background: #f5f7fa; 
  padding: 10px; border-radius: 6px; border: 1px solid #dcdfe6; flex-shrink: 0;
}
.quick-textarea { 
  padding: 8px; border: 1px solid #dcdfe6; border-radius: 4px; 
  width: 320px; resize: none; outline: none; font-size: 12px;
}

/* 🌟 模态框通用样式 */
.modal-overlay { 
  position: fixed; top: 0; left: 0; right: 0; bottom: 0; 
  background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;
}
.modal-content { 
  background: white; padding: 30px; border-radius: 8px; width: 350px; box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}
.form-group { 
  display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px;
}
.modal-select, .modal-input { 
  padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; outline: none;
}
.modal-select:focus, .modal-input:focus { border-color: #409EFF; }
.modal-actions { display: flex; justify-content: space-between; margin-top: 25px;}
</style>