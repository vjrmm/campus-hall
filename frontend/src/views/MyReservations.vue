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