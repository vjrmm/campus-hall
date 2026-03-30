<script setup>
import { ref, onMounted, computed, watch, nextTick } from 'vue';
import axios from 'axios';
import * as echarts from 'echarts';

// ==========================================
// 🌟 1. 频道开关：默认显示数据看板
// ==========================================
// 增加了 'verify_center' (核销中心) 频道
const activeTab = ref('dashboard'); 

// 🌟 2. 数据源数组
const reservationList = ref([]);
const userList = ref([]);
const feedbackList = ref([]);
const venueList = ref([]); 
const allUserList = ref([]);

// ==========================================
// 🌟 核心重构：日常审批操作（乐观更新版）
// ==========================================
// ==========================================
// 🌟 业务逻辑 3：日常审批操作 (修复无反馈 & 增加乐观更新)
// ==========================================
const handleAudit = async (id, newStatus) => {
  try { 
    const res = await axios.post('http://localhost:3000/api/admin/audit', { 
      reservation_id: id, 
      status: newStatus 
    }); 
    
    // ✨ 修复1：加上明确的弹窗反馈，让管理员知道点成功了
    alert(res.data.message);

    if (res.data.success) { 
      // ✨ 修复2：乐观更新！直接在前端数组里揪出这个订单，瞬间改掉状态
      // 🎓 ES6: findIndex 查找符合条件的元素索引
      const index = reservationList.value.findIndex(item => item.reservation_id === id);
      if (index !== -1) {
        reservationList.value[index].status = newStatus;
      }
      
      // 兜底操作：后台再悄悄拉取一次最新数据，保证绝对同步
      fetchReservations(); 
    } 
  } catch (e) { 
    alert('操作失败，请检查网络！'); 
  } 
};

// ==========================================
// 🌟 职责分离：核销查验逻辑 (移至独立频道)
// ==========================================
const verifyCode = ref('');
const handleVerifyCode = async () => {
  if (!verifyCode.value.trim()) { 
    alert('请输入 6 位入场码！'); 
    return; 
  }
  try {
    const res = await axios.post('http://localhost:3000/api/admin/verify_code', { 
      check_code: verifyCode.value.trim().toUpperCase() 
    });
    alert(res.data.message);
    if (res.data.success) {
      verifyCode.value = '';
      // 核销成功后，刷新下预约列表，那个人的状态会变
      fetchReservations(); 
    }
  } catch (error) { 
    alert('核销请求失败！'); 
  }
};

// ==========================================
// 🌟 ECharts 数据大屏逻辑
// ==========================================
const pieChartRef = ref(null);
const lineChartRef = ref(null);

const initDashboard = async () => {
  try {
    const res = await axios.get('http://localhost:3000/api/admin/dashboard_data');
    if (res.data.success) {
      await nextTick();
      if (pieChartRef.value) {
        const pieChart = echarts.init(pieChartRef.value);
        pieChart.setOption({
          title: { text: '🎯 场馆预约占比', left: 'center' },
          tooltip: { trigger: 'item' },
          series: [{ type: 'pie', radius: '60%', data: res.data.pieData }]
        });
      }
      if (lineChartRef.value) {
        const lineChart = echarts.init(lineChartRef.value);
        lineChart.setOption({
          title: { text: '📈 七日预约走势', left: 'center' },
          xAxis: { type: 'category', data: res.data.lineData.map(i => i.date) },
          yAxis: { type: 'value' },
          series: [{ data: res.data.lineData.map(i => i.count), type: 'line', smooth: true }]
        });
      }
    }
  } catch (error) { console.error('看板加载失败'); }
};

watch(activeTab, (newVal) => {
  if (newVal === 'dashboard') initDashboard();
});

// ==========================================
// 🌟 其余搜索、拉取、弹窗逻辑 (保持最新功能)
// ==========================================
const searchAllUserQuery = ref('');
const filteredAllUsers = computed(() => {
  if (!searchAllUserQuery.value.trim()) return allUserList.value;
  const keyword = searchAllUserQuery.value.toLowerCase();
  return allUserList.value.filter(u => [u.user_name, String(u.user_id)].some(f => f && f.toLowerCase().includes(keyword)));
});

const reserveFilter = ref('all');
const filteredReservations = computed(() => {
  if (reserveFilter.value === 'all') return reservationList.value;
  return reservationList.value.filter(item => item.status === reserveFilter.value);
});

// 数据拉取核心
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
  if (res.data.success) venueList.value = res.data.data; 
};

onMounted(() => { 
  fetchReservations(); fetchAllUsers(); fetchAdminVenues();
  if (activeTab.value === 'dashboard') initDashboard();
});

// 辅助工具：智能图片路径解析
const getImageUrl = (path) => { 
  if (!path) return ''; 
  if (path.startsWith('http')) return path; // 兼容占位网图
  return `http://localhost:3000/${path.replace(/\\/g, '/')}`; // 兼容本地 uploads [cite: 76]
};
</script>

<template>
  <div class="admin-container">
    <h2>👑 管理员审批后台</h2>

    <div class="tabs">
      <button :class="['tab-btn', activeTab === 'dashboard' ? 'active' : '']" @click="activeTab = 'dashboard'">📊 数据看板</button>
      <button :class="['tab-btn', activeTab === 'verify_center' ? 'active' : '']" @click="activeTab = 'verify_center'">🎟️ 核销中心</button>
      <button :class="['tab-btn', activeTab === 'reservations' ? 'active' : '']" @click="activeTab = 'reservations'">📑 预约审批</button>
      <button :class="['tab-btn', activeTab === 'all_users' ? 'active' : '']" @click="activeTab = 'all_users'">👥 用户管理</button>
      <button :class="['tab-btn', activeTab === 'manage_venues' ? 'active' : '']" @click="activeTab = 'manage_venues'">🏢 场馆配置</button>
    </div>

    <div v-if="activeTab === 'dashboard'">
      
      <div class="charts-container" style="margin-top: 10px;">
        <div class="chart-box">
          <div ref="pieChartRef" style="width: 100%; height: 350px;"></div>
        </div>
        <div class="chart-box">
          <div ref="lineChartRef" style="width: 100%; height: 350px;"></div>
        </div>
      </div>

    </div>

    <div v-if="activeTab === 'verify_center'">
      <div class="verify-dashboard">
        <div class="verify-info">
          <h3>🎟️ 场馆准入核销</h3>
          <p>请核验用户出示的 6 位凭证码。核销后该预约将标记为“已入场”。</p>
        </div>
        <div class="verify-action">
          <input type="text" v-model="verifyCode" placeholder="输入凭证码" maxlength="6" class="verify-input" @keyup.enter="handleVerifyCode"/>
          <button class="confirm-btn verify-btn" @click="handleVerifyCode">确认放行</button>
        </div>
      </div>
      <p style="color: #909399; text-align: center; font-size: 14px;">提示：核销成功后，系统会自动更新该用户的履约状态。</p>
    </div>

    <div v-if="activeTab === 'reservations'">
      <div class="filter-group">
        <label>状态筛选：</label>
        <select v-model="reserveFilter" class="filter-select">
          <option value="all">全部</option>
          <option :value="0">待审核</option>
          <option :value="1">已通过</option>
          <option :value="4">已完成</option>
        </select>
      </div>
      <table class="data-table">
        <thead>
          <tr><th>订单号</th><th>申请人</th><th>场馆</th><th>时间</th><th>当前状态</th><th>操作</th></tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredReservations" :key="item.reservation_id">
            <td>{{ item.reservation_id }}</td>
            <td>{{ item.user_name }}</td>
            <td>{{ item.venue_name }}</td>
            <td style="font-size: 12px; color: #666;">
              {{ item.start_time.split(' ')[0] }}<br/>
              {{ item.start_time.split(' ')[1] }} ~ {{ item.end_time.split(' ')[1] }}
            </td>
            <td>
              <span v-if="item.status === 0" class="tag tag-warning">待审核</span>
              <span v-else-if="item.status === 1" class="tag tag-success">已通过</span>
              <span v-else-if="item.status === 2" class="tag tag-danger">已驳回</span>
              <span v-else-if="item.status === 4" class="tag tag-primary">已完成</span>
              <span v-else-if="item.status === 5" class="tag tag-dark">已违约</span>
            </td>
            <td>
              <div v-if="item.status === 0" class="action-btns">
                <button class="btn-pass" @click="handleAudit(item.reservation_id, 1)">通过</button>
                <button class="btn-reject" @click="handleAudit(item.reservation_id, 2)">驳回</button>
              </div>
              <span v-else class="text-muted">已处理</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="activeTab === 'all_users'">
      <div class="tool-bar">
        <input type="text" v-model="searchAllUserQuery" placeholder="🔍 检索账号..." class="search-input-small"/>
      </div>
      <table class="data-table">
        <thead>
          <tr><th>编号</th><th>账号</th><th>身份</th><th>信誉分</th><th>状态</th><th>操作</th></tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredAllUsers" :key="user.user_id">
            <td>{{ user.user_id }}</td>
            <td><strong>{{ user.user_name }}</strong></td>
            <td><span :class="['tag', user.user_type === 0 ? 'tag-info' : 'tag-warning']">{{ user.user_type === 0 ? '校内' : '校外' }}</span></td>
            <td><strong :class="user.credit < 60 ? 'text-danger' : 'text-success'">{{ user.credit }}</strong> 分</td>
            <td><span v-if="user.audit_status === 1" class="tag tag-success">正常</span><span v-else class="tag tag-danger">封禁</span></td>
            <td><button class="btn-edit" @click="openCreditModal(user)">改分</button></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="activeTab === 'manage_venues'">
      <div class="tool-bar">
        <button class="confirm-btn" @click="openAddVenue">➕ 新增多功能厅</button>
      </div>
      <table class="data-table">
        <thead>
          <tr><th>封面</th><th>名称</th><th>位置</th><th>营业时间</th><th>状态</th><th>操作</th></tr>
        </thead>
        <tbody>
          <tr v-for="venue in venueList" :key="venue.venue_id">
            <td><img :src="getImageUrl(venue.image_url)" style="width: 50px; height: 35px; object-fit: cover; border-radius: 4px;"/></td>
            <td><strong>{{ venue.venue_name }}</strong></td>
            <td>{{ venue.location }}</td>
            <td>{{ venue.open_time }} - {{ venue.close_time }}</td>
            <td><span :class="['tag', venue.status === 0 ? 'tag-success' : 'tag-danger']">{{ venue.status === 0 ? '开放' : '停用' }}</span></td>
            <td><button class="btn-edit" @click="openEditVenue(venue)">编辑</button></td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
</template>

<style scoped>
/* 🌟 整体容器排版优化：不压缩，自适应宽度 */
.admin-container { 
  max-width: 1200px; 
  width: 95%; 
  margin: 30px auto; 
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; 
}

/* 选项卡排版 */
.tabs { display: flex; gap: 8px; margin-bottom: 25px; border-bottom: 2px solid #f0f0f0; }
.tab-btn { 
  padding: 12px 24px; 
  border: none; 
  background: none; 
  cursor: pointer; 
  font-size: 15px; 
  color: #666; 
  transition: 0.3s;
  border-radius: 8px 8px 0 0;
}
.tab-btn:hover { background: #f9f9f9; color: #4CAF50; }
.tab-btn.active { color: #4CAF50; border-bottom: 3px solid #4CAF50; font-weight: bold; }

/* 表格与内容 */
.data-table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
.data-table th, .data-table td { padding: 15px; text-align: center; border-bottom: 1px solid #f0f0f0; }
.data-table th { background: #fafafa; color: #666; font-weight: 600; }

/* 核销中心专属美化 */
.verify-dashboard { 
  display: flex; 
  align-items: center; 
  justify-content: space-between; 
  background: linear-gradient(135deg, #f0f9eb, #e1f3d8); 
  padding: 30px 40px; 
  border-radius: 12px; 
  margin-bottom: 20px; 
}
.verify-input { 
  padding: 12px 20px; 
  border: 2px solid #67c23a; 
  border-radius: 8px; 
  font-size: 20px; 
  font-weight: bold; 
  width: 200px; 
  text-align: center; 
  letter-spacing: 4px;
}

/* 标签色系 */
.tag { padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: bold; color: white; }
.tag-success { background: #67c23a; }
.tag-warning { background: #e6a23c; }
.tag-danger { background: #f56c6c; }
.tag-info { background: #909399; }
.tag-primary { background: #409EFF; }
.tag-dark { background: #303133; }

/* 按钮样式 */
.btn-pass { background: #67c23a; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; margin-right: 5px; }
.btn-reject { background: #f56c6c; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; }
.btn-edit { background: #409EFF; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; }
.confirm-btn { background: #4CAF50; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold; }

.charts-container { display: flex; gap: 20px; }
.chart-box { flex: 1; background: white; padding: 20px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }

.tool-bar { margin-bottom: 20px; }
.search-input-small { padding: 10px 15px; border: 1px solid #ddd; border-radius: 6px; width: 300px; outline: none; }
</style>