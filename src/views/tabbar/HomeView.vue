<script setup lang="ts">
import { computed } from 'vue'
import ArticleCard from '@/components/ArticleCard.vue'
import { articleStore } from '@/stores/article'

const list = computed(() => articleStore.currentList)
</script>

<template>
  <div class="home-page">
    <header class="topbar">
      <div class="tabs">
        <span
          class="tab"
          :class="{ on: articleStore.activeTab === 'recommend' }"
          @click="articleStore.activeTab = 'recommend'"
        >
          推荐
        </span>
        <span
          class="tab"
          :class="{ on: articleStore.activeTab === 'latest' }"
          @click="articleStore.activeTab = 'latest'"
        >
          最新
        </span>
      </div>
      <span class="brand">面经</span>
    </header>

    <ArticleCard v-for="article in list" :key="article.id" :article="article" />

    <div class="list-end">— 已经到底啦 —</div>
  </div>
</template>

<style scoped>
.home-page {
  padding-bottom: 12px;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px 10px;
  background: rgba(245, 246, 248, 0.96);
  backdrop-filter: blur(8px);
}

.tabs {
  display: flex;
  gap: 28px;
}

.tab {
  position: relative;
  font-size: 19px;
  font-weight: 600;
  color: #9aa0aa;
  padding-bottom: 6px;
  cursor: pointer;
  transition: color 0.15s ease;
}

.tab.on {
  color: #1f2329;
  font-size: 21px;
}

.tab.on::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 24px;
  height: 3px;
  border-radius: 2px;
  background: #ff7a1a;
}

.brand {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #ff7a1a;
}

.list-end {
  text-align: center;
  color: #b6bac2;
  font-size: 12px;
  padding: 18px 0 8px;
}
</style>
