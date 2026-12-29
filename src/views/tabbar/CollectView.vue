<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import ArticleCard from '@/components/ArticleCard.vue'
import { articleStore } from '@/stores/article'

const router = useRouter()
const list = computed(() => articleStore.favoriteList)
</script>

<template>
  <div class="collect-page">
    <header class="sub-header">
      <h2>我的收藏</h2>
      <span class="count">{{ list.length }} 篇</span>
    </header>

    <ArticleCard v-for="article in list" :key="article.id" :article="article" />

    <van-empty v-if="list.length === 0" description="还没有收藏的面经">
      <van-button round type="primary" size="small" @click="router.push('/home')">
        去发现好内容
      </van-button>
    </van-empty>
  </div>
</template>

<style scoped>
.sub-header {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 18px 20px 6px;
}

.sub-header h2 {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
}

.count {
  font-size: 13px;
  color: #9aa0aa;
}
</style>
