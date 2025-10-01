<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from "vue-router"

const router = useRouter()
const route = useRoute()

// 定义页面标题映射
// const pageTitles: Record<string, string> = {
//   '/': '首页',
//   '/team': '队伍',
//   '/user': '个人中心',
//   '/search': '搜索',
//   '/edit': '编辑资料',
//   '/userlist': '用户列表',
//   '/team/detail/:id':'队伍详情'
// }

// 使用计算属性动态获取标题
const title = computed(() => route.meta.title || '默认标题')


const onClickLeft = () => {
  router.back()
}

const onClickRight = () => {
  router.push('/search')
}
</script>

<template>
  <div id="container" style="margin-top: 45px">
    <van-nav-bar
        :title="title"
        left-arrow
        @click-left="onClickLeft"
        @click-right="onClickRight"
        clickable
        fixed
    >
      <template #right>
        <van-icon name="search" size="18"/>
      </template>
    </van-nav-bar>

    <router-view/>
  </div>

  <div style="margin-top: 45px">
    <van-tabbar route fixed>
      <van-tabbar-item to="/" icon="home-o">主页</van-tabbar-item>
      <van-tabbar-item to="/team" icon="friends-o">队伍</van-tabbar-item>
      <van-tabbar-item to="/user" icon="user-o">个人</van-tabbar-item>
    </van-tabbar>
  </div>
</template>