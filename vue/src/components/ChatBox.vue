<template>
  <div class="chat-container">
    <div class="chat-header">
      <h2>{{ title }}</h2>
      <div class="online-count">
        <span class="dot"></span>
        {{ users.length }} 人在线
      </div>
    </div>

    <div class="chat-main">
      <div class="chat-messages" ref="messagesContainer">
        <div v-for="(message, index) in messages" :key="message.id" 
             :class="['message-item', message.sender === 'me' ? 'sent' : 'received']">
          
          <div class="message-avatar">
            <img :src="getAvatar(message.sender)" :alt="getNickname(message.sender)" />
          </div>
          
          <div class="message-content">
            <div class="message-sender">
              {{ getNickname(message.sender) }}
              <span class="message-time">{{ formatTime(message.timestamp) }}</span>
            </div>
            
            <div class="message-bubble">
              <p>{{ message.text }}</p>
              <div v-if="message.attachment" class="message-attachment">
                <a :href="message.attachment.url" target="_blank">{{ message.attachment.name }}</a>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="messages.length === 0" class="empty-messages">
          还没有消息，开始对话吧！
        </div>
      </div>
      
      <div class="chat-users" v-if="showUsers">
        <h3>在线用户</h3>
        <ul>
          <li v-for="user in users" :key="user.id" class="user-item">
            <img :src="user.avatar" :alt="user.nickname" class="user-avatar" />
            
            <span class="user-nickname">
              {{ user.nickname }}
              <span v-if="user.id === 'me'" class="user-you">(你)</span>
              <span v-if="user.isAdmin" class="admin-indicator">👑</span>
            </span>
            
            <div class="user-actions" v-if="currentUser.isAdmin && !user.isAdmin">
              <button @click.stop="kickUser(user)" class="kick-btn" title="踢出用户">×</button>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <div class="chat-input-area">
      <div class="input-tools">
        <button @click="toggleEmojiPicker" class="tool-btn" title="表情">
          😀
        </button>
        <button @click="simulateAttachment" class="tool-btn" title="附件">
          📎
        </button>
        <button @click="clearMessages" class="tool-btn clear-btn" title="清空聊天记录">
          清空
        </button>
      </div>
      
      <div v-if="showEmojiPicker" class="emoji-picker">
        <div v-for="emoji in emojis" :key="emoji" @click="addEmoji(emoji)" class="emoji-item">
          {{ emoji }}
        </div>
      </div>
      
      <div class="input-wrapper">
        <textarea 
          v-model="inputText" 
          @keydown.enter.exact.prevent="sendMessage"
          @keydown.enter.shift.exact.prevent="inputText += '\n'"
          placeholder="输入消息... (Enter发送，Shift+Enter换行)"
          rows="3"
          ref="inputField"
        ></textarea>
        
        <button @click="sendMessage" class="send-btn" :disabled="!inputText.trim()">
          发送
        </button>
      </div>
      
      <div class="input-status">
        <span class="char-count">{{ inputText.length }}/500</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'

// 组件属性
const props = defineProps({
  title: {
    type: String,
    default: '聊天室'
  },
  showUsers: {
    type: Boolean,
    default: true
  },
  users: {
    type: Array,
    default: () => []
  },
  messages: {
    type: Array,
    default: () => []
  },
  currentUser: {
    type: Object,
    default: () => ({})
  }
})

const inputText = ref('')
const showEmojiPicker = ref(false)
const isTyping = ref(false)
const isOnline = ref(true)
const messagesContainer = ref(null)
const inputField = ref(null)

const avatar001 = '/avatar/001.webp'
const avatar002 = '/avatar/002.webp'
const avatar003 = '/avatar/003.webp'
const avatar004 = '/avatar/004.webp'
const avatar005 = '/avatar/005.webp'
const avatar006 = '/avatar/006.webp'

// 表情符号列表
const emojis = ref(['😀', '😂', '😊', '😍', '🤔', '👍', '👋', '🎉', '❤️', '🔥', '✨', '🙏'])


const kickUser = (user) => {
  console.log(`踢出用户：${user.nickname}`);
}

// 计算属性
const currentUser = computed(() => {
  return props.users.find(user => user.id === 'me')
})

// 方法
const getAvatar = (senderId) => {
  const user = props.users.find(user => user.id === senderId)
  return user ? user.avatar : avatar001
}

const getNickname = (senderId) => {
  const user = props.users.find(user => user.id === senderId)
  return user ? user.nickname : '未知用户'
}

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

const emit = defineEmits(['cb-send'])

const sendMessage = () => {
  if (!inputText.value.trim()) return
  
  const newMessage = {
    id: props.messages.length + 1,
    sender: 'me',
    text: inputText.value,
    timestamp: new Date(),
    attachment: null
  }

  emit('cb-send', inputText.value)
  
  props.messages.push(newMessage)
  inputText.value = ''
  showEmojiPicker.value = false
  
  scrollToBottom()
}

const replyMessage = (id, text) => {
  const replyMessage = {
    id: props.messages.length + 1,
    sender: id,
    text: text,
    timestamp: new Date(),
    attachment: null
  }
  
  props.messages.push(replyMessage)
  scrollToBottom()
}

const simulateAttachment = () => {
  if (!inputText.value.trim()) {
    inputText.value = '这是附件消息：'
  }
  
  // 在实际应用中，这里应该打开文件选择器
  // 这里我们只是模拟
  alert('在实际应用中，这里会打开文件选择器。当前已模拟附件功能。')
}

const toggleEmojiPicker = () => {
  showEmojiPicker.value = !showEmojiPicker.value
}

const addEmoji = (emoji) => {
  inputText.value += emoji
  inputField.value.focus()
}

const clearMessages = () => {
  if (confirm('确定要清空所有聊天记录吗？')) {
    props.messages = []
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// 监听输入变化，模拟"对方正在输入"
let typingTimeout = null
watch(inputText, (newVal) => {
  if (newVal.trim() && !typingTimeout) {
    isTyping.value = true
    typingTimeout = setTimeout(() => {
      isTyping.value = false
      typingTimeout = null
    }, 1500)
  }
})

// 生命周期钩子
onMounted(() => {
  scrollToBottom()
  inputField.value.focus()
  
  // 模拟网络状态变化
  setInterval(() => {
    isOnline.value = Math.random() > 0.1
  }, 10000)
})

onUnmounted(() => {
  if (typingTimeout) {
    clearTimeout(typingTimeout)
  }
})

</script>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 900px;
  height: 700px;
  margin: 0 auto;
  border-radius: 0 12px 12px 0;
  overflow: hidden;
  box-shadow: 0 5px 25px rgba(0, 0, 0, 0.1);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f5f7fa;
}

.chat-header {
  /*
    background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
  */
  padding: 20px 24px;
  border-bottom: 1px solid #e1e8ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-header h2 {
  margin: 0;
  color: #2d3748;
}



.status-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.status-indicator.online {
  background-color: #4caf50;
  box-shadow: 0 0 8px #4caf50;
}

.status-indicator.offline {
  background-color: #f44336;
}


.chat-main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.chat-messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: #f5f7fa;
}

.empty-messages {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #999;
  font-size: 1.1rem;
}

.message-item {
  display: flex;
  margin-bottom: 20px;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.message-item.sent {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  border: 2px solid white;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.message-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sent .message-avatar {
  margin-left: 12px;
  margin-right: 0;
}

.received .message-avatar {
  margin-right: 12px;
  margin-left: 0;
}

.message-content {
  max-width: 70%;
}

.message-sender {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 5px;
}

.sent .message-sender {
  text-align: right;
}

.message-time {
  font-size: 0.75rem;
  color: #999;
  margin-left: 8px;
}

.message-bubble {
  padding: 12px 16px;
  border-radius: 18px;
  position: relative;
  word-wrap: break-word;
  line-height: 1.5;
}

.sent .message-bubble {
  background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
  color: white;
  border-bottom-right-radius: 5px;
}

.received .message-bubble {
  background: white;
  color: #333;
  border-bottom-left-radius: 5px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}

.message-attachment {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.3);
}

.received .message-attachment {
  border-top-color: rgba(0, 0, 0, 0.1);
}

.message-attachment a {
  color: inherit;
  text-decoration: none;
  font-weight: 500;
  display: flex;
  align-items: center;
}

.message-attachment a:before {
  content: '📎';
  margin-right: 5px;
}

.chat-users {
  width: 200px;
  background: white;
  border-left: 1px solid #eee;
  padding: 20px;
  overflow-y: auto;
}

.chat-users h3 {
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 1.1rem;
  color: #444;
}

.chat-users ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.chat-users li {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}

.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  margin-right: 10px;
  object-fit: cover;
}

.user-nickname {
  font-size: 0.9rem;
  color: #333;
  flex: 1;
}

.user-you {
  font-size: 0.8rem;
  color: #6a11cb;
  margin-left: 5px;
}

.chat-input-area {
  background: white;
  border-top: 1px solid #eee;
  padding: 15px;
}

.online-count {
  display: flex;
  align-items: center;
  color: #48bb78;
  font-weight: 600;
}

.dot {
  width: 8px;
  height: 8px;
  background: #48bb78;
  border-radius: 50%;
  margin-right: 8px;
}

.input-tools {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.tool-btn {
  background: #f0f2f5;
  border: none;
  border-radius: 20px;
  padding: 8px 15px;
  cursor: pointer;
  font-size: 0.9rem;
  color: #555;
  transition: all 0.2s;
}

.tool-btn:hover {
  background: #e4e6e9;
  transform: translateY(-1px);
}

.clear-btn {
  margin-left: auto;
  background: #ffebee;
  color: #f44336;
}

.emoji-picker {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 12px;
  margin-bottom: 15px;
  border: 1px solid #eee;
  max-height: 150px;
  overflow-y: auto;
}

.emoji-item {
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 1.5rem;
  cursor: pointer;
  border-radius: 8px;
  padding: 5px;
  transition: background 0.2s;
}

.emoji-item:hover {
  background: #e4e6e9;
}

.input-wrapper {
  display: flex;
  gap: 10px;
}

.input-wrapper textarea {
  flex: 1;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 12px;
  font-family: inherit;
  font-size: 1rem;
  resize: none;
  outline: none;
  transition: border 0.3s;
}

.input-wrapper textarea:focus {
  border-color: #6a11cb;
  box-shadow: 0 0 0 2px rgba(106, 17, 203, 0.1);
}

.send-btn {
  background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 0 25px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.send-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(106, 17, 203, 0.2);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.input-status {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 0.85rem;
  color: #999;
}

@keyframes pulse {
  0% { opacity: 0.5; }
  50% { opacity: 1; }
  100% { opacity: 0.5; }
}

.char-count {
  margin-left: auto;
}

/* 滚动条样式 */
.chat-messages::-webkit-scrollbar,
.chat-users::-webkit-scrollbar,
.emoji-picker::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-track,
.chat-users::-webkit-scrollbar-track,
.emoji-picker::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.chat-messages::-webkit-scrollbar-thumb,
.chat-users::-webkit-scrollbar-thumb,
.emoji-picker::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.chat-messages::-webkit-scrollbar-thumb:hover,
.chat-users::-webkit-scrollbar-thumb:hover,
.emoji-picker::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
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

.user-actions {
  opacity: 0;
  transition: opacity 0.2s;
}

.user-item {
  display: flex;              /* 启用Flexbox布局 */
  align-items: center;        /* 垂直居中对齐所有子元素 */
  padding: 12px 20px;
  transition: background-color 0.2s;
  cursor: pointer;
  position: relative;
}

.user-item:hover .user-actions {
  opacity: 1;
}

.kick-btn:hover {
  background-color: #c0392b;
}
/* 响应式设计 */
@media (max-width: 768px) {
  .chat-container {
    height: 100vh;
    border-radius: 0;
  }
  
  .chat-main {
    flex-direction: column;
  }
  
  .chat-users {
    width: 100%;
    height: 150px;
    border-left: none;
    border-top: 1px solid #eee;
  }
  
  .message-content {
    max-width: 85%;
  }
}



</style>