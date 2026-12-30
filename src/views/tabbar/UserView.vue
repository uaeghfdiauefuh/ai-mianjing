<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  showConfirmDialog,
  showFailToast,
  showSuccessToast,
} from 'vant'
import { userStore } from '@/stores/user'
import { articleStore } from '@/stores/article'
import { ApiError } from '@/utils/request'

const router = useRouter()
const showHistory = ref(false)

async function onLogout() {
  try {
    await showConfirmDialog({ title: '提示', message: '确定退出登录吗？' })
  } catch {
    return
  }

  try {
    await userStore.logout()
    showSuccessToast('已退出登录')
    router.replace('/login')
  } catch (err) {
    showFailToast(err instanceof ApiError ? err.message : '退出失败，请稍后重试')
  }
}

function openArticle(id: number) {
  showHistory.value = false
  router.push(`/article/${id}`)
}

function clearHistory() {
  articleStore.clearHistory()
  showSuccessToast('已清空浏览记录')
}

function formatTime(time: number) {
  const d = new Date(time)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`
}
</script>

<template>
  <div class="user-page">
    <header class="profile-header">
      <div class="avatar">{{ userStore.user?.username?.charAt(0)?.toUpperCase() ?? '面' }}</div>
      <div class="username">{{ userStore.user?.username ?? '未登录' }}</div>
      <div class="session" v-if="userStore.sessionID">
        Session：{{ userStore.sessionID.slice(0, 10) }}…
      </div>
    </header>

    <section class="stats-card">
      <div class="stat-item" @click="router.push('/collect')">
        <strong>{{ articleStore.favoriteCount }}</strong>
        <span>收藏</span>
      </div>
      <div class="divider" />
      <div class="stat-item" @click="router.push('/like')">
        <strong>{{ articleStore.likeCount }}</strong>
        <span>喜欢</span>
      </div>
      <div class="divider" />
      <div class="stat-item" @click="showHistory = true">
        <strong>{{ articleStore.historyCount }}</strong>
        <span>浏览</span>
      </div>
    </section>

    <van-cell-group inset class="menu-group">
      <van-cell
        title="我要发帖"
        icon="edit"
        is-link
        @click="router.push('/post/new')"
      />
      <van-cell
        title="我的收藏"
        icon="star-o"
        is-link
        @click="router.push('/collect')"
      />
      <van-cell
        title="我的喜欢"
        icon="like-o"
        is-link
        @click="router.push('/like')"
      />
      <van-cell
        title="浏览历史"
        icon="clock-o"
        is-link
        @click="showHistory = true"
      />
      <van-cell
        title="清空浏览记录"
        icon="delete-o"
        is-link
        @click="clearHistory"
      />
    </van-cell-group>

    <div class="logout-wrap">
      <van-button round block plain type="danger" @click="onLogout">退出登录</van-button>
    </div>

    <van-popup
      v-model:show="showHistory"
      position="bottom"
      round
      :style="{ maxHeight: '70%' }"
    >
      <div class="history-popup">
        <div class="history-title">浏览历史</div>
        <van-empty
          v-if="articleStore.historyList.length === 0"
          description="暂无浏览记录"
        />
        <div
          v-for="item in articleStore.historyList"
          :key="item.id"
          class="history-item"
          @click="openArticle(item.id)"
        >
          <div class="history-name">{{ item.title }}</div>
          <div class="history-time">{{ formatTime(item.viewedAt) }}</div>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.user-page {
  min-height: 100vh;
  padding-bottom: 24px;
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 40px 0 46px;
  background: linear-gradient(135deg, #ff8a2b 0%, #ff6a00 100%);
  color: #fff;
}

.avatar {
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
  border: 2px solid rgba(255, 255, 255, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  font-weight: 800;
}

.username {
  font-size: 19px;
  font-weight: 700;
}

.session {
  font-size: 11px;
  opacity: 0.85;
  font-family: ui-monospace, Menlo, Consolas, monospace;
}

.stats-card {
  margin: -24px 16px 0;
  position: relative;
  background: #fff;
  border-radius: 14px;
  padding: 20px 0;
  display: flex;
  align-items: center;
  box-shadow: 0 6px 18px rgba(31, 35, 41, 0.08);
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.stat-item strong {
  font-size: 22px;
  color: #1f2329;
}

.stat-item span {
  font-size: 13px;
  color: #9aa0aa;
}

.divider {
  width: 1px;
  height: 30px;
  background: #f0f1f3;
}

.menu-group {
  margin-top: 16px;
}

.logout-wrap {
  margin: 28px 16px 0;
}

.history-popup {
  padding: 18px 0 28px;
}

.history-title {
  text-align: center;
  font-size: 16px;
  font-weight: 700;
  padding-bottom: 12px;
  border-bottom: 1px solid #f3f4f6;
}

.history-item {
  padding: 13px 20px;
  border-bottom: 1px solid #f7f8fa;
  cursor: pointer;
}

.history-name {
  font-size: 14px;
  color: #1f2329;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.history-time {
  margin-top: 4px;
  font-size: 12px;
  color: #b0b5bd;
}
</style>
