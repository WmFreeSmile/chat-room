/*
import axios from 'axios';
import { useUserStore } from '@/stores/user';
import router from '@/router';
import { ElMessage } from 'element-plus'; // 可选：UI 库提示（也可用原生 alert）

// 创建 Axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // 后端接口基础地址（从环境变量读取）
  timeout: 5000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器：添加 Token 到请求头
service.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    // 若存在 Token，添加到 Authorization 头（与后端鉴权中间件对应）
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`;
    }
    return config;
  },
  (error) => {
    console.error('请求错误：', error);
    return Promise.reject(error);
  }
);

// 响应拦截器：统一处理响应/错误
service.interceptors.response.use(
  (response) => {
    // 后端返回格式约定：{ code: 0, msg: '成功', data: {} }
    const res = response.data;
    // 业务错误（如参数错误、登录失效）
    if (res.code !== 0) {
      ElMessage.error(res.msg || '请求失败');
      // Token 失效（后端约定 code: 401 为未登录/Token 过期）
      if (res.code === 401) {
        const userStore = useUserStore();
        userStore.logout(); // 清空登录态
        router.push('/login'); // 跳转登录页
      }
      return Promise.reject(res);
    }
    return res; // 成功则返回数据
  },
  (error) => {
    // 网络错误/服务器错误
    ElMessage.error(error.message || '服务器内部错误');
    return Promise.reject(error);
  }
);

export default service;
*/

import axios from 'axios';
import { getAccessToken, isLogin, setAccessToken } from './auth';

export const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 5000
});

request.interceptors.request.use(
    (config) => {
        if (isLogin()) {
          // JWT 标准格式：Authorization: Bearer <token>
          config.headers.Authorization = `Bearer ${getAccessToken()}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);
