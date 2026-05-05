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