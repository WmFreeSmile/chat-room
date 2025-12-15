<template>
  <div class="vertical-tabs-container">
    <h1 class="title">竖向选项卡设计</h1>
    <p class="subtitle">使用Vue3实现的竖向选项卡，最后一项右下角显示齿轮图标</p>
    
    <div class="tabs-wrapper">
      <!-- 竖向选项卡列表 -->
      <div class="tabs-list">
        <div 
          v-for="(tab, index) in tabs" 
          :key="index"
          :class="['tab-item', { 'active': activeTab === index, 'last-item': index === tabs.length - 1 }]"
          @click="selectTab(index)"
        >
          <div class="tab-content">
            <div class="tab-icon">
              <i :class="tab.icon"></i>
            </div>
            <div class="tab-text">
              <h3>{{ tab.title }}</h3>
              <p>{{ tab.description }}</p>
            </div>
            
            <!-- 最后一项的齿轮图标 -->
            <div v-if="index === tabs.length - 1" class="gear-icon">
              <i class="fas fa-cog"></i>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 选项卡内容区域 -->
      <div class="tab-content-panel">
        <div class="tab-panel-header">
          <h2>{{ activeTabData.title }}</h2>
          <p class="tab-subtitle">{{ activeTabData.subtitle }}</p>
        </div>
        
        <div class="tab-panel-body">
          <div class="tab-panel-icon">
            <i :class="activeTabData.icon"></i>
          </div>
          <p>{{ activeTabData.content }}</p>
          
          <div v-if="activeTab === tabs.length - 1" class="settings-panel">
            <h3>设置选项</h3>
            <div class="setting-item">
              <label for="theme">主题设置：</label>
              <select id="theme" v-model="theme">
                <option value="light">浅色主题</option>
                <option value="dark">深色主题</option>
                <option value="auto">自动</option>
              </select>
            </div>
            <div class="setting-item">
              <label for="notifications">通知：</label>
              <input type="checkbox" id="notifications" v-model="notifications">
              <span class="checkbox-label">{{ notifications ? '开启' : '关闭' }}</span>
            </div>
            <button class="save-btn" @click="saveSettings">保存设置</button>
          </div>
        </div>
      </div>
    </div>
    
    <div class="footer">
      <p>当前选中: <strong>{{ activeTabData.title }}</strong> | 主题: <strong>{{ themeLabel }}</strong> | 通知: <strong>{{ notifications ? '开启' : '关闭' }}</strong></p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// 选项卡数据
const tabs = ref([
  {
    title: '仪表板',
    subtitle: '查看概览和统计数据',
    description: '系统概览和关键指标',
    icon: 'fas fa-tachometer-alt',
    content: '这里是仪表板内容，显示系统概览和关键性能指标。您可以查看实时数据、系统状态和最近的活动记录。'
  },
  {
    title: '用户管理',
    subtitle: '管理用户账户和权限',
    description: '用户列表和权限设置',
    icon: 'fas fa-users',
    content: '用户管理模块，您可以在这里添加、编辑或删除用户账户，设置用户角色和权限，查看用户活动日志。'
  },
  {
    title: '数据分析',
    subtitle: '查看报告和数据分析',
    description: '数据报告和图表',
    icon: 'fas fa-chart-bar',
    content: '数据分析页面包含各种图表和报告，帮助您理解业务趋势，做出数据驱动的决策。支持导出数据为多种格式。'
  },
  {
    title: '文件管理',
    subtitle: '管理上传的文件',
    description: '文档和媒体文件',
    icon: 'fas fa-folder-open',
    content: '文件管理器，您可以在这里上传、组织、共享和删除文件。支持多种文件类型预览，并提供版本控制功能。'
  },
  {
    title: '系统设置',
    subtitle: '配置系统参数',
    description: '系统配置和个性化',
    icon: 'fas fa-sliders-h',
    content: '系统设置页面，您可以配置应用程序参数、个性化界面、管理集成服务和设置安全选项。'
  }
])

// 当前选中的选项卡索引
const activeTab = ref(0)

// 设置相关数据
const theme = ref('light')
const notifications = ref(true)

// 计算当前选中的选项卡数据
const activeTabData = computed(() => tabs.value[activeTab.value])

// 主题标签
const themeLabel = computed(() => {
  const labels = {
    light: '浅色主题',
    dark: '深色主题',
    auto: '自动'
  }
  return labels[theme.value]
})

// 选择选项卡
const selectTab = (index) => {
  activeTab.value = index
}

// 保存设置
const saveSettings = () => {
  alert(`设置已保存！\n主题: ${themeLabel.value}\n通知: ${notifications.value ? '开启' : '关闭'}`)
}

// 初始化时，确保图标库加载
onMounted(() => {
  // 检查是否已加载FontAwesome，如果没有则动态加载
  if (!document.querySelector('#font-awesome-css')) {
    const link = document.createElement('link')
    link.id = 'font-awesome-css'
    link.rel = 'stylesheet'
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css'
    document.head.appendChild(link)
  }
})
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.vertical-tabs-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px;
  background-color: #f8fafc;
  min-height: 100vh;
}

.title {
  text-align: center;
  color: #2d3748;
  margin-bottom: 10px;
  font-size: 2.5rem;
  background: linear-gradient(90deg, #4f46e5, #3b82f6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  text-align: center;
  color: #64748b;
  margin-bottom: 40px;
  font-size: 1.1rem;
}

.tabs-wrapper {
  display: flex;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  min-height: 600px;
}

/* 左侧选项卡列表 */
.tabs-list {
  width: 35%;
  background-color: #f8fafc;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  padding: 20px 0;
}

.tab-item {
  padding: 22px 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  border-left: 4px solid transparent;
  position: relative;
}

.tab-item:hover {
  background-color: #f1f5f9;
}

.tab-item.active {
  background-color: white;
  border-left-color: #4f46e5;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.1);
  transform: translateX(4px);
}

.tab-content {
  display: flex;
  align-items: center;
}

.tab-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  color: white;
  font-size: 1.2rem;
}

.tab-item.active .tab-icon {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  box-shadow: 0 4px 10px rgba(79, 70, 229, 0.3);
}

.tab-text h3 {
  color: #334155;
  font-size: 1.2rem;
  margin-bottom: 6px;
  font-weight: 600;
}

.tab-text p {
  color: #64748b;
  font-size: 0.9rem;
}

.tab-item.active .tab-text h3 {
  color: #4f46e5;
}

/* 最后一项样式 */
.tab-item.last-item {
  position: relative;
  margin-top: auto;
  border-top: 1px solid #e2e8f0;
}

.gear-icon {
  position: absolute;
  right: 20px;
  bottom: 20px;
  width: 40px;
  height: 40px;
  background-color: #f1f5f9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4f46e5;
  font-size: 1.2rem;
  animation: rotate 10s linear infinite;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.gear-icon:hover {
  animation: rotate 2s linear infinite;
  background-color: #4f46e5;
  color: white;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 右侧内容区域 */
.tab-content-panel {
  width: 65%;
  padding: 40px;
  overflow-y: auto;
}

.tab-panel-header {
  margin-bottom: 40px;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 20px;
}

.tab-panel-header h2 {
  color: #1e293b;
  font-size: 2rem;
  margin-bottom: 8px;
}

.tab-subtitle {
  color: #64748b;
  font-size: 1.1rem;
}

.tab-panel-body {
  color: #475569;
  line-height: 1.7;
  font-size: 1.05rem;
}

.tab-panel-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 30px;
  color: white;
  font-size: 2rem;
}

/* 设置面板 */
.settings-panel {
  margin-top: 40px;
  padding: 25px;
  background-color: #f8fafc;
  border-radius: 12px;
  border-left: 4px solid #4f46e5;
}

.settings-panel h3 {
  color: #1e293b;
  margin-bottom: 20px;
  font-size: 1.4rem;
}

.setting-item {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.setting-item label {
  width: 120px;
  color: #475569;
  font-weight: 500;
}

.setting-item select, 
.setting-item input {
  padding: 10px 15px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background-color: white;
  color: #334155;
  font-size: 1rem;
}

.setting-item select {
  width: 200px;
}

.checkbox-label {
  margin-left: 10px;
  color: #475569;
}

.save-btn {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: white;
  border: none;
  padding: 12px 28px;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 10px;
}

.save-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(79, 70, 229, 0.3);
}

.footer {
  margin-top: 40px;
  padding: 20px;
  text-align: center;
  color: #64748b;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
}

.footer p {
  font-size: 1rem;
}

/* 响应式设计 */
@media (max-width: 992px) {
  .tabs-wrapper {
    flex-direction: column;
  }
  
  .tabs-list {
    width: 100%;
    flex-direction: row;
    overflow-x: auto;
    padding: 10px;
    border-right: none;
    border-bottom: 1px solid #e2e8f0;
  }
  
  .tab-item {
    min-width: 200px;
    border-left: none;
    border-bottom: 4px solid transparent;
  }
  
  .tab-item.active {
    border-left-color: transparent;
    border-bottom-color: #4f46e5;
    transform: translateY(-4px);
  }
  
  .tab-item.last-item {
    margin-top: 0;
    border-top: none;
    position: relative;
  }
  
  .gear-icon {
    right: 10px;
    bottom: 10px;
  }
  
  .tab-content-panel {
    width: 100%;
  }
}

@media (max-width: 576px) {
  .vertical-tabs-container {
    padding: 15px;
  }
  
  .title {
    font-size: 2rem;
  }
  
  .tab-content {
    flex-direction: column;
    text-align: center;
  }
  
  .tab-icon {
    margin-right: 0;
    margin-bottom: 10px;
  }
  
  .setting-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .setting-item label {
    margin-bottom: 8px;
  }
}
</style>