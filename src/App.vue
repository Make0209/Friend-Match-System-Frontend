<script setup lang="ts">
import BasicLayout from "./layouts/BasicLayout.vue";
import { isLogin } from "./store/login.ts";
</script>

<template>
  <!-- 已登录：显示布局 + 子路由 -->
  <BasicLayout v-if="isLogin === true" />
  <!-- 未登录：只显示路由出口（登录页/注册页） -->
  <router-view v-else/>
</template>

