<script setup>
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
</script>

<template>
  <div class="app-layout">
    <div class="nav-bar">
      <div class="nav-brand" @click="router.push('/')">
        <Title size="small" color="app-yellow">点名器</Title>
      </div>
      <div class="nav-links">
        <Button
          :type="route.name === 'picker' ? 'primary' : 'default'"
          size="small"
          @click="router.push('/')"
        >
          抽取
        </Button>
        <Button
          :type="route.name === 'admin' ? 'primary' : 'default'"
          size="small"
          @click="router.push('/admin')"
        >
          管理
        </Button>
      </div>
    </div>

    <router-view />
    <NotificationContainer />
  </div>
</template>

<style scoped>
.app-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 28px;
  flex-shrink: 0;
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.brand-icon {
  font-size: 14px;
}

.brand-text {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 2px;
}

.nav-links {
  display: flex;
  gap: 6px;
}
</style>