<script setup lang="ts">
import {onMounted} from "vue";
import myAxios from "./plugins/MyAxios.ts";
import {showToast} from "vant";
import {useRouter} from "vue-router";
import BasicLayout from "./layouts/BasicLayout.vue";
import {isLogin} from "./store/login.ts";

const router = useRouter();


onMounted(async () => {
  try {
    const response = await myAxios.get('/user/islogin')
    // showToast("请求成功！");
    if (response.data.code !== 40100 && response.data.data === true) {
      console.log(response);
      isLogin.value = true;
      // 如果已登录且当前在登录页面，跳转到首页
      if (router.currentRoute.value.path === '/login' || router.currentRoute.value.path === '/register') {
        await router.replace('/');
      }
    } else {
      // 未登录，跳转到登录页
      await router.push('/login');
    }
  } catch (error) {
    showToast("请求失败！");
    // 请求失败，跳转到登录页
    await router.push('/login');
  }
});
</script>

<template>
    <!-- 已登录：显示布局 + 子路由 -->
    <BasicLayout v-if="isLogin === true" />
    <!-- 未登录：只显示路由出口（登录页/注册页） -->
    <router-view v-else/>
</template>


<style scoped>
.my-toast {
  bottom: 10px !important;  /* 调整到更低的位置 */
}

</style>