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
