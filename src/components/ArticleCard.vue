<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { Article } from '@/types/article'
import { articleStore } from '@/stores/article'

const props = defineProps<{ article: Article }>()
const router = useRouter()

function openDetail() {
  router.push(`/article/${props.article.id}`)
}

function onLike(event: Event) {
  event.stopPropagation()
  articleStore.toggleLike(props.article.id)
}

function onFavorite(event: Event) {
  event.stopPropagation()
  articleStore.toggleFavorite(props.article.id)
}
</script>

<template>
  <article class="article-card" @click="openDetail">
    <div class="tag-row">
      <span class="tag tag-company">{{ article.company }}</span>
      <span class="tag tag-category">{{ article.category }}</span>
    </div>

    <h3 class="title">{{ article.title }}</h3>

    <p class="summary">{{ article.summary }}</p>

    <div class="author-row">
      <span class="author">{{ article.author }}</span>
      <span class="dot">·</span>
      <span class="date">{{ article.date }}</span>
    </div>

    <div class="stats-row">
      <span class="stat" :class="{ active: articleStore.isLiked(article.id) }" @click="onLike">
        <van-icon :name="articleStore.isLiked(article.id) ? 'good-job' : 'good-job-o'" />
        {{ articleStore.displayLikes(article) }}
      </span>
      <span class="stat">
        <van-icon name="eye-o" />
        {{ article.views }}
      </span>
      <span class="stat">
        <van-icon name="chat-o" />
        {{ articleStore.displayComments(article) }}
      </span>

      <span
        class="fav"
        :class="{ active: articleStore.isFavorite(article.id) }"
        @click="onFavorite"
      >
        <van-icon :name="articleStore.isFavorite(article.id) ? 'star' : 'star-o'" />
        {{ articleStore.isFavorite(article.id) ? '已收藏' : '收藏' }}
      </span>
    </div>
  </article>
</template>

<style scoped>
.article-card {
  margin: 12px;
  padding: 16px;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 4px 16px rgba(31, 35, 41, 0.06);
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}

.article-card:active {
  transform: scale(0.992);
  box-shadow: 0 2px 8px rgba(31, 35, 41, 0.08);
}

.tag-row {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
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
  margin: 0 0 8px;
  font-size: 17px;
  line-height: 1.45;
  color: #1f2329;
  font-weight: 700;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.summary {
  margin: 0 0 12px;
  font-size: 14px;
  line-height: 1.65;
  color: #6b7280;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.author-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #9ca3af;
  margin-bottom: 12px;
}

.author {
  color: #6b7280;
}

.dot {
  color: #d1d5db;
}

.stats-row {
  display: flex;
  align-items: center;
  gap: 18px;
  padding-top: 10px;
  border-top: 1px solid #f3f4f6;
  font-size: 13px;
  color: #9ca3af;
}

.stat,
.fav {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  user-select: none;
}

.stat.active {
  color: #ff7a1a;
}

.fav {
  margin-left: auto;
}

.fav.active {
  color: #ffb400;
}
</style>
