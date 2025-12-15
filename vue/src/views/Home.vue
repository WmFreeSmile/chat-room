<script setup>
import router from '@/router';
import { clearAuth, getAccessToken } from '@/utils/auth';
import { request } from '@/utils/request';
import { ref, onMounted, onUnmounted } from 'vue';
import { EventSourcePolyfill } from "event-source-polyfill"

import Example from '@/components/Example2.vue';
import Tabs from '@/components/Tabs.vue'

const username = ref('');

request.get(import.meta.env.VITE_API_BASE_URL + '/api/user/info').then((res) => {
    if (res.data.code === 0) {
      username.value = res.data.data.username;
    } else {
      alert(res.data.msg);
      clearAuth();
      router.push('/');
    }
})

function logout() {
    clearAuth();
    router.push('/');
}

const useExample = ref(false);


/*
const dataList = ref([]);
const isConnected = ref(false);
let eventSource = null;

// 初始化SSE连接（HTTPS）
const initSSE = () => {
  // 注意：地址是HTTPS的，端口与后端一致
    eventSource = new EventSourcePolyfill(import.meta.env.VITE_API_BASE_URL + '/sse', {
    heartbeatTimeout: 5 * 60 * 1000, // 配置请求超时时间
    headers: {
      'Authorization': `Bearer ${getAccessToken()}`
    }
  });

  // 连接成功回调
  eventSource.onopen = () => {
    console.log('SSE（HTTPS）连接成功');
    isConnected.value = true;
  };

  // 接收后端推送的数据
  eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);

      console.log('收到数据：', data);
      
    // 限制列表长度（避免内存溢出）
    if (dataList.value.length > 20) {
      dataList.value.pop();
    }
    dataList.value.unshift(data);
  };

  // 连接错误/断开回调
  eventSource.onerror = (err) => {
    console.error('SSE连接错误：', err);
    isConnected.value = false;
    eventSource.close(); // 关闭错误连接

    // 断线重连（核心：避免单次失败后永久断开）
    setTimeout(initSSE, 3000);
  };
};

onMounted(() => {
  initSSE();
});

// 组件卸载时关闭SSE连接
onUnmounted(() => {
  if (eventSource) {
    eventSource.close();
    isConnected.value = false;
  }
});
*/

</script>

<template>
    <div>
        <button class="right-top-btn" @click="logout">登出</button>
    </div>
    <span>Name:</span>
    <span>{{ username }}</span>
    
    <Example v-if="useExample" />
    <Tabs v-else />
    
    
    <!-- <div class="sse-container">
        <h3>HTTPS SSE 实时数据</h3>
        <div class="connect-status">
        连接状态：<span :class="{ success: isConnected, error: !isConnected }">
            {{ isConnected ? '已连接' : '已断开' }}
        </span>
        </div>
        <ul class="data-list">
        <li v-for="(item, index) in dataList" :key="index">
            {{ item.timestamp }} - 随机数：{{ item.random }} - 进度：{{ item.progress }}%
        </li>
        </ul>
    </div> -->
    
</template>

<style scoped>
.active-link {
  font-weight: bold;
  color: #42b983; /* Vue 绿色 */
}

/* 核心样式：固定定位 + 右上角偏移 */
.right-top-btn {
  /* 固定定位，相对于视口 */
  position: fixed;
  /* 距离顶部 20px，可自定义 */
  top: 20px;
  /* 距离右侧 20px，可自定义 */
  right: 20px;
  /* 可选：避免被其他元素遮挡 */
  z-index: 999;
  /* 可选：按钮样式美化 */
  padding: 8px 16px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.right-top-btn:hover {
  background: #66b1ff;
}

</style>