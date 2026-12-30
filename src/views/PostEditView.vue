<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showSuccessToast, showToast } from 'vant'
import { articleStore } from '@/stores/article'
import { userStore } from '@/stores/user'

const router = useRouter()
const showCategoryPicker = ref(false)

const categoryOptions = [
  '前端开发',
  '后端开发',
  'Java 开发',
  '客户端开发',
  '算法 / AI',
  '测试开发',
  '数据开发',
  '产品经理',
].map((item) => ({ text: item, value: item }))

const form = reactive({
  title: '',
  company: '',
  category: '',
  summary: '',
  content: '',
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function onCategoryConfirm({ selectedValues }: any) {
  form.category = String(selectedValues?.[0] ?? '')
  showCategoryPicker.value = false
}

function submit() {
  if (!form.title.trim()) {
    showToast('请填写标题')
    return
  }
  if (!form.company.trim()) {
    showToast('请填写公司名称')
    return
  }
  if (!form.category) {
    showToast('请选择岗位方向')
    return
  }
  if (form.content.trim().length < 10) {
    showToast('正文至少填写 10 个字')
    return
  }

  const author = userStore.user?.username || '匿名用户'
  const post = articleStore.addPost({ ...form }, author)

  showSuccessToast('发布成功')
  router.replace(`/article/${post.id}`)
}
</script>

<template>
  <div class="post-edit">
    <van-nav-bar
      title="发布面经"
      left-arrow
      fixed
      placeholder
      @click-left="router.back()"
    >
      <template #right>
        <span class="publish-btn" @click="submit">发布</span>
      </template>
    </van-nav-bar>

    <van-cell-group inset class="form-group">
      <van-field
        v-model="form.title"
        label="标题"
        label-class="field-label"
        placeholder="一句话概括你的面经"
        maxlength="50"
        show-word-limit
      />
      <van-field
        v-model="form.company"
        label="公司"
        label-class="field-label"
        placeholder="如：字节跳动"
        maxlength="20"
      />
      <van-field
        v-model="form.category"
        label="岗位方向"
        label-class="field-label"
        placeholder="请选择"
        readonly
        is-link
        @click="showCategoryPicker = true"
      />
    </van-cell-group>

    <van-cell-group inset class="form-group">
      <van-field
        v-model="form.summary"
        label="摘要"
        label-class="field-label"
        type="textarea"
        rows="2"
        autosize
        maxlength="120"
        show-word-limit
        placeholder="一句话介绍亮点（可选，留空将自动截取正文）"
      />
    </van-cell-group>

    <van-cell-group inset class="form-group">
      <van-field
        v-model="form.content"
        label="正文"
        label-class="field-label"
        type="textarea"
        rows="10"
        autosize
        maxlength="5000"
        show-word-limit
        placeholder="记录面试流程、真题与复盘，换行即可分段……"
      />
    </van-cell-group>

    <p class="local-tip">发布的帖子与评论保存在当前浏览器中，仅用于功能演示。</p>

    <van-popup v-model:show="showCategoryPicker" position="bottom" round>
      <van-picker
        :columns="categoryOptions"
        title="选择岗位方向"
        @confirm="onCategoryConfirm"
        @cancel="showCategoryPicker = false"
      />
    </van-popup>
  </div>
</template>

<style scoped>
.post-edit {
  min-height: 100vh;
  background: #f5f6f8;
  padding-bottom: 32px;
}

.publish-btn {
  font-size: 15px;
  font-weight: 700;
  color: #ff7a1a;
  cursor: pointer;
}

.form-group {
  margin-top: 14px;
  border-radius: 14px;
  overflow: hidden;
}

:deep(.field-label) {
  color: #1f2329;
  font-weight: 600;
}

.local-tip {
  margin: 18px 24px 0;
  font-size: 12px;
  line-height: 1.7;
  color: #b0b5bd;
  text-align: center;
}
</style>
