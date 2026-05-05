# 校园预约管理系统 - 全栈代码汇总

> 生成日期：2026/5/5 15:36:15


## 📂 文件位置: frontend\src\App.vue
```vue
<script setup>
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

const handleLogout = () => {
  sessionStorage.removeItem('currentUser');
  router.push('/');
};

// 判断当前登录人身份（采用更规范的角色判断）
const isAdmin = () => {
  const userStr = sessionStorage.getItem('currentUser'); 
  if (userStr) {
    const user = JSON.parse(userStr);
    // (2代表管理员)
    return user.user_type === 2 || user.user_name === 'admin'; 
  }
  return false;
};

// 获取当前登录人姓名
const getUserName = () => {
  const userStr = sessionStorage.getItem('currentUser');
  return userStr ? JSON.parse(userStr).user_name : '游客';
};
</script>

<template>
<!-- 📂 所属文件/模块: frontend/src/App.vue -> template 块 -->
<nav v-if="route.path !== '/'" class="main-nav">
  <div class="nav-left">
    <span class="logo">🏫 校园多功能厅预约系统</span>
    
    <!-- ✨ 修改点：增加 v-if="!isAdmin()"，管理员将不再看到场馆大厅 -->
    <router-link v-if="!isAdmin()" to="/venues" class="nav-link">场馆大厅</router-link>
    <router-link v-if="!isAdmin()" to="/feedback" class="nav-link">意见反馈</router-link>
    <router-link v-if="!isAdmin()" to="/my-reservations" class="nav-link">个人中心</router-link>
    
    <router-link v-if="isAdmin()" to="/admin" class="nav-link admin-link">⚙️ 审批后台</router-link>
  </div>

  <div class="nav-right">
    <span class="welcome-text">欢迎，{{ getUserName() }}</span>
    <button class="logout-btn" @click="handleLogout">退出登录</button>
  </div>
</nav>

  <div class="main-content">
    <router-view></router-view>
  </div>
</template>

<style>

:root {
  --primary-color: #4CAF50; 
  --bg-color: #f4f7f6;      
  --text-main: #2c3e50;    
}

body {
  margin: 0;
  background-color: var(--bg-color);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  color: var(--text-main);
}

.main-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, #2c3e50, #34495e);
  padding: 0 40px;
  height: 64px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  position: sticky; 
  top: 0;
  z-index: 1000;
}

.nav-left { display: flex; align-items: center; gap: 25px; }
.logo { color: #fff; font-weight: 900; font-size: 20px; letter-spacing: 1px;}

.nav-link {
  color: #b2bec3;
  text-decoration: none;
  font-size: 15px;
  font-weight: bold;
  padding: 8px 18px;
  border-radius: 20px; 
  transition: all 0.3s ease; 
}

.nav-link:hover {
  color: #fff;
  background-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.router-link-active {
  color: #fff;
  background-color: var(--primary-color);
  box-shadow: 0 4px 8px rgba(76, 175, 80, 0.4);
}

.admin-link { color: #f39c12; }
.admin-link.router-link-active { background-color: #f39c12; box-shadow: 0 4px 8px rgba(243, 156, 18, 0.4); }

.nav-right { display: flex; align-items: center; gap: 20px; }
.welcome-text { color: #ecf0f1; font-size: 14px; }

.logout-btn {
  background-color: #e74c3c;
  color: white; border: none;
  padding: 8px 20px; border-radius: 20px; cursor: pointer;
  font-weight: bold; transition: all 0.3s ease;
}
.logout-btn:hover { background-color: #c0392b; transform: scale(1.05);  }

.main-content { padding: 30px; max-width: 1100px; margin: 0 auto; }
</style>
```

--- 

## 📂 文件位置: frontend\src\components\HelloWorld.vue
```vue
<script setup>
import { ref } from 'vue'
import viteLogo from '../assets/vite.svg'
import heroImg from '../assets/hero.png'
import vueLogo from '../assets/vue.svg'

const count = ref(0)
</script>

<template>
  <section id="center">
    <div class="hero">
      <img :src="heroImg" class="base" width="170" height="179" alt="" />
      <img :src="vueLogo" class="framework" alt="Vue logo" />
      <img :src="viteLogo" class="vite" alt="Vite logo" />
    </div>
    <div>
      <h1>Get started</h1>
      <p>Edit <code>src/App.vue</code> and save to test <code>HMR</code></p>
    </div>
    <button class="counter" @click="count++">Count is {{ count }}</button>
  </section>

  <div class="ticks"></div>

  <section id="next-steps">
    <div id="docs">
      <svg class="icon" role="presentation" aria-hidden="true">
        <use href="/icons.svg#documentation-icon"></use>
      </svg>
      <h2>Documentation</h2>
      <p>Your questions, answered</p>
      <ul>
        <li>
          <a href="https://vite.dev/" target="_blank">
            <img class="logo" :src="viteLogo" alt="" />
            Explore Vite
          </a>
        </li>
        <li>
          <a href="https://vuejs.org/" target="_blank">
            <img class="button-icon" :src="vueLogo" alt="" />
            Learn more
          </a>
        </li>
      </ul>
    </div>
    <div id="social">
      <svg class="icon" role="presentation" aria-hidden="true">
        <use href="/icons.svg#social-icon"></use>
      </svg>
      <h2>Connect with us</h2>
      <p>Join the Vite community</p>
      <ul>
        <li>
          <a href="https://github.com/vitejs/vite" target="_blank">
            <svg class="button-icon" role="presentation" aria-hidden="true">
              <use href="/icons.svg#github-icon"></use>
            </svg>
            GitHub
          </a>
        </li>
        <li>
          <a href="https://chat.vite.dev/" target="_blank">
            <svg class="button-icon" role="presentation" aria-hidden="true">
              <use href="/icons.svg#discord-icon"></use>
            </svg>
            Discord
          </a>
        </li>
        <li>
          <a href="https://x.com/vite_js" target="_blank">
            <svg class="button-icon" role="presentation" aria-hidden="true">
              <use href="/icons.svg#x-icon"></use>
            </svg>
            X.com
          </a>
        </li>
        <li>
          <a href="https://bsky.app/profile/vite.dev" target="_blank">
            <svg class="button-icon" role="presentation" aria-hidden="true">
              <use href="/icons.svg#bluesky-icon"></use>
            </svg>
            Bluesky
          </a>
        </li>
      </ul>
    </div>
  </section>

  <div class="ticks"></div>
  <section id="spacer"></section>
</template>

```

--- 

## 📂 文件位置: frontend\src\main.js
```js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router.js' // 路由

const app = createApp(App)
app.use(router) //启用路由

app.mount('#app')
```

--- 

## 📂 文件位置: frontend\src\router.js
```js
// 📂 所属文件: frontend/src/router.js
import { createRouter, createWebHistory } from 'vue-router';
import Login from './views/Login.vue';
import VenueList from './views/VenueList.vue';
import AdminDashboard from './views/AdminDashboard.vue';
import MyReservations from './views/MyReservations.vue';
import Register from './views/Register.vue';
import SubmitFeedback from './views/SubmitFeedback.vue';

// 🎓 知识点：在路由元信息（meta）中自定义我们想要的标题
const routes = [
  { path: '/', component: Login, meta: { title: '登录 - 校园预约系统' } },
  { path: '/register', component: Register, meta: { title: '注册账号' } },
  { path: '/venues', component: VenueList, meta: { title: '场馆大厅' } },
  { path: '/admin', component: AdminDashboard, meta: { title: '管理员后台' } },
  { path: '/my-reservations', component: MyReservations, meta: { title: '个人中心' } },
  { path: '/feedback', component: SubmitFeedback, meta: { title: '意见反馈' } }
];

const router = createRouter({
  history: createWebHistory(),
  routes: routes
});

// 🎓 ES6+ 语法：全局前置守卫。每次路由跳转前都会执行这个箭头函数
router.beforeEach((to, from, next) => {
  // document.title 是浏览器原生修改标签页名字的 API
  // 逻辑短路运算符 (||)：如果 to.meta.title 存在就用它，否则用默认名字
  document.title = to.meta.title || '校园多功能厅预约系统';
  next(); // 必须调用 next()，否则路由会被卡住不跳转
});

export default router;
```

--- 

## 📂 文件位置: frontend\src\views\AdminDashboard.vue
```vue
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
```

--- 

## 📂 文件位置: frontend\src\views\Login.vue
```vue
<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router'; // 路由

const username = ref('');
const password = ref('');
const router = useRouter(); // 路由调度

// 📂 所属文件/模块: frontend/src/views/Login.vue -> script 块
const handleLogin = async () => {
  try {
    const response = await axios.post('http://localhost:3000/api/login', {
      username: username.value,
      password: password.value
    });

    if (response.data.success) {
      alert(response.data.message); 

      // 将后端返回的userData 存进浏览器的缓存里
      sessionStorage.setItem('currentUser', JSON.stringify(response.data.userData));
      
      // ✨ 修改点：判断身份并进行不同的路由跳转
      // 🎓 基础知识：=== 是严格相等，推荐日常使用，避免类型隐式转换带来的坑
      const userType = response.data.userData.user_type;
      const userName = response.data.userData.user_name;
      
      if (userType === 2 || userName === 'admin') {
        router.push('/admin');  // 管理员直接进后台
      } else {
        router.push('/venues'); // 普通用户进大厅
      }

    } else {
      alert(response.data.message); 
    }
  } catch (error) {
    alert('后端失联啦！请检查 server 文件夹下有没有运行 node index.js');
  }
};
</script>



<template>
  <div class="login-container">
    <h2>校园多功能厅预约系统</h2>
    <p>用户登录</p>
    <div class="form-group">
      <label>账号：</label>
      <input type="text" v-model="username" placeholder="请输入学号/工号" />
    </div>
    <div class="form-group">
      <label>密码：</label>
      <input type="password" v-model="password" placeholder="请输入密码" />
    </div>
    <button @click="handleLogin">登录系统</button>
    <p class="to-register" @click="router.push('/register')">还没有账号？点击这里注册</p>
  </div>
</template>



<style scoped>
.login-container {
  max-width: 400px;
  margin: 100px auto;
  padding: 30px;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
  text-align: center;
  font-family: sans-serif;
}

.form-group {
  margin-bottom: 20px;
}

input {
  padding: 10px;
  width: 80%;
  border: 1px solid #ccc;
  border-radius: 5px;
}

button {
  padding: 10px 30px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
}

button:hover {
  background-color: #45a049;
}

.to-register {
  margin-top: 15px;
  color: #2196F3;
  cursor: pointer;
  font-size: 14px;
}

.to-register:hover { text-decoration: underline; }
</style>
```

--- 

## 📂 文件位置: frontend\src\views\MyReservations.vue
```vue
<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();
const currentUser = ref(null);

// 🌟 1. 频道开关：默认为"我的预约"
const activeTab = ref('reservations');

// 🌟 2. 存放三大模块的数据源
const reservationList = ref([]);
const messageList = ref([]);
const feedbackList = ref([]);

// 🌟 核心魔法：使用 computed 实时计算有几条"未读消息"
const unreadMsgCount = computed(() => {
  return messageList.value.filter(msg => msg.is_read === 0).length;
});

// ==========================================
// 🌟 数据拉取区
// ==========================================
const fetchAllMyData = async () => {
  // 导师提醒：这里已按第一期重构规范换成 sessionStorage
  const userStr = sessionStorage.getItem('currentUser');
  if (!userStr) {
    alert('系统忘了你是谁，请重新登录！');
    router.push('/'); 
    return;
  }
  
  currentUser.value = JSON.parse(userStr);
  const userId = currentUser.value.user_id;

  try {
    const resReservations = await axios.get(`http://localhost:3000/api/user/reservations?user_id=${userId}`);
    if (resReservations.data.success) reservationList.value = resReservations.data.data;

    const resMessages = await axios.get(`http://localhost:3000/api/user/messages?user_id=${userId}`);
    if (resMessages.data.success) messageList.value = resMessages.data.data;

    const resFeedbacks = await axios.get(`http://localhost:3000/api/user/my_feedbacks?user_id=${userId}`);
    if (resFeedbacks.data.success) feedbackList.value = resFeedbacks.data.data;
  } catch (error) {
    console.error('拉取个人数据失败：', error);
  }
};

onMounted(() => { fetchAllMyData(); });

// ==========================================
// 🌟 业务操作区
// ==========================================

// 点击未读消息时标记已读（乐观更新）
const handleReadMessage = async (msg) => {
  if (msg.is_read === 1) return;
  msg.is_read = 1;
  try {
    await axios.post('http://localhost:3000/api/user/read_message', { message_id: msg.message_id });
  } catch (error) { msg.is_read = 0; }
};

// ✨ 新增逻辑：用户主动取消预约
const handleCancelReservation = async (item) => {
  const confirmCancel = confirm(`确定要取消【${item.venue_name}】的预约吗？取消后需重新排队审核哦！`);
  if (!confirmCancel) return;

  try {
    const res = await axios.post('http://localhost:3000/api/user/cancel_reservation', {
      reservation_id: item.reservation_id,
      user_id: currentUser.value.user_id
    });
    alert(res.data.message);
    if (res.data.success) {
      // 取消成功，重新拉取最新数据刷新列表
      fetchAllMyData();
    }
  } catch (error) { alert('取消请求发送失败！'); }
};

// 🎓 ES6 基础复习：日期比较判定能否取消
// 把字符串转成 Date 对象，和当前时间(new Date())比对
const canCancel = (startTimeStr) => {
  const startTime = new Date(startTimeStr);
  const now = new Date();
  return startTime > now; // 只有在开始时间还没到的时候，才允许取消
};

// 时间美化小工具
const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const d = new Date(timeStr);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
</script>

<template>
  <div class="my-center-container">
    
    <div class="sidebar">
      <div class="profile-card">
        <div class="avatar">👤</div>
        <h3>{{ currentUser?.user_name }}</h3>
        <p class="user-role">
          {{ currentUser?.user_type === 0 ? '🏫 校内人员' : currentUser?.user_type === 2 ? '👑 管理员' : '🏢 校外人员' }}
        </p>
        <div class="credit-box">
          <span>信誉分</span>
          <strong :style="{ color: currentUser?.credit < 60 ? '#f56c6c' : '#67c23a' }">
            {{ currentUser?.credit }}
          </strong>
        </div>
      </div>

      <div class="nav-menu">
        <button :class="['menu-btn', activeTab === 'reservations' ? 'active' : '']" @click="activeTab = 'reservations'">
          📑 我的预约
        </button>
        <button :class="['menu-btn', activeTab === 'messages' ? 'active' : '']" @click="activeTab = 'messages'">
          ✉️ 系统消息 
          <span v-if="unreadMsgCount > 0" class="badge">{{ unreadMsgCount }}</span>
        </button>
        <button :class="['menu-btn', activeTab === 'feedbacks' ? 'active' : '']" @click="activeTab = 'feedbacks'">
          📝 反馈记录
        </button>
      </div>
    </div>

    <div class="main-content-area">
      
      <div v-if="activeTab === 'reservations'" class="tab-panel">
        <h2 class="panel-title">📑 预约记录</h2>
        <div v-if="reservationList.length === 0" class="empty-tip">您还没有预约过场馆哦~</div>
        
        <div class="card-list" v-else>
          <div class="record-card" v-for="item in reservationList" :key="item.reservation_id">
            
            <div class="card-header">
              <h3 class="venue-name">🏢 {{ item.venue_name }}</h3>
              <div class="header-right">
                <span v-if="item.status === 0" class="tag tag-warning">🟡 待审核</span>
                <span v-else-if="item.status === 1" class="tag tag-success">🟢 预约成功</span>
                <span v-else-if="item.status === 2" class="tag tag-danger">🔴 已被驳回</span>
                <span v-else-if="item.status === 3" class="tag tag-info">⚪ 已取消</span>
                
                <button 
                  v-if="item.status === 0 && canCancel(item.start_time)" 
                  class="cancel-link-btn" 
                  @click="handleCancelReservation(item)"
                >
                  取消预约
                </button>
              </div>
            </div>
            
            <div class="card-body time-block">
              <div class="time-row">
                <span class="icon">⏱️</span>
                <span class="label">开始：</span> 
                <span class="value">{{ formatTime(item.start_time) }}</span>
              </div>
              <div class="time-row">
                <span class="icon">🏁</span>
                <span class="label">结束：</span> 
                <span class="value">{{ formatTime(item.end_time) }}</span>
              </div>
            </div>

            <div class="credential-box" v-if="item.status === 1">
              <div class="cred-left">
                <span class="cred-title">🎟️ 您的专属入场码</span>
                <span class="cred-desc">请出示此码入场</span>
              </div>
              <div class="cred-code">{{ item.check_code || '未生成' }}</div>
            </div>

          </div>
        </div>
      </div>

      <div v-if="activeTab === 'messages'" class="tab-panel">
        <h2 class="panel-title">✉️ 系统消息</h2>
        <div v-if="messageList.length === 0" class="empty-tip">目前没有收到系统消息哦~</div>
        <div class="card-list" v-else>
          <div v-for="msg in messageList" :key="msg.message_id" 
               :class="['message-card', msg.is_read === 0 ? 'unread-msg' : '']"
               @click="handleReadMessage(msg)">
            <div class="msg-header">
              <div class="msg-sender"><span class="admin-icon">👑</span> <strong>系统管理员</strong></div>
              <div class="msg-right">
                <span class="msg-time">{{ formatTime(msg.created_at) }}</span>
                <span v-if="msg.is_read === 0" class="new-dot">New</span>
              </div>
            </div>
            <div class="msg-content-box"><p class="msg-content">{{ msg.content }}</p></div>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'feedbacks'" class="tab-panel">
        <h2 class="panel-title">📝 我的反馈与报修</h2>
        <div v-if="feedbackList.length === 0" class="empty-tip">您还没有提交过反馈哦~</div>
        <div class="card-list" v-else>
          <div class="record-card feedback-card" v-for="item in feedbackList" :key="item.feedback_id">
            <div class="fb-header">
              <span class="fb-type">{{ item.type === 1 ? '🔧 报修' : item.type === 2 ? '💡 建议' : '🚨 举报' }}</span>
              <span :class="item.status === 0 ? 'tag tag-warning' : 'tag tag-success'">
                {{ item.status === 0 ? '处理中' : '已回复' }}
              </span>
            </div>
            <p class="fb-content"><strong>我：</strong> {{ item.content }}</p>
            <div class="fb-reply" v-if="item.status === 1">
              <strong>👑 管理员回复：</strong> {{ item.admin_reply }}
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.my-center-container { display: flex; gap: 30px; max-width: 1100px; margin: 40px auto; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }

/* 左侧侧边栏 */
.sidebar { width: 280px; flex-shrink: 0; display: flex; flex-direction: column; gap: 20px; }
.profile-card { background: white; padding: 30px 20px; border-radius: 8px; border: 1px solid #ebeef5; text-align: center; }
.avatar { font-size: 50px; margin-bottom: 10px; }
.profile-card h3 { margin: 0 0 5px 0; color: #303133; font-size: 22px; }
.user-role { margin: 0 0 20px 0; color: #909399; font-size: 14px; }
.credit-box { background: #f5f7fa; padding: 15px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; }
.credit-box span { color: #606266; font-weight: bold; }
.credit-box strong { font-size: 24px; }

.nav-menu { background: white; border-radius: 8px; border: 1px solid #ebeef5; padding: 10px 0; display: flex; flex-direction: column; }
.menu-btn { background: none; border: none; padding: 15px 25px; text-align: left; font-size: 15px; color: #606266; cursor: pointer; transition: 0.3s; display: flex; align-items: center; justify-content: space-between;}
.menu-btn:hover { background: #ecf5ff; color: #409EFF; }
.menu-btn.active { border-left: 4px solid #409EFF; color: #409EFF; font-weight: bold; background: #ecf5ff; }
.badge { background: #f56c6c; color: white; padding: 2px 8px; border-radius: 10px; font-size: 12px; font-weight: bold; }

/* 右侧主内容区 */
.main-content-area { flex-grow: 1; background: white; border-radius: 8px; border: 1px solid #ebeef5; padding: 30px; min-height: 500px;}
.panel-title { margin-top: 0; color: #303133; border-bottom: 1px solid #ebeef5; padding-bottom: 15px; margin-bottom: 25px; font-size: 20px;}
.empty-tip { text-align: center; color: #909399; margin-top: 80px; font-size: 15px; }
.card-list { display: flex; flex-direction: column; gap: 20px; }

/* ================= 🌟 预约卡片 ================= */
.record-card { border: 1px solid #ebeef5; border-radius: 8px; padding: 20px; transition: 0.3s; background: #fff; }
.record-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.05); transform: translateY(-2px); }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
.venue-name { margin: 0; color: #303133; font-size: 18px; font-weight: bold; }
.header-right { display: flex; align-items: center; gap: 15px; }

/* 🌟 取消按钮文字版样式 */
.cancel-link-btn { background: none; border: none; color: #f56c6c; font-size: 13px; cursor: pointer; text-decoration: underline; padding: 0;}
.cancel-link-btn:hover { color: #d9363e; }

/* 时间块 */
.time-block { background-color: #f5f7fa; border-radius: 6px; padding: 12px 20px; display: flex; flex-direction: column; gap: 8px; }
.time-row { display: flex; align-items: center; font-size: 14px; }
.time-row .icon { margin-right: 8px; }
.time-row .label { color: #909399; width: 50px; }
.time-row .value { color: #303133; font-weight: 500; }

/* 🌟 入场凭证样式 */
.credential-box { margin-top: 15px; display: flex; justify-content: space-between; align-items: center; background: linear-gradient(135deg, #fdf6ec, #faecd8); padding: 15px 20px; border-radius: 6px; border: 1px dashed #e6a23c;}
.cred-left { display: flex; flex-direction: column; gap: 4px; }
.cred-title { color: #e6a23c; font-weight: bold; font-size: 15px; }
.cred-desc { color: #909399; font-size: 12px; }
.cred-code { background: #e6a23c; color: white; padding: 8px 18px; font-size: 18px; font-weight: 900; letter-spacing: 2px; border-radius: 4px; box-shadow: 0 2px 6px rgba(230,162,60,0.3);}

/* ================= 消息卡片 ================= */
.message-card { border-left: 4px solid #dcdfe6; background: #f5f7fa; padding: 15px 20px; border-radius: 0 6px 6px 0; cursor: pointer; transition: 0.3s; }
.message-card:hover { transform: translateX(5px); }
.unread-msg { border-left-color: #f56c6c; background: #fef0f0; }
.msg-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1px dashed #e4e7ed; padding-bottom: 8px; }
.msg-sender { display: flex; align-items: center; color: #303133; font-size: 14px; }
.msg-right { display: flex; align-items: center; gap: 10px; }
.msg-time { color: #909399; font-size: 12px; }
.new-dot { color: #f56c6c; font-size: 12px; font-weight: bold; border: 1px solid #f56c6c; padding: 1px 6px; border-radius: 10px; background: white;}
.msg-content { margin: 0; color: #606266; line-height: 1.5; font-size: 14px; }

/* ================= 反馈卡片 ================= */
.fb-header { display: flex; justify-content: space-between; margin-bottom: 12px; }
.fb-type { font-weight: bold; color: #409EFF; font-size: 14px;}
.fb-content { color: #606266; line-height: 1.5; margin-bottom: 15px; background: #f5f7fa; padding: 12px; border-radius: 6px; font-size: 14px;}
.fb-reply { background: #f0f9eb; padding: 12px; border-radius: 6px; color: #67c23a; font-size: 14px; line-height: 1.5; border: 1px solid #e1f3d8;}

/* 状态标签 (企业灰度版) */
.tag { padding: 4px 10px; border-radius: 4px; font-size: 12px; color: #606266; font-weight: bold; border: 1px solid #dcdfe6; background: #f4f4f5; }
.tag-warning { background-color: #fdf6ec; color: #e6a23c; border-color: #faecd8; }
.tag-success { background-color: #f0f9eb; color: #67c23a; border-color: #e1f3d8; }
.tag-danger { background-color: #fef0f0; color: #f56c6c; border-color: #fde2e2; }
.tag-info { background-color: #f4f4f5; color: #909399; border-color: #e9e9eb; }
</style>
```

--- 

## 📂 文件位置: frontend\src\views\Register.vue
```vue
<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

const username = ref('');
const password = ref('');
const confirmPassword = ref('');
const userType = ref('0'); // 默认选 0 (校内人员)
const certificateFile = ref(null); // 用来装用户选中的图片文件

// 处理图片
const handleFileChange = (event) => {
  // 把事件对象里的文件数据存进变量
  certificateFile.value = event.target.files[0];
};

// 提交注册表
const handleRegister = async () => {
  if (!username.value || !password.value) {
    alert('账号和密码必须填哦！'); return;
  }
  if (password.value !== confirmPassword.value) {
    alert('两次输入的密码不一样，请重新输入！'); return;
  }
  if (userType.value === '1' && !certificateFile.value) {
    alert('校外人员必须上传身份凭证图片！'); return;
  }

  // 组装 FormData
  const formData = new FormData();
  formData.append('username', username.value);
  formData.append('password', password.value);
  formData.append('userType', userType.value);

  // 如果是校外人员，就把图片 'file'也加入
  if (userType.value === '1') {
    formData.append('file', certificateFile.value);
  }

  try {
    // 带着数据去后端注册
    const response = await axios.post('http://localhost:3000/api/register', formData, {
      // 告诉后端还有图片文件
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    alert(response.data.message);

    // 如果注册成功，把用送回户登录页
    if (response.data.success) {
      router.push('/');
    }
  } catch (error) {
    alert('注册请求发送失败，请检查后端！');
  }
};
</script>

<template>
  <div class="register-container">
    <h2>📝 用户注册</h2>

    <div class="form-group">
      <label>账号：</label>
      <input type="text" v-model="username" placeholder="请输入你要注册的账号" />
    </div>

    <div class="form-group">
      <label>密码：</label>
      <input type="password" v-model="password" placeholder="请输入密码" />
    </div>

    <div class="form-group">
      <label>确认密码：</label>
      <input type="password" v-model="confirmPassword" placeholder="请再次输入密码" />
    </div>

    <div class="form-group radio-group">
      <label>您的身份：</label>
      <label><input type="radio" v-model="userType" value="0" /> 🏫 校内师生</label>
      <label><input type="radio" v-model="userType" value="1" /> 🏢 校外人员</label>
    </div>

    <div class="form-group file-group" v-if="userType === '1'">
      <label>请上传身份证明/单位介绍信：</label>
      <input type="file" accept="image/*" @change="handleFileChange" />
    </div>

    <div class="action-group">
      <button class="register-btn" @click="handleRegister">立即注册</button>
      <button class="back-btn" @click="router.push('/')">返回登录</button>
    </div>
  </div>
</template>

<style scoped>
.register-container { max-width: 450px; margin: 60px auto; padding: 30px; background: white; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
h2 { text-align: center; color: #333; margin-bottom: 20px; }
.form-group { margin-bottom: 15px; display: flex; flex-direction: column; gap: 5px; }
.form-group input[type="text"], .form-group input[type="password"] { padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; }
.radio-group { flex-direction: row; align-items: center; gap: 15px; }
.file-group { background: #f9f9f9; padding: 15px; border: 1px dashed #ccc; border-radius: 4px; }
.action-group { display: flex; flex-direction: column; gap: 10px; margin-top: 25px; }
.register-btn { padding: 12px; background: #4CAF50; color: white; border: none; border-radius: 4px; font-size: 16px; cursor: pointer; transition: 0.3s; }
.register-btn:hover { background: #45a049; }
.back-btn { padding: 10px; background: transparent; color: #666; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; }
.back-btn:hover { background: #f5f5f5; }
</style>

```

--- 

## 📂 文件位置: frontend\src\views\SubmitFeedback.vue
```vue
<script setup>
import { ref } from 'vue';
import axios from 'axios';

// 表单
const type = ref('1'); // 默认"1" (设备报修)
const content = ref(''); 

// 反馈
const handleSubmit = async () => {
   if (!content.value.trim()) {
    alert('请填写反馈内容哦！');
    return;
  }

  //  从缓存提取用户信息
  const userStr = sessionStorage.getItem('currentUser');
  if (!userStr) {
    alert('系统忘了你是谁，请重新登录！');
    return;
  }
  const user = JSON.parse(userStr);

  try {
    // 带着用户信息向后端发起 POST 请求
    const response = await axios.post('http://localhost:3000/api/user/feedback', {
      user_id: user.user_id,
      type: parseInt(type.value), // 强转成数字 1 传给数据库
      content: content.value
    });

    alert(response.data.message);

    // 提交成功，输入框清空
    if (response.data.success) {
      content.value = '';
    }
  } catch (error) {
    alert('提交失败，请检查后端服务！');
  }
};
</script>

<template>
  <div class="feedback-container">
    <h2>📩 意见反馈与报修信箱</h2>

    <div class="form-group">
      <label>请选择反馈类型：</label>
      <select v-model="type" class="form-select">
        <option value="1">🔧 设备报修 (如多媒体故障)</option>
        <option value="2">💡 意见建议 (如场馆环境改善)</option>
        <option value="3">🚨 违规举报 (如他人恶意占座)</option>
      </select>
    </div>

    <div class="form-group">
      <label>详细描述：</label>
      <textarea
        v-model="content"
        rows="6"
        placeholder="请详细描述您遇到的问题、建议或举报对象..."
        class="form-textarea"
      ></textarea>
    </div>

    <button class="submit-btn" @click="handleSubmit">确认提交</button>
  </div>
</template>

<style scoped>
.feedback-container { max-width: 600px; margin: 50px auto; padding: 30px; background: white; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); font-family: sans-serif;}
h2 { text-align: center; color: #333; margin-top: 0; margin-bottom: 25px; }
.form-group { margin-bottom: 20px; display: flex; flex-direction: column; gap: 8px; }
.form-group label { font-weight: bold; color: #555; }
.form-select, .form-textarea { padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 15px; width: 100%; box-sizing: border-box; }
.form-textarea { resize: vertical; /* 允许用户上下拖动放大文本框 */ }
.form-select:focus, .form-textarea:focus { outline: none; border-color: #4CAF50; box-shadow: 0 0 5px rgba(76, 175, 80, 0.2); }
.submit-btn { width: 100%; padding: 12px; background: #4CAF50; color: white; border: none; border-radius: 6px; font-size: 16px; font-weight: bold; cursor: pointer; transition: 0.3s; }
.submit-btn:hover { background: #45a049; }
</style>

```

--- 

## 📂 文件位置: frontend\src\views\VenueList.vue
```vue
<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';

// ==========================================
// 🌟 1. 核心数据源
// ==========================================
const venueList = ref([]); 

// ==========================================
// 🌟 2. 基础检索专用变量
// ==========================================
const searchQuery = ref('');
const appliedQuery = ref('');   

const executeSearch = () => { appliedQuery.value = searchQuery.value.trim(); };

// 🌟 核心魔法：利用 computed 实时计算过滤后的场馆列表 (全字段深度检索版)
const filteredVenues = computed(() => {
  if (!appliedQuery.value) return venueList.value;
  const keyword = appliedQuery.value.toLowerCase(); 
  
  return venueList.value.filter(venue => {
    // 🎓 ES6: 将所有允许被搜索的字段放进一个数组
    const searchFields = [
      venue.venue_name,
      venue.description,
      venue.location,
      String(venue.capacity) // 注意：容量是数字，必须用 String() 转成字符串才能用 includes
    ];
    
    // 使用 some() 进行地毯式排查，只要任何一个字段包含关键词，就留下它
    return searchFields.some(field => field && field.toLowerCase().includes(keyword));
  });
});

// ==========================================
// 🌟 3. 高级时间段检索专用变量与逻辑
// ==========================================
const filterStartTime = ref(''); 
const filterEndTime = ref('');   
const isTimeFiltered = ref(false);

const handleTimeFilter = async () => {
  if (!filterStartTime.value || !filterEndTime.value) { alert('请先选择完整的开始和结束时间！'); return; }
  if (filterStartTime.value >= filterEndTime.value) { alert('结束时间必须大于开始时间哦！'); return; }

  try {
    const response = await axios.post('http://localhost:3000/api/venues/available', {
      search_start: filterStartTime.value,
      search_end: filterEndTime.value
    });
    if (response.data.success) {
      // 在高级检索模式下，系统返回的场馆是绝对空闲的，我们直接把它们的占用档期设为空数组
      const availableVenues = response.data.data.map(v => ({ ...v, occupiedSlots: [] }));
      venueList.value = availableVenues;
      isTimeFiltered.value = true;
      alert(`🎉 检索成功！为您找到 ${response.data.data.length} 个该时段空闲的场馆。`);
    }
  } catch (error) { alert('筛选请求失败，请检查后端！'); }
};

const resetFilter = () => {
  filterStartTime.value = '';
  filterEndTime.value = ''; 
  isTimeFiltered.value = false; 
  fetchVenues(); 
};

// ==========================================
// 🌟 4. 计算场馆当前状态
// ==========================================
const getRealTimeStatus = (venue) => {
  if (venue.status !== 0) return { text: '停用/维护', class: 'status-closed', canBook: false };

  const now = new Date();
  const currentHourStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ':00';
                         
  if (currentHourStr >= venue.open_time && currentHourStr <= venue.close_time) {
    return { text: '营业中', class: 'status-open', canBook: true };
  } else {
    return { text: '休息中', class: 'status-resting', canBook: true };
  }
};

// ==========================================
// 🌟 5. 预约弹窗相关变量
// ==========================================
const showModal = ref(false); 
const currentVenue = ref({});
const startTime = ref('');
const endTime = ref('');

const getImageUrl = (path) => { if (!path) return ''; return `http://localhost:3000/${path.replace(/\\/g, '/')}`; };

// ==========================================
// 🌟 6. 核心重构：一次性拉取场馆与全量档期
// ==========================================
const fetchVenues = async () => {
  try {
    const userStr = sessionStorage.getItem('currentUser');
    let isAdmin = false;
    if (userStr) {
      const user = JSON.parse(userStr);
      isAdmin = (user.user_type === 2 || user.user_name === 'admin');
    }
    
    // 动作 1：拉取场馆列表
    const apiUrl = isAdmin ? 'http://localhost:3000/api/admin/venues' : 'http://localhost:3000/api/venues';
    const resVenues = await axios.get(apiUrl);
    
    // 动作 2：拉取全校未来所有的被占档期 (不传ID，查全部)
    const resSchedules = await axios.get('http://localhost:3000/api/venues/all_future_reservations');

    if (resVenues.data.success) {
      const venues = resVenues.data.data;
      const allSchedules = resSchedules.data.success ? resSchedules.data.data : [];

      // 🎓 ES6 魔法核心：遍历场馆，把属于该场馆的档期，塞进场馆对象的 occupiedSlots 属性里
      venues.forEach(venue => {
        // filter 过滤出所有 venue_id 匹配的档期
        venue.occupiedSlots = allSchedules.filter(s => s.venue_id === venue.venue_id);
      });

      // 组装完毕，一次性喂给 Vue 进行渲染！
      venueList.value = venues;
    }
  } catch (error) { alert('获取大厅数据失败！'); }
};

onMounted(() => { fetchVenues(); });

const openReserveModal = (venue) => {
  currentVenue.value = venue;
  startTime.value = isTimeFiltered.value ? filterStartTime.value : '';
  endTime.value = isTimeFiltered.value ? filterEndTime.value : '';
  showModal.value = true;
};

const handleReserve = async () => {
  if (!startTime.value || !endTime.value) { alert('请选择完整的开始和结束时间！'); return; }
  if (startTime.value >= endTime.value) { alert('结束时间必须大于开始时间！'); return; }

  const startHour = startTime.value.split('T')[1] + ':00';
  const endHour = endTime.value.split('T')[1] + ':00';
  if (startHour < currentVenue.value.open_time || endHour > currentVenue.value.close_time) {
    alert(`预约失败！该场馆的营业时间为 ${currentVenue.value.open_time} 至 ${currentVenue.value.close_time}。`);
    return;
  }

  const userStr = sessionStorage.getItem('currentUser');
  if (!userStr) { alert('请重新登录！'); return; }
  const user = JSON.parse(userStr);

  if (user.credit < 60) {
    alert(`警告：当前信用分为 ${user.credit} 分，预约权限已被冻结！`);
    showModal.value = false; return; 
  }

  try {
    const response = await axios.post('http://localhost:3000/api/reserve', {
      venue_id: currentVenue.value.venue_id, user_id: user.user_id, start_time: startTime.value, end_time: endTime.value
    });
    alert(response.data.message);
    
    if (response.data.success) {
      showModal.value = false;
      // 预约成功后，重新执行全量拉取，刷新外面的时间轴
      fetchVenues(); 
      if (isTimeFiltered.value) handleTimeFilter();
    }
  } catch (error) { alert('请求发送失败，请检查后端！'); }
};

// ==========================================
// 🌟 小工具区
// ==========================================
const formatVisualTime = (timeStr) => {
  const d = new Date(timeStr);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const date = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${month}-${date} ${hours}:${minutes}`;
};
</script>

<template>
  <div class="venue-container">
    <h2>🎉 校园多功能厅大厅</h2>

    <div class="filter-dashboard">
      <div class="search-box">
        <input type="text" v-model="searchQuery" @keyup.enter="executeSearch" placeholder="🔍 输入场馆名称或特色..." class="search-input" />
        <button class="action-btn primary-btn" @click="executeSearch">搜索</button>
      </div>

      <div class="time-filter-box">
        <span class="filter-label" style="width: auto;">⏰ 找空闲场地：</span>
        <input type="datetime-local" v-model="filterStartTime" class="time-input" />
        <span style="color: #909399; font-weight: bold;">至</span>
        <input type="datetime-local" v-model="filterEndTime" class="time-input" />
        <button class="action-btn success-btn" @click="handleTimeFilter">检索档期</button>
        <button v-if="isTimeFiltered" class="action-btn reset-btn" @click="resetFilter">重置列表</button>
      </div>
    </div>

    <div v-if="filteredVenues.length === 0" class="empty-tip">
      没有找到相关场馆哦，换个关键词或时间段试试吧~
    </div>

    <div class="grid-card-list">
      <div class="venue-card" v-for="venue in filteredVenues" :key="venue.venue_id">
        <div class="venue-image-wrapper">
          <img v-if="venue.image_url" :src="getImageUrl(venue.image_url)" alt="实景图" class="venue-image" />
          <div v-else class="venue-image-placeholder">暂无实景图</div>
          <span :class="['status-badge', getRealTimeStatus(venue).class]">
            {{ getRealTimeStatus(venue).text }}
          </span>
        </div>
        
        <div class="venue-info">
          <h3 class="venue-title">{{ venue.venue_name }}</h3>
          
          <div class="info-row"><span class="info-label">📍 位 置：</span><span class="info-value">{{ venue.location || '暂无地址' }}</span></div>
          <div class="info-row"><span class="info-label">👥 容 量：</span><span class="info-value">{{ venue.capacity }} 人</span></div>
          <div class="info-row"><span class="info-label">⏰ 营 业：</span><span class="info-value">{{ venue.open_time }} - {{ venue.close_time }}</span></div>
          
          <p class="desc-text"><strong>简介：</strong>{{ venue.description || '暂无详细介绍' }}</p>
          
          <div class="mini-schedule-board">
            <div class="mini-schedule-title">📅 近期占用时段：</div>
            
            <div v-if="venue.occupiedSlots && venue.occupiedSlots.length > 0" class="mini-slot-list">
              <div class="mini-slot-item" v-for="(slot, index) in venue.occupiedSlots.slice(0, 3)" :key="index">
                <span style="color:#f56c6c; font-size:12px; margin-right:4px;">🚨</span>
                {{ formatVisualTime(slot.start_time) }} ~ {{ formatVisualTime(slot.end_time) }}
              </div>
              <div v-if="venue.occupiedSlots.length > 3" class="mini-slot-more">
                ...等剩余 {{ venue.occupiedSlots.length - 3 }} 个时段
              </div>
            </div>
            
            <div v-else class="mini-slot-empty">
              ✨ 近期全空，可随时预约
            </div>
          </div>

          <div class="bottom-actions">
            <button class="reserve-btn" :disabled="!getRealTimeStatus(venue).canBook" @click="openReserveModal(venue)">
              {{ getRealTimeStatus(venue).canBook ? '立即预约' : '暂不可约' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay">
      <div class="modal-content">
        <h3>预约：{{ currentVenue.venue_name }}</h3>
        <p class="time-tip">⏰ 场馆每日营业时间: {{ currentVenue.open_time }} - {{ currentVenue.close_time }}</p>
        <p style="text-align:center; color:#909399; font-size:13px; margin-bottom: 20px;">请参考场馆卡片上的占用时段，避开已被预约的时间。</p>

        <div class="form-group"><label>您要预约的开始时间：</label><input type="datetime-local" v-model="startTime" /></div>
        <div class="form-group"><label>您要预约的结束时间：</label><input type="datetime-local" v-model="endTime" /></div>
        
        <div class="modal-actions">
          <button class="cancel-btn" @click="showModal = false">取消</button>
          <button class="confirm-btn" @click="handleReserve">确认提交</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 基础排版 */
.venue-container { max-width: 1100px; margin: 40px auto; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
.empty-tip { text-align: center; color: #909399; margin-top: 50px; font-size: 15px; }

/* 检索控制台 */
.filter-dashboard { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 12px 0 rgba(0,0,0,0.05); margin-bottom: 30px; border: 1px solid #ebeef5; }
.search-box { display: flex; gap: 10px; margin-bottom: 20px; }
.search-input { flex-grow: 1; padding: 10px 15px; border: 1px solid #dcdfe6; border-radius: 4px; font-size: 14px; outline: none; transition: 0.3s; }
.search-input:focus { border-color: #409EFF; }
.time-filter-box { display: flex; align-items: center; gap: 10px; background: #f5f7fa; padding: 15px; border-radius: 4px; border: 1px solid #ebeef5;}
.filter-label { font-weight: bold; color: #606266; font-size: 14px;}
.time-input { padding: 8px 12px; border: 1px solid #dcdfe6; border-radius: 4px; outline: none; font-size: 14px;}
.action-btn { padding: 9px 20px; border: none; border-radius: 4px; font-size: 14px; cursor: pointer; transition: 0.3s; color: white; }
.primary-btn { background: #409EFF; } .primary-btn:hover { background: #66b1ff; }
.success-btn { background: #67c23a; } .success-btn:hover { background: #85ce61; }
.reset-btn { background: #909399; } .reset-btn:hover { background: #a6a9ad; }

/* Grid 网格卡片布局 */
.grid-card-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 25px; }
.venue-card { display: flex; flex-direction: column; background: white; border: 1px solid #ebeef5; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 12px 0 rgba(0,0,0,0.03); transition: all 0.3s ease; }
.venue-card:hover { transform: translateY(-5px); box-shadow: 0 8px 24px rgba(0,0,0,0.1); }

/* 图片区域 */
.venue-image-wrapper { position: relative; width: 100%; height: 180px; }
.venue-image, .venue-image-placeholder { width: 100%; height: 100%; object-fit: cover; }
.venue-image-placeholder { background-color: #f5f7fa; color: #a8abb2; display: flex; justify-content: center; align-items: center; font-size: 14px; }
.status-badge { position: absolute; top: 10px; right: 10px; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: bold; box-shadow: 0 2px 6px rgba(0,0,0,0.15); z-index: 2;}
.status-open { color: white; background: #67c23a; } .status-resting { color: white; background: #e6a23c; } .status-closed { color: white; background: #f56c6c; }

/* 文字信息区域 */
.venue-info { padding: 18px; display: flex; flex-direction: column; flex-grow: 1; gap: 8px; }
.venue-title { margin: 0 0 10px 0; color: #303133; font-size: 18px; font-weight: bold; }

/* 🌟 核心排版修复：增加了宽度，并强制不换行 (nowrap) */
.info-row { display: flex; font-size: 14px; }
.info-label { color: #909399; width: 75px; flex-shrink: 0; white-space: nowrap; }
.info-value { color: #606266; font-weight: 500;}

.desc-text { font-size: 13px; color: #909399; line-height: 1.6; margin-top: 8px; margin-bottom: 0; display: -webkit-box; line-clamp: 2; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; } 

/* ✨ 迷你日程表面板样式 */
.mini-schedule-board { margin-top: 15px; background: #fdfdfd; border: 1px solid #ebeef5; border-radius: 6px; padding: 10px; }
.mini-schedule-title { margin: 0 0 8px 0; color: #909399; font-size: 12px; font-weight: bold; }
.mini-slot-list { display: flex; flex-direction: column; gap: 4px; }
.mini-slot-item { font-size: 12px; color: #606266; background: #fef0f0; padding: 4px 8px; border-radius: 4px; border-left: 3px solid #f56c6c; }
.mini-slot-more { font-size: 12px; color: #409EFF; text-align: center; margin-top: 4px; cursor: pointer; }
.mini-slot-empty { font-size: 12px; color: #67c23a; font-weight: bold; padding: 4px 0; }

/* 底部操作区 */
.bottom-actions { margin-top: auto; padding-top: 15px; margin-top: 15px; border-top: 1px solid #ebeef5; display: flex; justify-content: flex-end; }
.reserve-btn { padding: 8px 20px; background-color: #409EFF; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; transition: 0.3s; }
.reserve-btn:hover { background-color: #66b1ff; }
.reserve-btn:disabled { background-color: #a0cfff; cursor: not-allowed; }

/* 弹窗通用现代风样式 */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background-color: rgba(0, 0, 0, 0.6); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal-content { background: white; padding: 30px; border-radius: 8px; width: 380px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); }
.modal-content h3 { margin-top: 0; text-align: center; color: #303133; margin-bottom: 10px;}
.time-tip { text-align: center; color: #409EFF; font-size: 13px; font-weight: bold; }
.form-group { margin-bottom: 15px; display: flex; flex-direction: column; gap: 8px;}
.form-group label { color: #606266; font-size: 14px; font-weight: bold;}
.form-group input { padding: 10px; border: 1px solid #dcdfe6; border-radius: 4px; outline: none; transition: 0.3s;}
.form-group input:focus { border-color: #409EFF; }
.modal-actions { display: flex; justify-content: space-between; margin-top: 25px; }
.cancel-btn { padding: 9px 20px; background: white; color: #606266; border: 1px solid #dcdfe6; border-radius: 4px; cursor: pointer; transition: 0.3s;}
.cancel-btn:hover { color: #409EFF; border-color: #c6e2ff; background: #ecf5ff; }
.confirm-btn { padding: 9px 20px; background: #67c23a; color: white; border: none; border-radius: 4px; cursor: pointer; transition: 0.3s;}
.confirm-btn:hover { background: #85ce61; }
</style>
```

--- 

## 📂 文件位置: server\index.js
```js
// 📂 文件位置: server/index.js
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import multer from 'multer'; // 操作文件
import path from 'path';     // 路径
import cron from 'node-cron';

const app = express();
app.use(cors());
app.use(express.json());

// 允许前端通过网址查看上传的图片
app.use('/uploads', express.static('uploads'));

// ==========================================
// 🌟 1. 数据库连接池与文件上传配置
// ==========================================
const pool = mysql.createPool({
    host: 'localhost', 
    user: 'root', 
    password: 'root123', 
    database: 'reservation_system'
});

// 配置 multer，文件名称存放地址
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); 
    },
    filename: function (req, file, cb) {
        // 根据时间戳命名，防止图片重名
        cb(null, Date.now() + path.extname(file.originalname)); 
    }
});
const upload = multer({ storage: storage });

// ==========================================
// 🌟 2. 账号与认证模块
// ==========================================
// 注册接口（支持图片上传）
app.post('/api/register', upload.single('file'), async (req, res) => {
    const { username, password, userType } = req.body;
    const typeNum = parseInt(userType);
    const auditStatus = typeNum === 1 ? 0 : 1; // 校外默认待审，校内直接通过
    const certPath = req.file ? req.file.path : null;

    try {
        const [exist] = await pool.query('SELECT * FROM users WHERE user_name = ?', [username]);
        if (exist.length > 0) {
            return res.json({ success: false, message: '手慢了，该账号已被注册！' });
        }

        await pool.query(
            `INSERT INTO users (user_name, password, user_type, credit, certificate, audit_status) VALUES (?, ?, ?, 100, ?, ?)`,
            [username, password, typeNum, certPath, auditStatus]
        );
        res.json({ success: true, message: typeNum === 1 ? '注册成功！请等待审核。' : '注册成功！快去登录吧！' });
    } catch (error) {
        res.json({ success: false, message: '注册失败，数据库开小差了！' });
    }
});

// 登录接口
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        // 🚨 拦截回收站(is_deleted=1)的账号
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE user_name = ? AND password = ? AND is_deleted = 0',
            [username, password]
        );

        if (rows.length > 0) {
            const user = rows[0];
            if (user.audit_status === 0) return res.json({ success: false, message: '您的账号凭证还在审核中！' });
            if (user.audit_status === 2) return res.json({ success: false, message: '抱歉，账号已被封禁或驳回！' });
            
            res.json({
                success: true,
                message: '登录成功！',
                userData: { user_id: user.user_id, user_name: user.user_name, user_type: user.user_type, credit: user.credit }
            });
        } else {
            res.json({ success: false, message: '账号或密码错误，请重试！' });
        }
    } catch (error) {
        res.json({ success: false, message: '登录验证失败！' });
    }
});

// ==========================================
// 🌟 3. 普通用户：场馆查询与预约模块
// ==========================================
// 获取场馆列表 (仅展示正常营业且未被删除的)
app.get('/api/venues', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM venues WHERE status = 0 AND is_deleted = 0');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取场馆数据失败！' });
    }
});

// 提交预约请求与核心防冲突检测
app.post('/api/reserve', async (req, res) => {
    const { venue_id, user_id, start_time, end_time } = req.body;
    try {
        // 🚨 回收站里的预约单不参与冲突检测
        const [conflicts] = await pool.query(
            `SELECT * FROM reservations WHERE venue_id = ? AND status IN (0, 1) AND is_deleted = 0 AND start_time < ? AND end_time > ?`,
            [venue_id, end_time, start_time]
        );

        if (conflicts.length > 0) return res.json({ success: false, message: '撞车啦！该时间段已被占用！' });

        await pool.query(
            `INSERT INTO reservations (venue_id, user_id, start_time, end_time, status) VALUES (?, ?, ?, ?, 0)`,
            [venue_id, user_id, start_time, end_time]
        );
        res.json({ success: true, message: '预约请求已提交，等待管理员审核！' });
    } catch (error) {
        res.json({ success: false, message: '系统开小差了，请稍后重试！' });
    }
});

// 普通用户：获取个人预约记录
app.get('/api/user/reservations', async (req, res) => {
    const { user_id } = req.query;
    try {
        const [rows] = await pool.query(`
            SELECT r.*, v.venue_name FROM reservations r
            JOIN venues v ON r.venue_id = v.venue_id
            WHERE r.user_id = ? AND r.is_deleted = 0 ORDER BY r.start_time DESC
        `, [user_id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取个人预约记录失败！' });
    }
});

// 普通用户：主动取消预约
app.post('/api/user/cancel_reservation', async (req, res) => {
    const { reservation_id, user_id } = req.body;
    try {
        await pool.query('UPDATE reservations SET status = 3 WHERE reservation_id = ? AND user_id = ?', [reservation_id, user_id]);
        res.json({ success: true, message: '预约已成功取消！' });
    } catch(error) {
        res.json({ success: false, message: '取消失败，请重试！' });
    }
});

// ==========================================
// 🌟 4. 管理员：大后台基础查询接口 (自动过滤回收站)
// ==========================================
app.get('/api/admin/reservations', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT r.reservation_id, r.start_time, r.end_time, r.status, u.user_name, v.venue_name
            FROM reservations r
            JOIN users u ON r.user_id = u.user_id
            JOIN venues v ON r.venue_id = v.venue_id
            WHERE r.is_deleted = 0 ORDER BY r.start_time DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取预约列表失败！' });
    }
});

app.get('/api/admin/all_users', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT user_id, user_name, user_type, credit, audit_status FROM users WHERE user_type != 2 AND user_name != "admin" AND is_deleted = 0 ORDER BY user_id ASC'
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取全部用户列表失败！' });
    }
});

app.get('/api/admin/venues', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM venues WHERE is_deleted = 0 ORDER BY status ASC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取场馆数据失败！' });
    }
});

// ==========================================
// 🌟 5. 管理员：统一设置与软删除操作
// ==========================================
// 用户统一操作
app.post('/api/admin/batch_users_action', async (req, res) => {
    const { user_ids, action, value } = req.body; 
    if (!user_ids || user_ids.length === 0) return res.json({ success: false, message: '请选择用户！' });

    try {
        const placeholders = user_ids.map(() => '?').join(',');
        if (action === 'delete') {
            await pool.query(`UPDATE users SET is_deleted = 1 WHERE user_id IN (${placeholders})`, user_ids);
        } else if (action === 'approve') {
            await pool.query(`UPDATE users SET audit_status = 1 WHERE user_id IN (${placeholders})`, user_ids);
        } else if (action === 'ban') {
            await pool.query(`UPDATE users SET audit_status = 2 WHERE user_id IN (${placeholders})`, user_ids);
        } else if (action === 'update_credit') {
            await pool.query(`UPDATE users SET credit = ? WHERE user_id IN (${placeholders})`, [value, ...user_ids]);
        }
        res.json({ success: true, message: '🎉 用户统一操作成功！' });
    } catch (error) {
        res.json({ success: false, message: '操作失败！' });
    }
});

// 场馆统一操作
app.post('/api/admin/batch_venues_action', async (req, res) => {
    const { venue_ids, action } = req.body;
    if (!venue_ids || venue_ids.length === 0) return res.json({ success: false, message: '请选择场馆！' });

    try {
        const placeholders = venue_ids.map(() => '?').join(',');
        if (action === 'open') {
            await pool.query(`UPDATE venues SET status = 0 WHERE venue_id IN (${placeholders})`, venue_ids);
        } else if (action === 'close') {
            await pool.query(`UPDATE venues SET status = 1 WHERE venue_id IN (${placeholders})`, venue_ids);
        } else if (action === 'delete') {
            await pool.query(`UPDATE venues SET is_deleted = 1 WHERE venue_id IN (${placeholders})`, venue_ids);
        }
        res.json({ success: true, message: '🎉 场馆状态更新成功！' });
    } catch (error) {
        res.json({ success: false, message: '操作失败！' });
    }
});

// 预约移入回收站
app.post('/api/admin/batch_reservations_action', async (req, res) => {
    const { reservation_ids, action } = req.body;
    if (!reservation_ids || reservation_ids.length === 0) return res.json({ success: false, message: '请选择记录！' });
    
    try {
        if (action === 'delete') {
            const placeholders = reservation_ids.map(() => '?').join(',');
            await pool.query(`UPDATE reservations SET is_deleted = 1 WHERE reservation_id IN (${placeholders})`, reservation_ids);
        }
        res.json({ success: true, message: '🎉 记录已移至回收站！' });
    } catch (error) {
        res.json({ success: false, message: '操作失败！' });
    }
});

// ==========================================
// 🌟 6. 回收站专用接口
// ==========================================
app.get('/api/admin/recycle_data', async (req, res) => {
    const { type } = req.query; // 'user', 'venue', 'reservation'
    try {
        let rows = [];
        if (type === 'user') {
            [rows] = await pool.query('SELECT user_id AS id, user_name AS name, "用户" AS type_label FROM users WHERE is_deleted = 1');
        } else if (type === 'venue') {
            [rows] = await pool.query('SELECT venue_id AS id, venue_name AS name, "场馆" AS type_label FROM venues WHERE is_deleted = 1');
        } else if (type === 'reservation') {
            [rows] = await pool.query('SELECT reservation_id AS id, CONCAT("订单号: ", reservation_id) AS name, "预约单" AS type_label FROM reservations WHERE is_deleted = 1');
        }
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取回收站失败！' });
    }
});

app.post('/api/admin/recycle_action', async (req, res) => {
    const { ids, type, action } = req.body; 
    if (!ids || ids.length === 0) return res.json({ success: false, message: '请选择数据！' });

    try {
        const placeholders = ids.map(() => '?').join(',');
        let tableName = type === 'user' ? 'users' : (type === 'venue' ? 'venues' : 'reservations');
        let idColumn = type === 'user' ? 'user_id' : (type === 'venue' ? 'venue_id' : 'reservation_id');

        if (action === 'restore') {
            await pool.query(`UPDATE ${tableName} SET is_deleted = 0 WHERE ${idColumn} IN (${placeholders})`, ids);
            res.json({ success: true, message: '♻️ 数据已成功恢复！' });
        } else if (action === 'hard_delete') {
            // 彻底物理删除
            await pool.query(`DELETE FROM ${tableName} WHERE ${idColumn} IN (${placeholders})`, ids);
            res.json({ success: true, message: '❌ 数据已彻底物理销毁！' });
        }
    } catch (error) {
        res.json({ success: false, message: '操作失败！' });
    }
});

// ==========================================
// 🌟 7. 管理员：场馆增改与智能导入
// ==========================================
// 手动新增单条场馆
app.post('/api/admin/add_venue_single', upload.single('file'), async (req, res) => {
    const { venue_name, capacity, location, open_time, close_time, description } = req.body;
    const imagePath = req.file ? req.file.path : null;
    try {
        await pool.query(
            `INSERT INTO venues (venue_name, capacity, location, open_time, close_time, description, image_url, status) VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
            [venue_name, capacity, location, open_time, close_time, description, imagePath]
        );
        res.json({ success: true, message: '🎉 新场馆添加成功！' });
    } catch (error) {
        res.json({ success: false, message: '添加失败！' });
    }
});

// 场馆全量修改 (支持换图片)
app.post('/api/admin/edit_venue_full', upload.single('file'), async (req, res) => {
    const { venue_id, venue_name, capacity, location, open_time, close_time, description, status } = req.body;
    try {
        if (req.file) {
            await pool.query(
                `UPDATE venues SET venue_name=?, capacity=?, location=?, open_time=?, close_time=?, description=?, status=?, image_url=? WHERE venue_id=?`,
                [venue_name, capacity, location, open_time, close_time, description, status, req.file.path, venue_id]
            );
        } else {
            await pool.query(
                `UPDATE venues SET venue_name=?, capacity=?, location=?, open_time=?, close_time=?, description=?, status=? WHERE venue_id=?`,
                [venue_name, capacity, location, open_time, close_time, description, status, venue_id]
            );
        }
        res.json({ success: true, message: '🎉 场馆保存成功！' });
    } catch (error) {
        res.json({ success: false, message: '修改失败！' });
    }
});

// 智能批量导入场馆
app.post('/api/admin/batch_add_venues', async (req, res) => {
    const { venues } = req.body;
    if (!venues || venues.length === 0) return res.json({ success: false, message: '数据无效' });
    try {
        const values = venues.map(v => [
            v.venue_name, v.capacity || 50, v.location || '暂无', v.open_time || '08:00', v.close_time || '22:00', v.description || '', v.image_url || null, 0
        ]);
        await pool.query('INSERT INTO venues (venue_name, capacity, location, open_time, close_time, description, image_url, status) VALUES ?', [values]);
        res.json({ success: true, message: `🎉 成功识别导入 ${venues.length} 个新场馆！` });
    } catch (error) {
        res.json({ success: false, message: '导入失败！' });
    }
});

// 智能批量导入用户
app.post('/api/admin/batch_add_users', async (req, res) => {
    const { users } = req.body; 
    if (!users || users.length === 0) return res.json({ success: false, message: '没有接收到有效数据！' });
    try {
        const values = users.map(u => [u.user_name, u.password, u.user_type, 100, 1, null]);
        // INSERT IGNORE 防止同名报错
        const [result] = await pool.query(
            'INSERT IGNORE INTO users (user_name, password, user_type, credit, audit_status, certificate) VALUES ?',
            [values]
        );
        res.json({ success: true, message: `🎉 成功新增 ${result.affectedRows} 名用户。` });
    } catch (error) {
        res.json({ success: false, message: '批量导入失败！' });
    }
});


// ==========================================
// 🌟 8. 意见反馈与系统留言模块
// ==========================================
app.post('/api/user/feedback', async (req, res) => {
    const { user_id, type, content } = req.body;
    try {
        await pool.query('INSERT INTO feedbacks (user_id, type, content) VALUES (?, ?, ?)', [user_id, type, content]);
        res.json({ success: true, message: '提交成功，感谢您的反馈！' });
    } catch (error) {
        res.json({ success: false, message: '提交失败，请稍后重试！' });
    }
});

app.get('/api/user/my_feedbacks', async (req, res) => {
    const { user_id } = req.query; 
    try {
        const [rows] = await pool.query('SELECT * FROM feedbacks WHERE user_id = ? ORDER BY created_at DESC', [user_id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取反馈记录失败！' });
    }
});

app.get('/api/admin/feedbacks', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT f.*, u.user_name FROM feedbacks f
            JOIN users u ON f.user_id = u.user_id
            ORDER BY f.status ASC, f.created_at DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取反馈列表失败！' });
    }
});

app.post('/api/admin/handle_feedback', async (req, res) => {
    const { feedback_id, target_user_id, admin_reply, credit_change } = req.body;
    try {
        await pool.query('UPDATE feedbacks SET status = 1, admin_reply = ? WHERE feedback_id = ?', [admin_reply, feedback_id]);
        if (credit_change && credit_change !== 0) {
            await pool.query('UPDATE users SET credit = credit + ? WHERE user_id = ?', [credit_change, target_user_id]);
        }
        res.json({ success: true, message: '处理完毕！' });
    } catch (error) {
        res.json({ success: false, message: '处理失败！' });
    }
});

app.post('/api/admin/send_message', async (req, res) => {
    const { user_id, content } = req.body;
    try {
        await pool.query('INSERT INTO messages (user_id, content) VALUES (?, ?)', [user_id, content]);
        res.json({ success: true, message: '✉️ 留言发送成功！' });
    } catch (error) {
        res.json({ success: false, message: '发送留言失败！' });
    }
});

app.get('/api/user/messages', async (req, res) => {
    const { user_id } = req.query;
    try {
        const [rows] = await pool.query('SELECT * FROM messages WHERE user_id = ? ORDER BY created_at DESC', [user_id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取留言失败！' });
    }
});

app.post('/api/user/read_message', async (req, res) => {
    const { message_id } = req.body;
    try {
        await pool.query('UPDATE messages SET is_read = 1 WHERE message_id = ?', [message_id]);
        res.json({ success: true });
    } catch (error) {
        res.json({ success: false });
    }
});

// ==========================================
// 🌟 9. 审批、找档期、看板与精简版定时任务
// ==========================================
app.post('/api/admin/audit', async (req, res) => {
    const { reservation_id, status } = req.body;
    try {
        // 🚨 剔除了核销码逻辑，直接改状态
        await pool.query('UPDATE reservations SET status = ? WHERE reservation_id = ?', [status, reservation_id]);
        res.json({ success: true, message: status === 1 ? '审批通过！' : '已驳回！' });
    } catch (error) {
        res.json({ success: false, message: '审批操作失败！' });
    }
});

app.get('/api/venues/all_future_reservations', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT venue_id, start_time, end_time FROM reservations
            WHERE status IN (0, 1) AND is_deleted = 0 AND end_time > NOW() ORDER BY start_time ASC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取全局档期失败！' });
    }
});

app.post('/api/venues/available', async (req, res) => {
    const { search_start, search_end } = req.body;
    const clean_start = search_start.replace('T', ' '); 
    const clean_end = search_end.replace('T', ' ');
    try {
        const [rows] = await pool.query(`
            SELECT * FROM venues WHERE status = 0 AND is_deleted = 0 AND TIME(?) >= open_time AND TIME(?) <= close_time
            AND venue_id NOT IN (
                SELECT venue_id FROM reservations WHERE status IN (0, 1) AND is_deleted = 0 AND start_time < ? AND end_time > ?
            )
        `, [clean_start, clean_end, clean_end, clean_start]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '筛选失败！' });
    }
});

app.get('/api/admin/dashboard_data', async (req, res) => {
    try {
        const [pieData] = await pool.query(`
            SELECT v.venue_name AS name, COUNT(r.reservation_id) AS value FROM reservations r
            JOIN venues v ON r.venue_id = v.venue_id WHERE r.is_deleted = 0 GROUP BY r.venue_id
        `);
        const [lineData] = await pool.query(`
            SELECT DATE_FORMAT(start_time, '%m-%d') as date, COUNT(*) as count FROM reservations
            WHERE is_deleted = 0 GROUP BY DATE_FORMAT(start_time, '%m-%d') ORDER BY date ASC LIMIT 7
        `);
        res.json({ success: true, pieData, lineData });
    } catch (error) {
        res.json({ success: false, message: '获取看板数据失败！' });
    }
});

// 守护进程：移除核销后，只检测审批通过的订单，时间一旦结束，自动标为“已完成” (status = 4)
cron.schedule('* * * * *', async () => {
    try {
        await pool.query(`UPDATE reservations SET status = 4 WHERE status = 1 AND is_deleted = 0 AND end_time <= NOW()`);
    } catch (error) {
        console.error("[定时任务报错]:", error);
    }
});

app.listen(3000, () => {
    console.log('后端服务器运行在 http://localhost:3000');
});
```

--- 
mysql：
CREATE DATABASE  IF NOT EXISTS `reservation_system1` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `reservation_system1`;
-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: reservation_system
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `feedbacks`
--

DROP TABLE IF EXISTS `feedbacks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feedbacks` (
  `feedback_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `type` int NOT NULL COMMENT '1:报修, 2:建议, 3:举报',
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` int DEFAULT '0' COMMENT '0:待处理, 1:已回复',
  `admin_reply` text COLLATE utf8mb4_unicode_ci COMMENT '管理员批复内容',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`feedback_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `feedbacks_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feedbacks`
--

LOCK TABLES `feedbacks` WRITE;
/*!40000 ALTER TABLE `feedbacks` DISABLE KEYS */;
INSERT INTO `feedbacks` VALUES (1,2,1,'多媒体室1的多媒体故障',0,NULL,'2026-05-05 01:53:20');
/*!40000 ALTER TABLE `feedbacks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `messages`
--

DROP TABLE IF EXISTS `messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `messages` (
  `message_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_read` int DEFAULT '0' COMMENT '0:未读, 1:已读',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`message_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `messages`
--

LOCK TABLES `messages` WRITE;
/*!40000 ALTER TABLE `messages` DISABLE KEYS */;
/*!40000 ALTER TABLE `messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reservations`
--

DROP TABLE IF EXISTS `reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reservations` (
  `reservation_id` int NOT NULL AUTO_INCREMENT,
  `venue_id` int NOT NULL,
  `user_id` int NOT NULL,
  `start_time` datetime NOT NULL,
  `end_time` datetime NOT NULL,
  `status` int DEFAULT '0' COMMENT '0:待审核, 1:已通过, 2:已驳回, 3:已取消, 4:已完成, 5:已违约',
  `check_code` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '6位专属入场核销码',
  `is_used` int DEFAULT '0' COMMENT '0:未使用, 1:已核销入场',
  `is_deleted` int DEFAULT '0' COMMENT '0:正常, 1:已删除(回收站)',
  PRIMARY KEY (`reservation_id`),
  KEY `venue_id` (`venue_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `reservations_ibfk_1` FOREIGN KEY (`venue_id`) REFERENCES `venues` (`venue_id`) ON DELETE CASCADE,
  CONSTRAINT `reservations_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reservations`
--

LOCK TABLES `reservations` WRITE;
/*!40000 ALTER TABLE `reservations` DISABLE KEYS */;
INSERT INTO `reservations` VALUES (1,1,2,'2026-05-06 10:00:00','2026-05-06 12:00:00',3,NULL,0,1),(2,1,2,'2026-05-06 10:02:00','2026-05-06 11:02:00',1,'LDBBAA',0,0),(3,2,1,'2026-05-06 10:04:00','2026-05-06 11:04:00',1,'EMFZN2',0,0);
/*!40000 ALTER TABLE `reservations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `user_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_type` int DEFAULT '0' COMMENT '0:校内人员, 1:校外人员, 2:系统管理员',
  `credit` int DEFAULT '100' COMMENT '信誉分，低于60封禁',
  `certificate` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '校外人员上传的凭证图路径',
  `audit_status` int DEFAULT '1' COMMENT '0:待审核, 1:正常有效, 2:被驳回/封禁',
  `is_deleted` int DEFAULT '0' COMMENT '0:正常, 1:已删除(回收站)',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `user_name` (`user_name`)
) ENGINE=InnoDB AUTO_INCREMENT=73 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','123456',2,100,NULL,1,0),(2,'王伟','123456',0,100,NULL,1,0),(3,'李雷','LL1234',0,100,NULL,1,0),(4,'韩梅梅','HMM123',0,100,NULL,1,0),(5,'张三','ZS1234',0,100,NULL,1,0),(6,'李四','LS1234',0,100,NULL,1,0),(7,'王五','WW1234',0,100,NULL,1,0),(8,'赵六','ZL1234',0,100,NULL,1,0),(9,'钱七','QQ1234',0,100,NULL,1,0),(10,'孙强','SQ1234',0,100,NULL,1,0),(11,'周九','ZJ1234',0,100,NULL,1,0),(12,'吴十','WS1234',0,100,NULL,1,0),(13,'郑浩','ZH1234',0,100,NULL,1,0),(14,'王建国','WJG123',0,100,NULL,1,0),(15,'刘星','LX1234',0,100,NULL,1,0),(16,'夏雪','XX1234',0,100,NULL,1,0),(17,'夏雨','XY1234',0,100,NULL,1,0),(18,'关谷','GG1234',0,100,NULL,1,0),(19,'吕子乔','LZQ123',0,100,NULL,1,0),(20,'陈美嘉','CMJ123',0,100,NULL,1,0),(21,'曾小贤','ZXX123',0,100,NULL,1,0),(22,'胡一菲','HYF123',0,100,NULL,1,0),(23,'林宛瑜','LWY123',0,100,NULL,1,0),(24,'陆展博','LZB123',0,100,NULL,1,0),(25,'唐悠悠','TYY123',0,100,NULL,1,0),(26,'张大伟','ZDW123',0,100,NULL,1,0),(27,'诸葛亮','ZGL123',0,100,NULL,1,0),(28,'曹操','CC1234',0,100,NULL,1,0),(29,'刘备','LB1234',0,100,NULL,1,0),(30,'孙权','SQ1234',0,100,NULL,1,0),(31,'关羽','GY1234',0,100,NULL,1,0),(32,'张飞','ZF1234',0,100,NULL,1,0),(33,'赵云','ZY1234',0,100,NULL,1,0),(34,'马超','MC1234',0,100,NULL,1,0),(35,'黄忠','HZ1234',0,100,NULL,1,0),(36,'魏延','WY1234',0,100,NULL,1,0),(37,'周瑜','ZY1234',0,100,NULL,1,0),(38,'鲁肃','LS1234',0,100,NULL,1,0),(39,'吕蒙','LM1234',0,100,NULL,1,0),(40,'陆逊','LX1234',0,100,NULL,1,0),(41,'董卓','DZ1234',0,100,NULL,1,0),(42,'吕布','LB1234',0,100,NULL,1,0),(43,'貂蝉','DC1234',0,100,NULL,1,0),(44,'司马懿','SMY123',0,100,NULL,1,0),(45,'郭嘉','GJ1234',0,100,NULL,1,0),(46,'荀彧','XY1234',0,100,NULL,1,0),(47,'贾诩','JX1234',0,100,NULL,1,0),(48,'许褚','XC1234',0,100,NULL,1,0),(49,'典韦','DW1234',0,100,NULL,1,0),(50,'张辽','ZL1234',0,100,NULL,1,0),(51,'徐晃','XH1234',0,100,NULL,1,0),(52,'庞德','PD1234',0,100,NULL,1,0),(53,'夏侯惇','XHD123',0,100,NULL,1,0),(54,'夏侯渊','XHY123',0,100,NULL,1,0),(55,'曹仁','CR1234',0,100,NULL,1,0),(56,'曹洪','CH1234',0,100,NULL,1,0),(57,'孙坚','SJ1234',0,100,NULL,1,0),(58,'孙策','SC1234',0,100,NULL,1,0),(59,'太史慈','TSC123',0,100,NULL,1,0),(60,'甘宁','GN1234',0,100,NULL,1,0),(61,'周泰','ZT1234',0,100,NULL,1,0),(62,'黄盖','HG1234',0,100,NULL,1,0),(63,'用户001','001001',1,100,NULL,1,0),(64,'用户002','002002',1,100,NULL,1,0),(65,'用户003','003003',1,100,NULL,1,0),(66,'用户004','004004',1,100,NULL,1,0),(67,'用户005','005005',1,100,NULL,1,0),(68,'用户006','006006',1,100,NULL,1,0),(69,'用户007','007007',1,100,NULL,1,0),(70,'用户008','008008',1,100,NULL,1,0),(71,'用户009','009009',1,100,NULL,1,0),(72,'用户010','010010',1,100,NULL,1,0);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `venues`
--

DROP TABLE IF EXISTS `venues`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `venues` (
  `venue_id` int NOT NULL AUTO_INCREMENT,
  `venue_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `capacity` int NOT NULL COMMENT '容纳人数',
  `location` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '物理位置',
  `open_time` time NOT NULL COMMENT '开门时间',
  `close_time` time NOT NULL COMMENT '关门时间',
  `description` text COLLATE utf8mb4_unicode_ci COMMENT '场馆简介与设备说明',
  `image_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '封面图路径',
  `status` int DEFAULT '0' COMMENT '0:正常营业, 1:停用/维护',
  `is_deleted` int DEFAULT '0' COMMENT '0:正常, 1:已删除(回收站)',
  PRIMARY KEY (`venue_id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `venues`
--

LOCK TABLES `venues` WRITE;
/*!40000 ALTER TABLE `venues` DISABLE KEYS */;
INSERT INTO `venues` VALUES (1,'多功能大厅 1',200,'学生活动中心 1楼','08:00:00','22:00:00','适合举办大型晚会、讲座等综合性活动','uploads/大且少.png',0,0),(2,'多功能大厅 2',200,'学生活动中心 1楼','08:00:00','22:00:00','适合举办大型晚会、讲座等综合性活动','uploads/大且少.png',0,0),(3,'多功能大厅 3',200,'学生活动中心 2楼','08:00:00','22:00:00','适合举办大型晚会、讲座等综合性活动','uploads/大且少.png',0,0),(4,'多功能大厅 4',200,'学生活动中心 2楼','08:00:00','22:00:00','适合举办大型晚会、讲座等综合性活动','uploads/大且少.png',0,0),(5,'多功能大厅 5',200,'学生活动中心 3楼','08:00:00','22:00:00','适合举办大型晚会、讲座等综合性活动','uploads/大且少.png',0,0),(6,'媒体室 1',50,'图书馆 3楼','08:30:00','21:30:00','配备专业音视频录播设备与隔音墙','uploads/中等.png',0,0),(7,'媒体室 2',50,'图书馆 3楼','08:30:00','21:30:00','配备专业音视频录播设备与隔音墙','uploads/中等.png',0,0),(8,'媒体室 3',50,'图书馆 4楼','08:30:00','21:30:00','配备专业音视频录播设备与隔音墙','uploads/中等.png',0,0),(9,'媒体室 4',50,'图书馆 4楼','08:30:00','21:30:00','配备专业音视频录播设备与隔音墙','uploads/中等.png',0,0),(10,'媒体室 5',50,'图书馆 5楼','08:30:00','21:30:00','配备专业音视频录播设备与隔音墙','uploads/中等.png',0,0),(11,'会议厅 1',30,'行政楼 2楼','08:00:00','20:00:00','适合小型学术研讨、部门会议，提供投影仪','uploads/小且多.png',0,0),(12,'会议厅 2',30,'行政楼 2楼','08:00:00','20:00:00','适合小型学术研讨、部门会议，提供投影仪','uploads/小且多.png',0,0),(13,'会议厅 3',30,'行政楼 3楼','08:00:00','20:00:00','适合小型学术研讨、部门会议，提供投影仪','uploads/小且多.png',0,0),(14,'会议厅 4',30,'行政楼 3楼','08:00:00','20:00:00','适合小型学术研讨、部门会议，提供投影仪','uploads/小且多.png',0,0),(15,'会议厅 5',30,'行政楼 4楼','08:00:00','20:00:00','适合小型学术研讨、部门会议，提供投影仪','uploads/小且多.png',0,0);
/*!40000 ALTER TABLE `venues` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-05 15:59:13
