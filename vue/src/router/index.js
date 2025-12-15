import { createRouter, createWebHistory } from 'vue-router';

// 导入路由组件
import Home from '../views/Home.vue';
import About from '../views/About.vue';
import NotFound from '../views/NotFound.vue';
import Login from '../views/Login.vue';

// 定义路由记录数组
const routes = [
  { 
    path: '/', 
    name: 'Login', 
    component: Login 
  },
  {
    path: '/home',
    name: 'Home',
    component: Home
  },
  { 
    path: '/about', 
    name: 'About', 
    component: About 
  },
  // 404 匹配 (放在最后)
  { 
    path: '/:pathMatch(.*)*', 
    name: 'NotFound', 
    component: NotFound
  }
];

// 创建 Router 实例
const router = createRouter({
  // 使用 HTML5 History 模式 (推荐)
  history: createWebHistory(),
  routes, // 路由配置
});

export default router;

