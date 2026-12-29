<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showFailToast, showSuccessToast } from 'vant'
import { userStore } from '@/stores/user'
import { ApiError } from '@/utils/request'

const router = useRouter()
const route = useRoute()

const form = ref({ username: '', password: '' })
const submitting = ref(false)

async function onSubmit() {
  const username = form.value.username.trim()
  const { password } = form.value

  submitting.value = true
  try {
    await userStore.login(username, password)
    showSuccessToast('登录成功')
    const redirect = (route.query.redirect as string) || '/home'
    router.replace(redirect)
  } catch (err) {
    showFailToast(err instanceof ApiError ? err.message : '登录失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

function goRegister() {
  router.push('/register')
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-header">
      <h1>AI 面经</h1>
      <p>登录后查看你的面经与收藏</p>
    </div>

    <van-form class="auth-form" @submit="onSubmit">
      <van-cell-group inset>
        <van-field
          v-model="form.username"
          name="username"
          label="用户名"
          placeholder="请输入用户名"
          clearable
          :rules="[{ required: true, message: '请输入用户名' }]"
        />
        <van-field
          v-model="form.password"
          type="password"
          name="password"
          label="密码"
          placeholder="请输入密码"
          clearable
          :rules="[{ required: true, message: '请输入密码' }]"
        />
      </van-cell-group>

      <div class="auth-actions">
        <van-button
          round
          block
          type="primary"
          native-type="submit"
          :loading="submitting"
        >
          登录
        </van-button>
        <van-button plain block type="primary" class="switch-btn" @click="goRegister">
          没有账号？去注册
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fff1e6 0%, #f7f8fa 240px);
  padding-top: 56px;
  box-sizing: border-box;
}

.auth-header {
  text-align: center;
  margin-bottom: 28px;
}

.auth-header h1 {
  margin: 0;
  font-size: 30px;
  color: #ff7a1a;
}

.auth-header p {
  margin: 8px 0 0;
  color: #646566;
  font-size: 14px;
}

.auth-actions {
  margin: 24px 16px 0;
}

.switch-btn {
  margin-top: 12px;
}
</style>
