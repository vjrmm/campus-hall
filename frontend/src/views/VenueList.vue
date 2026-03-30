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