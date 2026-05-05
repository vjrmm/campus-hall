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