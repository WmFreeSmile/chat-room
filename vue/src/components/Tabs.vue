<template>
  <div class="vertical-tabs">
    <!-- 选项卡列表 -->
    <div class="tab-list">
      <!-- 固定的大厅选项卡 -->
      <div
        class="tab-item"
        :class="{ active: activeTab === 'hall' }"
        @click="selectTab('hall')"
      >
        <div class="tab-icon">
          <svg v-if="activeTab === 'hall'" class="active-icon" viewBox="0 0 24 24">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
          </svg>
          <svg v-else class="inactive-icon" viewBox="0 0 24 24">
            <path d="M12 3L2 12h3v8h5v-6h4v6h5v-8h3L12 3zm-1 15v-6h2v6h-2z"/>
          </svg>
        </div>
        <span class="tab-label">大厅</span>
      </div>

      <!-- 动态生成的会话选项卡 -->
      <div
        v-for="session in sessions"
        :key="session.id"
        class="tab-item session-tab"
        :class="{ 
          active: activeTab === session.id,
          'has-unread': session.unread > 0
        }"
        @click="selectTab(session.id)"
      >
        <div class="avatar-container">
          <div class="avatar" :style="{ backgroundColor: session.color }">
            {{ session.name.charAt(0) }}
          </div>
          <div v-if="session.online" class="online-indicator"></div>
        </div>
        <div class="session-info">
          <div class="session-name">{{ session.name }}</div>
          <div class="last-message">{{ session.lastMessage }}</div>
        </div>
        <div class="session-meta">
          <div class="message-time">{{ formatTime_(session.lastTime) }}</div>
          <div v-if="session.unread > 0" class="session-unread">
            {{ session.unread > 99 ? '99+' : session.unread }}
          </div>
        </div>
      </div>
      
      <!-- 添加新会话按钮 -->
      <div class="add-session" @click="addNewSession">
        <svg class="add-icon" viewBox="0 0 24 24">
          <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
        </svg>
        <span>新会话</span>
      </div>
    </div>

    <!-- 选项卡内容区域 -->
    <div class="tab-content">
      <!-- 大厅内容 -->
      <div v-if="activeTab === 'hall'" class="hall-content">
        <div class="hall-header">
          <h2>大厅</h2>
        </div>
        
        <div class="chat-area">
          <ul>
            <li v-for="item in items" :key="item.id">{{ item.name }}</li>
          </ul>
          
        </div>
      </div>

      <!-- 会话内容 -->

        <div v-for="session in sessions" :key="session.id">
          <div v-if="activeTab === session.id" class="session-detail">
            <div class="session-header">
                <ChatBox class="session-chat" 
                  :title="session.name" 
                  :messages="session.messages"
                  :users="session.users"
                  :currentUser="session.users.find(user => user.id === 'me')"
                  ></ChatBox>
            </div>
          </div>
        </div>
      </div>
  </div>
</template>

<script setup>
import ChatBox from '@/components/ChatBox.vue';
import { ref, computed, onMounted } from 'vue'


const avatar001 = '/avatar/001.webp'
const avatar002 = '/avatar/002.webp'
const avatar003 = '/avatar/003.webp'
const avatar004 = '/avatar/004.webp'
const avatar005 = '/avatar/005.webp'
const avatar006 = '/avatar/006.webp'

// 活动选项卡
const activeTab = ref('hall')

const items = ref([
  { id: 1, name: 'Vue 3' },
  { id: 2, name: 'JavaScript' },
  { id: 3, name: 'HTML' }
]);

// 会话数据
const sessions = ref([
  {
    id: 'session1',
    name: '技术讨论组',
    color: '#4ecdc4',
    online: true,
    lastMessage: '这个问题可以这样解决...',
    lastTime: createTimeDate(10, 30, 0),
    unread: 3,
    messages: [
      { id: 1, sender: 'user1', text: '大家好！', timestamp: createTimeDate(9, 0, 0), attachment: null },
      { id: 2, sender: 'user2', text: '早上好！', timestamp: createTimeDate(9, 5, 0), attachment: null },
      { id: 3, sender: 'user1', text: '这个问题可以这样解决...', timestamp: createTimeDate(10, 30, 0), attachment: null },
    ],
    users: [
      { id: 'me', nickname: '我', avatar: avatar001, isAdmin: false },
      { id: 'user1', nickname: '大神', avatar: avatar002, isAdmin: true },
      { id: 'user2', nickname: '小白', avatar: avatar003, isAdmin: false },
    ],
    newMessage: ''
  },
  {
    id: 'session2',
    name: '项目组',
    color: '#ff6b6b',
    online: false,
    lastMessage: '会议改到明天',
    lastTime: createTimeDate(16, 0, 0) - 86400000,
    unread: 2,
    messages: [
      { id: 1, sender: 'user1', text: '项目进度如何？', timestamp: createTimeDate(15, 30, 0) - 86400000, attachment: null },
      { id: 2, sender: 'user1', text: '会议改到明天', timestamp: createTimeDate(16, 0, 0) - 86400000, attachment: null },
    ],
    users: [
      { id: 'me', nickname: '我', avatar: avatar001, isAdmin: true },
      { id: 'user1', nickname: '项目经理', avatar: avatar002, isAdmin: false },
      { id: 'user2', nickname: '成员1', avatar: avatar003, isAdmin: false },
      { id: 'user3', nickname: '成员2', avatar: avatar003, isAdmin: false },
    ],
    newMessage: ''
  },
  {
    id: 'session3',
    name: '朋友群',
    color: '#45b7d1',
    online: true,
    lastMessage: '晚上一起吃饭吗？',
    lastTime: createTimeDate(10, 25, 0),
    unread: 2,
    messages: [
      { id: 1, sender: 'user1', text: '周末去哪里玩？', timestamp: createTimeDate(9, 45, 0), attachment: null },
      { id: 2, sender: 'user1', text: '晚上一起吃饭吗？', timestamp: createTimeDate(10, 25, 0), attachment: null },
    ],
    users: [
      { id: 'me', nickname: '我', avatar: avatar001, isAdmin: true },
      { id: 'user1', nickname: '同学1', avatar: avatar002, isAdmin: false },
      { id: 'user1', nickname: '同学2', avatar: avatar003, isAdmin: false },
      { id: 'user1', nickname: '同学3', avatar: avatar004, isAdmin: false },
    ],
    newMessage: ''
  }
])

// 选择选项卡
const selectTab = (tabId) => {
  activeTab.value = tabId
  if (tabId !== 'hall') {
    const session = sessions.value.find(s => s.id === tabId)
    if (session) {
      session.unread = 0
    }
  }
}

// 添加新会话
const addNewSession = () => {
  const newId = `session${sessions.value.length + 1}`
  const colors = ['#4ecdc4', '#ff6b6b', '#45b7d1', '#96ceb4', '#ffcc5c']
  const color = colors[Math.floor(Math.random() * colors.length)]
  
  sessions.value.push({
    id: newId,
    name: `会话 ${sessions.value.length + 1}`,
    color,
    online: Math.random() > 0.5,
    lastMessage: '开始聊天吧！',
    lastTime: new Date(),
    unread: 0,
    messages: [],
    newMessage: ''
  })
  
  selectTab(newId)
}

// 移除会话
const removeSession = (sessionId) => {
  const index = sessions.value.findIndex(s => s.id === sessionId)
  if (index !== -1) {
    sessions.value.splice(index, 1)
    // 如果删除的是当前选中的会话，切换到大厅
    if (activeTab.value === sessionId) {
      activeTab.value = 'hall'
    }
  }
}

const sendMessage = (text) => {
  
}

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

const formatTime_ = (time) => {
  // 1. 统一转换为Date对象，处理非法时间
  let targetDate;
  if (time instanceof Date) {
    targetDate = new Date(time);
  } else if (typeof time === 'number' || /^\d+$/.test(time)) {
    // 处理时间戳（兼容秒/毫秒级，毫秒级长度应为13位）
    const timestamp = Number(time);
    targetDate = new Date(timestamp.toString().length === 10 ? timestamp * 1000 : timestamp);
  } else {
    targetDate = new Date(time);
  }

  // 校验时间有效性
  if (isNaN(targetDate.getTime())) {
    console.error('无效的时间参数:', time);
    return '';
  }

  // 2. 获取目标时间和当前时间的「年月日」（基于本地时区）
  const targetYear = targetDate.getFullYear();
  const targetMonth = targetDate.getMonth() + 1; // 月份从0开始，需+1
  const targetDay = targetDate.getDate();
  
  const now = new Date();
  const nowYear = now.getFullYear();
  const nowMonth = now.getMonth() + 1;
  const nowDay = now.getDate();

  // 3. 计算目标时间的「凌晨0点」和当前时间的「凌晨0点」（用于判断今天/昨天）
  const targetStartOfDay = new Date(targetYear, targetMonth - 1, targetDay).getTime();
  const nowStartOfDay = new Date(nowYear, nowMonth - 1, nowDay).getTime();
  // 一天的毫秒数：24*60*60*1000 = 86400000
  const oneDay = 86400000;

  // 4. 核心判断逻辑
  if (targetStartOfDay === nowStartOfDay) {
    // 今天：显示 时:分（补零）
    const hours = String(targetDate.getHours()).padStart(2, '0');
    const minutes = String(targetDate.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  } else if (targetStartOfDay === nowStartOfDay - oneDay) {
    // 昨天：显示「昨天」
    return '昨天';
  } else {
    // 更早：显示 年/月/日（补零）
    const year = targetYear;
    const month = String(targetMonth).padStart(2, '0');
    const day = String(targetDay).padStart(2, '0');
    return `${year}/${month}/${day}`;
  }
}

function createTimeDate(h, m, s) {
  const targetDate = new Date();
  targetDate.setHours(h, m, s, 0);
  return targetDate;
}


</script>

<style scoped>
.vertical-tabs {
  display: flex;
  height: 700px;
  border: 1px solid #e1e8ed;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 选项卡列表样式 */
.tab-list {
  width: 280px;
  border-right: 1px solid #e1e8ed;
  background: #f8f9fa;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.tab-item {
  padding: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #e1e8ed;
  transition: all 0.2s ease;
  position: relative;
}

.tab-item:hover {
  background: #edf2f7;
}

.tab-item.active {
  background: #fff;
  border-right: 3px solid #4299e1;
  font-weight: 600;
}

/* 大厅选项卡样式 */
.tab-icon {
  width: 24px;
  height: 24px;
  margin-right: 12px;
}

.active-icon {
  fill: #4299e1;
}

.inactive-icon {
  fill: #718096;
}

.tab-label {
  font-size: 16px;
  color: #2d3748;
}

.unread-badge {
  position: absolute;
  right: 16px;
  background: #f56565;
  color: white;
  border-radius: 10px;
  padding: 2px 8px;
  font-size: 12px;
  font-weight: 600;
}

/* 会话选项卡样式 */
.session-tab {
  padding: 12px 16px;
}

.avatar-container {
  position: relative;
  margin-right: 12px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 18px;
}

.online-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 10px;
  height: 10px;
  background: #48bb78;
  border: 2px solid #fff;
  border-radius: 50%;
}

.session-info {
  flex: 1;
  min-width: 0;
}

.session-name {
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.last-message {
  font-size: 13px;
  color: #718096;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.session-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.message-time {
  font-size: 12px;
  color: #a0aec0;
}

.session-unread {
  background: #4299e1;
  color: white;
  border-radius: 10px;
  padding: 2px 6px;
  font-size: 11px;
  font-weight: 600;
  min-width: 18px;
  text-align: center;
}

.session-tab.has-unread .session-name {
  color: #2d3748;
  font-weight: 700;
}

/* 添加会话按钮 */
.add-session {
  padding: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  color: #4299e1;
  font-weight: 600;
  transition: background 0.2s ease;
  margin-top: auto;
  border-top: 1px solid #e1e8ed;
}

.add-session:hover {
  background: #ebf8ff;
}

.add-icon {
  width: 20px;
  height: 20px;
  margin-right: 8px;
  fill: #4299e1;
}

/* 内容区域样式 */
.tab-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 大厅内容样式 */
.hall-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.hall-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e1e8ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.hall-header h2 {
  margin: 0;
  color: #2d3748;
}

.chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 800px;
}

.messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.message {
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 12px;
  max-width: 70%;
}

.message.system {
  background: #f7fafc;
  border-left: 4px solid #4299e1;
  margin: 0 auto 16px;
  text-align: center;
  max-width: 90%;
}

.message.user {
  background: #e6fffa;
  margin-right: auto;
}

.message.self {
  background: #bee3f8;
  margin-left: auto;
}

.message-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.sender {
  font-weight: 600;
  font-size: 14px;
}

.time {
  font-size: 12px;
  color: #a0aec0;
}

.message-content {
  line-height: 1.5;
}

.input-area {
  padding: 20px;
  border-top: 1px solid #e1e8ed;
  display: flex;
  gap: 12px;
}

.message-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border 0.2s;
}

.message-input:focus {
  border-color: #4299e1;
}

.send-btn {
  padding: 12px 24px;
  background: #4299e1;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.send-btn:hover {
  background: #3182ce;
}

/* 会话内容样式 */
.session-content {
  height: 100%;
}

.session-detail {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.session-header {
  /*
  padding: 20px 24px;
  */
  min-width: 800px;
  border-bottom: 1px solid #e1e8ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 20px;
}

.status {
  margin: 0;
  color: #48bb78;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 8px 16px;
  background: #edf2f7;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}

.action-btn:hover {
  background: #e2e8f0;
}

.action-btn.remove {
  background: #fed7d7;
  color: #c53030;
}

.action-btn.remove:hover {
  background: #feb2b2;
}

.session-chat {
  flex: 1;
  display: flex;
  flex-direction: column;
  top: 0;
  left: 0;
}

.session-messages {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.session-message {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  position: relative;
}

.session-message.outgoing {
  align-self: flex-end;
  background: #4299e1;
  color: white;
  border-bottom-right-radius: 4px;
}

.session-message.incoming {
  align-self: flex-start;
  background: #f7fafc;
  border-bottom-left-radius: 4px;
}

.msg-content {
  margin-bottom: 4px;
}

.msg-time {
  font-size: 11px;
  opacity: 0.8;
  text-align: right;
}

.session-input {
  padding: 20px;
  border-top: 1px solid #e1e8ed;
  display: flex;
  gap: 12px;
}

.session-input-field {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #e1e8ed;
  border-radius: 24px;
  font-size: 14px;
  outline: none;
  transition: border 0.2s;
}

.session-input-field:focus {
  border-color: #4299e1;
}

.session-send-btn {
  padding: 12px 24px;
  background: #4299e1;
  color: white;
  border: none;
  border-radius: 24px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.session-send-btn:hover {
  background: #3182ce;
}

/* 滚动条样式 */
.tab-list::-webkit-scrollbar,
.messages::-webkit-scrollbar,
.session-messages::-webkit-scrollbar {
  width: 6px;
}

.tab-list::-webkit-scrollbar-track,
.messages::-webkit-scrollbar-track,
.session-messages::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.tab-list::-webkit-scrollbar-thumb,
.messages::-webkit-scrollbar-thumb,
.session-messages::-webkit-scrollbar-thumb {
  background: #cbd5e0;
  border-radius: 3px;
}

.tab-list::-webkit-scrollbar-thumb:hover,
.messages::-webkit-scrollbar-thumb:hover,
.session-messages::-webkit-scrollbar-thumb:hover {
  background: #a0aec0;
}
</style>