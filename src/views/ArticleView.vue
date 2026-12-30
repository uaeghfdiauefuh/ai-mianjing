<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showSuccessToast } from 'vant'
import { articleStore } from '@/stores/article'
import { userStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()

const commentText = ref('')

const article = computed(() =>
  articleStore.getById(route.params.id as string)
)

const comments = computed(() =>
  article.value ? articleStore.getComments(article.value.id) : []
)

const commentTotal = computed(() =>
  article.value ? articleStore.displayComments(article.value) : 0
)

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

function sendComment() {
  const text = commentText.value.trim()
  if (!text || !article.value) return

  const author = userStore.user?.username || '我'
  articleStore.addComment(article.value.id, author, text)
  commentText.value = ''
  showSuccessToast('评论成功')
}

function formatTime(time: number) {
  const d = new Date(time)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`
}

function avatarChar(name: string) {
  return name?.charAt(0)?.toUpperCase() || '我'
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
    >
      <template #right>
        <van-icon name="share-o" size="18" @click="share" />
      </template>
    </van-nav-bar>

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

        <p
          v-for="(paragraph, index) in article.content"
          :key="index"
          class="paragraph"
        >
          {{ paragraph }}
        </p>
      </article>

      <section class="comments">
        <h3 class="comments-title">
          全部评论 <span class="count">{{ commentTotal }}</span>
        </h3>

        <template v-if="comments.length">
          <div v-for="comment in comments" :key="comment.id" class="comment-item">
            <div class="comment-avatar">{{ avatarChar(comment.author) }}</div>
            <div class="comment-body">
              <div class="comment-head">
                <span class="comment-author">{{ comment.author }}</span>
                <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
              </div>
              <p class="comment-content">{{ comment.content }}</p>
            </div>
          </div>
        </template>

        <van-empty
          v-else
          image-size="88"
          description="还没有评论，快来抢沙发～"
        />
      </section>

      <div class="comment-bar">
        <input
          v-model="commentText"
          class="comment-input"
          type="text"
          placeholder="写评论…"
          @keyup.enter="sendComment"
        />
        <button
          v-if="commentText.trim()"
          class="send-btn"
          type="button"
          @click="sendComment"
        >
          发送
        </button>

        <span
          class="bar-icon"
          :class="{ active: articleStore.isLiked(article.id) }"
          @click="articleStore.toggleLike(article.id)"
        >
          <van-icon
            :name="articleStore.isLiked(article.id) ? 'good-job' : 'good-job-o'"
          />
          <em>{{ articleStore.displayLikes(article) }}</em>
        </span>

        <span
          class="bar-icon"
          :class="{ faved: articleStore.isFavorite(article.id) }"
          @click="articleStore.toggleFavorite(article.id)"
        >
          <van-icon
            :name="articleStore.isFavorite(article.id) ? 'star' : 'star-o'"
          />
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
  padding-bottom: calc(76px + env(safe-area-inset-bottom));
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
  white-space: pre-wrap;
}

.comments {
  padding: 6px 18px 24px;
  border-top: 8px solid #f5f6f8;
}

.comments-title {
  margin: 18px 0 4px;
  font-size: 16px;
  font-weight: 700;
  color: #1f2329;
}

.comments-title .count {
  color: #9aa0aa;
  font-size: 14px;
  font-weight: 500;
}

.comment-item {
  display: flex;
  gap: 10px;
  padding: 14px 0;
  border-bottom: 1px solid #f5f6f7;
}

.comment-avatar {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fff1e6;
  color: #ff7a1a;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 700;
}

.comment-body {
  flex: 1;
  min-width: 0;
}

.comment-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.comment-author {
  font-size: 13px;
  font-weight: 600;
  color: #4b5563;
}

.comment-time {
  font-size: 11px;
  color: #b6bac2;
}

.comment-content {
  margin: 6px 0 0;
  font-size: 14.5px;
  line-height: 1.7;
  color: #374151;
  white-space: pre-wrap;
  word-break: break-word;
}

.comment-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 10px;
  height: calc(58px + env(safe-area-inset-bottom));
  padding: 8px 14px;
  padding-bottom: calc(8px + env(safe-area-inset-bottom));
  background: #fff;
  border-top: 1px solid #f0f1f3;
}

.comment-input {
  flex: 1;
  min-width: 0;
  height: 38px;
  border: none;
  outline: none;
  border-radius: 19px;
  background: #f2f3f5;
  padding: 0 16px;
  font-size: 14px;
  color: #1f2329;
}

.comment-input::placeholder {
  color: #b0b5bd;
}

.send-btn {
  flex-shrink: 0;
  height: 34px;
  padding: 0 16px;
  border: none;
  border-radius: 17px;
  background: #ff7a1a;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.bar-icon {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: #6b7280;
  font-style: normal;
  cursor: pointer;
}

.bar-icon em {
  font-style: normal;
  font-size: 13px;
}

.bar-icon.active {
  color: #ff7a1a;
}

.bar-icon.faved {
  color: #ffb400;
}
</style>
