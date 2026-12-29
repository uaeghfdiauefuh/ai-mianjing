<script setup lang="ts"></script>

<template>
  <router-view />
</template>

<style>
:root {
  /* 品牌主色：参考设计稿的橙色 */
  --van-primary-color: #ff7a1a;
  --van-tabbar-item-active-color: #ff7a1a;
  --van-nav-bar-icon-color: #1f2329;
  --van-button-primary-background: #ff7a1a;
  --van-button-primary-border-color: #ff7a1a;
}

html,
body,
#app {
  margin: 0;
  padding: 0;
  min-height: 100%;
}

body {
  background: #f5f6f8;
  color: #1f2329;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  -webkit-font-smoothing: antialiased;
}
</style>
