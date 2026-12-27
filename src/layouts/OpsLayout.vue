<template>
  <el-container class="layout">
    <el-aside width="232px" class="aside">
      <div class="brand">
        <span class="brand-mark">BD</span>
        <div>
          <div class="brand-name">回传运营台</div>
          <div class="brand-sub">Postback Ops</div>
        </div>
      </div>
      <el-menu :default-active="route.path" router>
        <el-menu-item index="/alerts">
          <el-icon><Warning /></el-icon>
          <span>预警</span>
        </el-menu-item>
        <el-menu-item index="/conversions">
          <el-icon><Tickets /></el-icon>
          <span>PB 记录</span>
        </el-menu-item>
        <el-menu-item index="/promotions">
          <el-icon><Promotion /></el-icon>
          <span>TikTok 推广</span>
        </el-menu-item>
        <el-menu-item index="/api-clients">
          <el-icon><Key /></el-icon>
          <span>联盟密钥</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item>运营台</el-breadcrumb-item>
          <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
        </el-breadcrumb>
        <el-button text @click="logout">退出登录</el-button>
      </el-header>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Key, Promotion, Tickets, Warning } from '@element-plus/icons-vue'
import { clearToken } from '../utils/auth'

const route = useRoute()
const router = useRouter()

const titles = {
  '/alerts': '预警',
  '/conversions': 'PB 记录',
  '/promotions': 'TikTok 推广',
  '/api-clients': '联盟密钥'
}

const currentTitle = computed(() => titles[route.path] || '运营台')

function logout() {
  clearToken()
  router.push('/login')
}
</script>

<style scoped>
.layout {
  min-height: 100vh;
  height: 100vh;
}

.aside {
  height: 100vh;
  background: var(--ops-sidebar);
  color: #fff;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 64px;
  padding: 0 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: var(--ops-primary);
  font-size: 12px;
  font-weight: 700;
}

.brand-name {
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
}

.brand-sub {
  color: rgba(255, 255, 255, 0.45);
  font-size: 12px;
  line-height: 18px;
}

.aside :deep(.el-menu) {
  border-right: none;
  background: transparent;
  padding: 8px;
}

.aside :deep(.el-menu-item) {
  height: 44px;
  margin-bottom: 4px;
  border-radius: 6px;
  color: var(--ops-sidebar-text);
}

.aside :deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.08);
}

.aside :deep(.el-menu-item.is-active) {
  background: var(--ops-primary);
  color: #fff;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  background: #fff;
  border-bottom: 1px solid var(--ops-border);
}

.main {
  padding: 20px 24px 32px;
  overflow: auto;
}
</style>
