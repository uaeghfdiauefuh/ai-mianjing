<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showSuccessToast } from 'vant'
import { articleStore } from '@/stores/article'

const route = useRoute()
const router = useRouter()

const article = computed(() => articleStore.getById(route.params.id as string))

onMounted(() => {
  if (article.value) {
    articleStore.recordView(article.value.id)
  }
})

function back() {
  router.back()
}

function share() {
  const url = window.location.href
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).catch(() => {})
  }
  showSuccessToast('链接已复制，快去分享吧')
}
</script>

<template>
  <div class="article-detail">
    <van-nav-bar
      title="面经详情"
      left-arrow
      fixed
      placeholder
      @click-left="back"
    />

    <template v-if="article">
      <article class="content">
        <div class="tag-row">
          <span class="tag tag-company">{{ article.company }}</span>
          <span class="tag tag-category">{{ article.category }}</span>
        </div>

        <h1 class="title">{{ article.title }}</h1>

        <div class="meta">
          <span class="author">{{ article.author }}</span>
          <span>{{ article.date }}</span>
          <span class="meta-item">
            <van-icon name="eye-o" /> {{ article.views }}
          </span>
        </div>

        <p v-for="(paragraph, index) in article.content" :key="index" class="paragraph">
          {{ paragraph }}
        </p>
      </article>

      <div class="action-bar">
        <span
          class="action"
          :class="{ active: articleStore.isLiked(article.id) }"
          @click="articleStore.toggleLike(article.id)"
        >
          <van-icon :name="articleStore.isLiked(article.id) ? 'good-job' : 'good-job-o'" />
          <em>{{ articleStore.displayLikes(article) }}</em>
        </span>

        <span
          class="action"
          :class="{ faved: articleStore.isFavorite(article.id) }"
          @click="articleStore.toggleFavorite(article.id)"
        >
          <van-icon :name="articleStore.isFavorite(article.id) ? 'star' : 'star-o'" />
          <em>{{ articleStore.isFavorite(article.id) ? '已收藏' : '收藏' }}</em>
        </span>

        <span class="action" @click="share">
          <van-icon name="share-o" />
          <em>分享</em>
        </span>
      </div>
    </template>

    <van-empty v-else description="文章不存在或已被删除">
      <van-button round type="primary" size="small" @click="router.replace('/home')">
        返回首页
      </van-button>
    </van-empty>
  </div>
</template>

<style scoped>
.article-detail {
  min-height: 100vh;
  background: #fff;
  padding-bottom: calc(64px + env(safe-area-inset-bottom));
}

.content {
  padding: 20px 18px 24px;
}

.tag-row {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}

.tag {
  font-size: 11px;
  line-height: 1;
  padding: 5px 8px;
  border-radius: 6px;
  font-weight: 600;
}

.tag-company {
  color: #ff7a1a;
  background: #fff1e6;
}

.tag-category {
  color: #4b5563;
  background: #f2f3f5;
}

.title {
  margin: 0 0 14px;
  font-size: 23px;
  line-height: 1.4;
  color: #1f2329;
  font-weight: 800;
}

.meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
  color: #9aa0aa;
  padding-bottom: 18px;
  border-bottom: 1px solid #f3f4f6;
}

.author {
  color: #4b5563;
  font-weight: 600;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}

.paragraph {
  margin: 18px 0 0;
  font-size: 15.5px;
  line-height: 1.9;
  color: #374151;
  text-align: justify;
}

.action-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: calc(56px + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  background: #fff;
  border-top: 1px solid #f0f1f3;
}

.action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: #6b7280;
  font-style: normal;
  cursor: pointer;
}

.action em {
  font-style: normal;
}

.action.active {
  color: #ff7a1a;
}

.action.faved {
  color: #ffb400;
}
</style>
