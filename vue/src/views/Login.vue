<script setup>
import router from '@/router';
import { ref } from 'vue'

import { getAccessToken, isLogin, setAccessToken } from '@/utils/auth';
import { request } from '@/utils/request';

const username = ref('')
const password = ref('')


if (isLogin()) {
    router.push('/home')
}

async function login() {
    const { data } = await request.post(import.meta.env.VITE_API_BASE_URL + '/api/login', 'username=' + username.value + '&password=' + password.value, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    
    console.log(data);
    
    alert(data.msg);
    
    if (data.code == 0) {
        setAccessToken(data.data.token);
        
        router.push('/home')
    }
}

async function register() {
    const { data } = await request.post(import.meta.env.VITE_API_BASE_URL + '/api/register', 'username=' + username.value + '&password=' + password.value, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })

    alert(data.msg);
}
</script>

<template>
    <img alt="Vue logo" src="../assets/logo.svg" />
    <!--
    <HelloWorld msg="我是 WmFreeSmile 的第一个 Vue 程序" />
    -->
    <div class="form-container">
        <div class="form-item">
            <span>用户名：</span>
            <input v-model="username" placeholder="输入您的用户名" />
        </div>
        <div class="form-item">
            <span>密码：</span>
            <input v-model="password" type="password" placeholder="输入您的密码" />
        </div>
    </div>
    <br>
    <div class="command-group">
        <div class="command-item">
            <button @click="login">登录</button>
        </div>
        <div class="command-item">
            <button @click="register">注册</button>
        </div>
    </div>
</template>

<style scoped>
/* 每组元素的容器：Flex 让文字和输入框横向排列+垂直居中 */
.form-item {
  display: flex;
  align-items: center; /* 文字和输入框垂直居中 */
  gap: 8px; /* 文字和输入框之间的间距 */
  margin-bottom: 12px; /* 两行之间的间距（可选，优化视觉） */
}

/* 可选：统一输入框样式 */
.form-item input {
  padding: 4px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  flex: 1; /* 输入框自适应剩余宽度（可选） */
}

/* 可选：外层容器宽度限制（避免输入框太宽） */
.form-container {
  width: 300px; /* 按需调整 */
  padding: 20px;
}

.command-group{
    display: flex;
    justify-content: flex-end; /* 容器内元素靠右对齐 */
    gap: 8px; /* 按钮之间的间距 */
}

</style>
