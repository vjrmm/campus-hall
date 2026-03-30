import { createRouter, createWebHistory } from 'vue-router';
import Login from './views/Login.vue';
import VenueList from './views/VenueList.vue';
import AdminDashboard from './views/AdminDashboard.vue';
import MyReservations from './views/MyReservations.vue';
import Register from './views/Register.vue';
import SubmitFeedback from './views/SubmitFeedback.vue';

const routes = [
  { path: '/', component: Login },
  { path: '/register', component: Register },
  { path: '/venues', component: VenueList },
  { path: '/admin', component: AdminDashboard },
  { path: '/my-reservations', component: MyReservations },
  { path: '/feedback', component: SubmitFeedback }
];

const router = createRouter({
  history: createWebHistory(),
  routes: routes
});

export default router;