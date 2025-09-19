<script setup lang="ts">
import {useRouter} from "vue-router";

// 添加类型声明
const router = useRouter();
const onClickLeft = () => {
  router.back();
};
const onClickRight = () => {
  router.push('/search');
};

</script>

<template>
  <div id="container" style="margin-top: 45px">
    <van-nav-bar
        title="标题"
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

<style scoped>


</style>