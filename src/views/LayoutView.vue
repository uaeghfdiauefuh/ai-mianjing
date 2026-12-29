<template>
  <div class="layout">
    <div class="content">
      <router-view />
    </div>

    <van-tabbar route active-color="#ff7a1a" inactive-color="#7a808a">
      <van-tabbar-item replace to="/home" icon="notes-o">面经</van-tabbar-item>
      <van-tabbar-item replace to="/collect" icon="star-o">收藏</van-tabbar-item>
      <van-tabbar-item replace to="/like" icon="like-o">喜欢</van-tabbar-item>
      <van-tabbar-item replace to="/user" icon="manager-o">我的</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  background-color: #f5f6f8;
}

.content {
  padding-bottom: calc(56px + env(safe-area-inset-bottom));
}
</style>
