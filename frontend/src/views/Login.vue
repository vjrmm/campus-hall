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