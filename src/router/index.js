import { createRouter, createWebHistory } from 'vue-router';
import Login from '../views/Login.vue';
import Home from '../views/Home.vue';

const routes = [
    { path: '/', redirect: '/login' },
    { path: '/login', component: Login },
    {
        path: '/home',
        component: Home,
        // 路由守卫：没登录不让进主页
        beforeEnter: (to, from, next) => {
            const token = localStorage.getItem('token');
            if (!token) next('/login');
            else next();
        }
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

export default router;