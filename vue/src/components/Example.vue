<template>
  <div class="chat-app">
    <header class="app-header">
      <h1>聊天室</h1>
      <div class="current-user">
        <span :class="['user-status', currentUser.status]"></span>
        {{ currentUser.name }}
        <span v-if="currentUser.isAdmin" class="admin-badge">管理员</span>
      </div>
    </header>

    <div class="chat-container">
      <!-- 用户列表侧边栏 -->
      <div class="user-sidebar">
        <div class="user-list-header">
          <h2>在线用户 ({{ activeUsers.length }})</h2>
          <div class="admin-controls" v-if="currentUser.isAdmin">
            <button @click="toggleAdminPanel" class="admin-toggle-btn">
              {{ showAdminPanel ? '隐藏管理' : '显示管理' }}
            </button>
          </div>
        </div>

        <!-- 管理员面板 -->
        <div v-if="showAdminPanel && currentUser.isAdmin" class="admin-panel">
          <h3>管理员控制台</h3>
          <div class="admin-actions">
            <button @click="broadcastMessage" class="action-btn broadcast-btn">
              发布公告
            </button>
            <button @click="clearAllMessages" class="action-btn clear-btn">
              清空聊天
            </button>
          </div>
        </div>

        <!-- 用户列表 -->
        <div class="user-list">
          <div 
            v-for="user in activeUsers" 
            :key="user.id"
            :class="['user-item', { 'is-admin': user.isAdmin, 'selected': selectedUser === user.id }]"
            @click="selectUser(user)"
          >
            <div class="user-avatar">
              <span class="avatar-circle" :style="{ backgroundColor: user.avatarColor }">
                {{ user.name.charAt(0).toUpperCase() }}
              </span>
              <span :class="['status-indicator', user.status]"></span>
            </div>
            <div class="user-info">
              <div class="user-name">
                {{ user.name }}
                <span v-if="user.isAdmin" class="admin-indicator">👑</span>
              </div>
              <div class="user-status-text">{{ getUserStatusText(user.status) }}</div>
            </div>
            <div class="user-actions" v-if="currentUser.isAdmin && !user.isAdmin">
              <button @click.stop="kickUser(user)" class="kick-btn" title="踢出用户">×</button>
            </div>
          </div>
        </div>

        <!-- 当前用户信息 -->
        <div class="current-user-info">
          <div class="status-selector">
            <label>状态: </label>
            <select v-model="currentUser.status" @change="updateUserStatus">
              <option value="online">在线</option>
              <option value="idle">离开</option>
              <option value="dnd">勿扰</option>
              <option value="offline">离线</option>
            </select>
          </div>
        </div>
      </div>

      <!-- 主聊天区域 -->
      <div class="main-chat">
        <!-- 聊天消息区域 -->
        <div class="messages-container" ref="messagesContainer">
          <div 
            v-for="message in filteredMessages" 
            :key="message.id"
            :class="['message', { 
              'own-message': message.senderId === currentUser.id,
              'admin-message': message.senderIsAdmin,
              'system-message': message.type === 'system'
            }]"
          >
            <div class="message-header">
              <div class="message-sender" v-if="message.senderId !== currentUser.id">
                <span class="sender-avatar" :style="{ backgroundColor: getSenderAvatarColor(message.senderId) }">
                  {{ getSenderInitial(message.senderId) }}
                </span>
                <span class="sender-name">
                  {{ getSenderName(message.senderId) }}
                  <span v-if="message.senderIsAdmin" class="admin-badge-small">管理员</span>
                </span>
              </div>
              <div class="message-time">{{ formatTime(message.timestamp) }}</div>
              <div class="message-actions" v-if="currentUser.isAdmin && message.type !== 'system'">
                <button @click="deleteMessage(message.id)" class="delete-message-btn" title="删除消息">×</button>
              </div>
            </div>
            <div class="message-content">{{ message.content }}</div>
          </div>
        </div>

        <!-- 消息输入区域 -->
        <div class="message-input-container">
          <div class="input-tools">
            <button @click="toggleEmojiPicker" class="tool-btn" title="表情">😀</button>
            <button v-if="currentUser.isAdmin" @click="sendAsAdmin = !sendAsAdmin" 
                    :class="['tool-btn', { 'active': sendAsAdmin }]" title="以管理员身份发送">
              👑
            </button>
          </div>
          
          <div v-if="showEmojiPicker" class="emoji-picker">
            <div class="emoji-category">
              <span v-for="emoji in emojis" :key="emoji" @click="addEmoji(emoji)" class="emoji-item">{{ emoji }}</span>
            </div>
          </div>
          
          <div class="input-area">
            <textarea 
              v-model="newMessage" 
              @keydown.enter.exact.prevent="sendMessage"
              @keydown.enter.shift.exact="newMessage += '\n'"
              placeholder="输入消息... 按Enter发送，Shift+Enter换行"
              rows="2"
              ref="messageInput"
            ></textarea>
            <button @click="sendMessage" class="send-btn">发送</button>
          </div>
          
          <div class="input-hint" v-if="selectedUser">
            正在私聊: {{ getSelectedUserName() }} 
            <button @click="selectedUser = null" class="cancel-private">取消</button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 系统通知 -->
    <transition name="fade">
      <div v-if="systemNotification" class="system-notification">
        {{ systemNotification }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'

// 当前用户信息
const currentUser = ref({
  id: 1,
  name: '张三',
  isAdmin: true,
  status: 'online',
  avatarColor: '#3498db'
})

// 用户列表
const users = ref([
  { id: 1, name: '张三', isAdmin: true, status: 'online', avatarColor: '#3498db' },
  { id: 2, name: '李四', isAdmin: false, status: 'online', avatarColor: '#2ecc71' },
  { id: 3, name: '王五', isAdmin: false, status: 'idle', avatarColor: '#e74c3c' },
  { id: 4, name: '赵六', isAdmin: false, status: 'online', avatarColor: '#9b59b6' },
  { id: 5, name: '管理员', isAdmin: true, status: 'online', avatarColor: '#f39c12' },
  { id: 6, name: '钱七', isAdmin: false, status: 'dnd', avatarColor: '#1abc9c' },
  { id: 7, name: '孙八', isAdmin: false, status: 'offline', avatarColor: '#34495e' },
  { id: 8, name: '周九', isAdmin: false, status: 'online', avatarColor: '#d35400' }
])

// 消息列表
const messages = ref([
  { id: 1, senderId: 5, content: '欢迎来到聊天室！请遵守聊天规则。', timestamp: new Date(Date.now() - 3600000), type: 'system' },
  { id: 2, senderId: 1, content: '大家好，我是管理员张三！', timestamp: new Date(Date.now() - 3000000), senderIsAdmin: true },
  { id: 3, senderId: 2, content: '管理员好！很高兴加入这个聊天室。', timestamp: new Date(Date.now() - 2800000) },
  { id: 4, senderId: 3, content: '今天天气真不错，有人想出去走走吗？', timestamp: new Date(Date.now() - 2600000) },
  { id: 5, senderId: 4, content: '我下午有空，可以一起去公园。', timestamp: new Date(Date.now() - 2400000) },
  { id: 6, senderId: 5, content: '提醒：本周五晚上8点有线上活动，欢迎大家参加！', timestamp: new Date(Date.now() - 2200000), senderIsAdmin: true, type: 'announcement' },
  { id: 7, senderId: 6, content: '收到，一定参加！😊', timestamp: new Date(Date.now() - 2000000) },
  { id: 8, senderId: 2, content: '有什么需要准备的吗？', timestamp: new Date(Date.now() - 1800000) },
  { id: 9, senderId: 1, content: '不需要特别准备，带上好心情就行！', timestamp: new Date(Date.now() - 1600000), senderIsAdmin: true },
  { id: 10, senderId: 7, content: '可惜我周五晚上有安排了，下次一定参加。', timestamp: new Date(Date.now() - 1400000) },
  { id: 11, senderId: 8, content: '我刚加入，请大家多多关照！', timestamp: new Date(Date.now() - 1200000) },
  { id: 12, senderId: 4, content: '欢迎新朋友！👏', timestamp: new Date(Date.now() - 1000000) },
  { id: 13, senderId: 5, content: '新人请查看公告区的聊天规则。', timestamp: new Date(Date.now() - 800000), senderIsAdmin: true }
])

// 新消息
const newMessage = ref('')
// 选中的用户（用于私聊）
const selectedUser = ref(null)
// 是否显示表情选择器
const showEmojiPicker = ref(false)
// 是否显示管理员面板
const showAdminPanel = ref(true)
// 是否以管理员身份发送消息
const sendAsAdmin = ref(false)
// 系统通知
const systemNotification = ref('')
// 消息容器引用
const messagesContainer = ref(null)
// 消息输入框引用
const messageInput = ref(null)

// 表情列表
const emojis = ref(['😀', '😁', '😂', '🤣', '😊', '😍', '🥰', '😎', '🤔', '😴', '👍', '👋', '❤️', '🔥', '🎉', '🤝'])

// 计算属性：活跃用户（非离线状态）
const activeUsers = computed(() => {
  return users.value.filter(user => user.status !== 'offline')
})

// 计算属性：过滤后的消息（如果选择了私聊用户，则只显示与该用户的私聊消息）
const filteredMessages = computed(() => {
  if (selectedUser.value) {
    // 显示私聊消息逻辑（简化版，实际应用中需要更复杂的逻辑）
    return messages.value.filter(msg => 
      msg.type === 'system' || 
      msg.senderId === selectedUser.value || 
      msg.senderId === currentUser.value.id
    )
  }
  return messages.value
})

// 获取发送者姓名
const getSenderName = (senderId) => {
  const user = users.value.find(u => u.id === senderId)
  return user ? user.name : '未知用户'
}

// 获取发送者头像颜色
const getSenderAvatarColor = (senderId) => {
  const user = users.value.find(u => u.id === senderId)
  return user ? user.avatarColor : '#cccccc'
}

// 获取发送者首字母
const getSenderInitial = (senderId) => {
  const user = users.value.find(u => u.id === senderId)
  return user ? user.name.charAt(0).toUpperCase() : '?'
}

// 获取选中用户的名称
const getSelectedUserName = () => {
  const user = users.value.find(u => u.id === selectedUser.value)
  return user ? user.name : ''
}

// 获取用户状态文本
const getUserStatusText = (status) => {
  const statusMap = {
    online: '在线',
    idle: '离开',
    dnd: '勿扰',
    offline: '离线'
  }
  return statusMap[status] || status
}

// 格式化时间
const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now - date
  
  // 如果是今天，显示时间
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  
  // 如果是昨天
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return '昨天 ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  
  // 否则显示日期和时间
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

// 发送消息
const sendMessage = () => {
  if (!newMessage.value.trim()) return
  
  const message = {
    id: messages.value.length + 1,
    senderId: currentUser.value.id,
    content: newMessage.value.trim(),
    timestamp: new Date(),
    senderIsAdmin: sendAsAdmin.value || currentUser.value.isAdmin,
    type: 'normal'
  }
  
  // 如果是私聊，添加私聊标记
  if (selectedUser.value) {
    message.privateTo = selectedUser.value
    message.content = '[私聊] ' + message.content
  }
  
  messages.value.push(message)
  newMessage.value = ''
  
  // 滚动到底部
  scrollToBottom()
  
  // 自动回复（模拟其他用户回复）
  if (!selectedUser.value && Math.random() > 0.7) {
    setTimeout(() => {
      const randomUser = activeUsers.value.find(u => u.id !== currentUser.value.id && !u.isAdmin)
      if (randomUser) {
        const replies = [
          '好的，明白了！',
          '这个问题很有趣！',
          '我同意你的观点。',
          '谢谢分享！',
          '我们什么时候再讨论这个？',
          '听起来不错！'
        ]
        const reply = replies[Math.floor(Math.random() * replies.length)]
        
        messages.value.push({
          id: messages.value.length + 1,
          senderId: randomUser.id,
          content: reply,
          timestamp: new Date(),
          type: 'normal'
        })
        
        scrollToBottom()
      }
    }, 1000)
  }
}

// 滚动到消息底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// 切换表情选择器
const toggleEmojiPicker = () => {
  showEmojiPicker.value = !showEmojiPicker.value
}

// 添加表情
const addEmoji = (emoji) => {
  newMessage.value += emoji
  showEmojiPicker.value = false
  messageInput.value.focus()
}

// 选择用户（私聊）
const selectUser = (user) => {
  if (user.id === currentUser.value.id) return
  selectedUser.value = user.id
  showSystemNotification(`已开始与 ${user.name} 私聊`)
}

// 管理员功能：删除消息
const deleteMessage = (messageId) => {
  if (!currentUser.value.isAdmin) return
  
  const index = messages.value.findIndex(m => m.id === messageId)
  if (index !== -1) {
    messages.value.splice(index, 1)
    showSystemNotification('消息已删除')
  }
}

// 管理员功能：踢出用户
const kickUser = (user) => {
  if (!currentUser.value.isAdmin) return
  
  // 在实际应用中，这里应该向服务器发送请求
  user.status = 'offline'
  showSystemNotification(`用户 ${user.name} 已被踢出聊天室`)
  
  // 添加系统消息
  messages.value.push({
    id: messages.value.length + 1,
    senderId: currentUser.value.id,
    content: `已将用户 ${user.name} 踢出聊天室`,
    timestamp: new Date(),
    type: 'system',
    senderIsAdmin: true
  })
  
  scrollToBottom()
}

// 管理员功能：广播消息
const broadcastMessage = () => {
  if (!currentUser.value.isAdmin) return
  
  const message = prompt('请输入要广播的消息：')
  if (message) {
    messages.value.push({
      id: messages.value.length + 1,
      senderId: currentUser.value.id,
      content: `【系统公告】${message}`,
      timestamp: new Date(),
      type: 'system',
      senderIsAdmin: true
    })
    
    showSystemNotification('公告已发送')
    scrollToBottom()
  }
}

// 管理员功能：清空所有消息
const clearAllMessages = () => {
  if (!currentUser.value.isAdmin) return
  
  if (confirm('确定要清空所有聊天记录吗？此操作不可撤销。')) {
    // 保留系统消息
    messages.value = messages.value.filter(m => m.type === 'system')
    showSystemNotification('聊天记录已清空')
  }
}

// 切换管理员面板
const toggleAdminPanel = () => {
  showAdminPanel.value = !showAdminPanel.value
}

// 更新用户状态
const updateUserStatus = () => {
  // 在实际应用中，这里应该向服务器发送状态更新
  const user = users.value.find(u => u.id === currentUser.value.id)
  if (user) {
    user.status = currentUser.value.status
    showSystemNotification(`状态已更新为 ${getUserStatusText(currentUser.value.status)}`)
  }
}

// 显示系统通知
const showSystemNotification = (message) => {
  systemNotification.value = message
  setTimeout(() => {
    systemNotification.value = ''
  }, 3000)
}

// 初始化：模拟用户状态变化
let statusInterval
onMounted(() => {
  scrollToBottom()
  
  // 模拟用户状态变化
  statusInterval = setInterval(() => {
    users.value.forEach(user => {
      if (user.id !== currentUser.value.id && Math.random() > 0.8) {
        const statuses = ['online', 'idle', 'dnd', 'offline']
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]
        user.status = randomStatus
      }
    })
  }, 10000)
  
  // 模拟新用户加入
  setTimeout(() => {
    const newUser = {
      id: users.value.length + 1,
      name: '新用户',
      isAdmin: false,
      status: 'online',
      avatarColor: '#e67e22'
    }
    users.value.push(newUser)
    
    messages.value.push({
      id: messages.value.length + 1,
      senderId: newUser.id,
      content: '大家好，我是新来的！',
      timestamp: new Date(),
      type: 'normal'
    })
    
    showSystemNotification('新用户加入聊天室')
    scrollToBottom()
  }, 15000)
})

onUnmounted(() => {
  if (statusInterval) clearInterval(statusInterval)
})

// 监听消息变化，自动滚动到底部
watch(
  () => messages.value.length,
  () => {
    scrollToBottom()
  }
)
</script>

<style scoped>
.chat-app {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(90deg, #2c3e50, #4a6491);
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.app-header h1 {
  margin: 0;
  font-weight: 600;
  font-size: 24px;
}

.current-user {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 500;
}

.user-status {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.user-status.online {
  background-color: #2ecc71;
  box-shadow: 0 0 8px #2ecc71;
}

.user-status.idle {
  background-color: #f39c12;
  box-shadow: 0 0 8px #f39c12;
}

.user-status.dnd {
  background-color: #e74c3c;
  box-shadow: 0 0 8px #e74c3c;
}

.user-status.offline {
  background-color: #95a5a6;
  box-shadow: 0 0 8px #95a5a6;
}

.admin-badge {
  background-color: #e74c3c;
  color: white;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.chat-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.user-sidebar {
  width: 280px;
  background-color: white;
  border-right: 1px solid #e1e8ed;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.05);
}

.user-list-header {
  padding: 20px;
  border-bottom: 1px solid #e1e8ed;
}

.user-list-header h2 {
  margin: 0 0 15px 0;
  font-size: 18px;
  color: #2c3e50;
}

.admin-controls {
  margin-top: 10px;
}

.admin-toggle-btn {
  background-color: #3498db;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.admin-toggle-btn:hover {
  background-color: #2980b9;
}

.admin-panel {
  padding: 15px 20px;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e1e8ed;
}

.admin-panel h3 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #2c3e50;
}

.admin-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.action-btn {
  padding: 10px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 500;
}

.broadcast-btn {
  background-color: #2ecc71;
  color: white;
}

.broadcast-btn:hover {
  background-color: #27ae60;
}

.clear-btn {
  background-color: #e74c3c;
  color: white;
}

.clear-btn:hover {
  background-color: #c0392b;
}

.user-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px 0;
}

.user-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  transition: background-color 0.2s;
  cursor: pointer;
  position: relative;
}

.user-item:hover {
  background-color: #f5f7fa;
}

.user-item.selected {
  background-color: #e8f4fc;
  border-left: 4px solid #3498db;
}

.user-item.is-admin {
  background-color: #fff8e1;
}

.user-avatar {
  position: relative;
  margin-right: 12px;
}

.avatar-circle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: white;
  font-weight: 600;
  font-size: 18px;
}

.status-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid white;
}

.status-indicator.online {
  background-color: #2ecc71;
}

.status-indicator.idle {
  background-color: #f39c12;
}

.status-indicator.dnd {
  background-color: #e74c3c;
}

.status-indicator.offline {
  background-color: #95a5a6;
}

.user-info {
  flex: 1;
}

.user-name {
  font-weight: 600;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 5px;
}

.admin-indicator {
  font-size: 14px;
}

.user-status-text {
  font-size: 13px;
  color: #7f8c8d;
  margin-top: 2px;
}

.user-actions {
  opacity: 0;
  transition: opacity 0.2s;
}

.user-item:hover .user-actions {
  opacity: 1;
}

.kick-btn {
  background-color: #e74c3c;
  color: white;
  border: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}

.kick-btn:hover {
  background-color: #c0392b;
}

.current-user-info {
  padding: 15px 20px;
  border-top: 1px solid #e1e8ed;
  background-color: #f8f9fa;
}

.status-selector {
  display: flex;
  align-items: center;
  gap: 10px;
}

.status-selector label {
  font-size: 14px;
  color: #2c3e50;
  font-weight: 500;
}

.status-selector select {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid #ddd;
  background-color: white;
  font-size: 14px;
  color: #2c3e50;
  outline: none;
  cursor: pointer;
}

.main-chat {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #f8f9fa;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message {
  background-color: white;
  border-radius: 12px;
  padding: 12px 16px;
  max-width: 70%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.own-message {
  background-color: #dcf8c6;
  align-self: flex-end;
  border-bottom-right-radius: 4px;
}

.admin-message {
  border-left: 4px solid #f39c12;
}

.system-message {
  background-color: #fff8e1;
  align-self: center;
  max-width: 90%;
  text-align: center;
  font-style: italic;
  border-left: 4px solid #3498db;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.message-sender {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sender-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 12px;
}

.sender-name {
  font-weight: 600;
  color: #2c3e50;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.admin-badge-small {
  background-color: #e74c3c;
  color: white;
  padding: 1px 6px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 600;
}

.message-time {
  font-size: 12px;
  color: #7f8c8d;
}

.message-actions {
  opacity: 0;
  transition: opacity 0.2s;
}

.message:hover .message-actions {
  opacity: 1;
}

.delete-message-btn {
  background-color: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
  border: none;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.delete-message-btn:hover {
  background-color: #e74c3c;
  color: white;
}

.message-content {
  font-size: 15px;
  line-height: 1.5;
  color: #2c3e50;
  word-break: break-word;
}

.message-input-container {
  padding: 20px;
  background-color: white;
  border-top: 1px solid #e1e8ed;
  position: relative;
}

.input-tools {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.tool-btn {
  background: none;
  border: 1px solid #ddd;
  border-radius: 6px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 18px;
  transition: all 0.2s;
}

.tool-btn:hover {
  background-color: #f5f7fa;
  border-color: #3498db;
}

.tool-btn.active {
  background-color: #3498db;
  color: white;
  border-color: #3498db;
}

.emoji-picker {
  position: absolute;
  bottom: 100%;
  left: 20px;
  background-color: white;
  border: 1px solid #e1e8ed;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
  z-index: 10;
  margin-bottom: 10px;
  width: 300px;
}

.emoji-category {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.emoji-item {
  font-size: 22px;
  cursor: pointer;
  padding: 5px;
  border-radius: 6px;
  transition: background-color 0.2s;
}

.emoji-item:hover {
  background-color: #f5f7fa;
}

.input-area {
  display: flex;
  gap: 12px;
}

.input-area textarea {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 12px;
  font-size: 15px;
  font-family: inherit;
  resize: none;
  outline: none;
  transition: border-color 0.3s;
}

.input-area textarea:focus {
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.send-btn {
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 12px;
  padding: 0 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
}

.send-btn:hover {
  background-color: #2980b9;
}

.input-hint {
  margin-top: 10px;
  font-size: 14px;
  color: #7f8c8d;
  display: flex;
  align-items: center;
  gap: 10px;
}

.cancel-private {
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  color: #7f8c8d;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-private:hover {
  background-color: #e74c3c;
  color: white;
  border-color: #e74c3c;
}

.system-notification {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #2c3e50;
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  z-index: 100;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateX(-50%) translateY(20px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chat-container {
    flex-direction: column;
  }
  
  .user-sidebar {
    width: 100%;
    max-height: 30vh;
  }
  
  .message {
    max-width: 85%;
  }
}
</style>