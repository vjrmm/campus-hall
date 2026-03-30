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
