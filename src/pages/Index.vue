<script setup lang="ts">
import {onMounted, ref} from "vue";
import type {UserType} from "../model/user";
import myAxios from "../plugins/MyAxios.ts";
import {showToast} from "vant";
import UserCard from "../components/UserCard.vue";

const userList = ref<UserType[]>([]);

onMounted(async () => {
  try {
    const response = await myAxios.get('/user/recommend', {
      params: {
        current: 1,
        size: 10
      }
    })
    // console.log(response);
    showToast("请求成功！");

    if (response.data?.data) {
      userList.value = response.data?.data;
      userList.value.forEach(user => {
        user.tags = JSON.parse(user.tags);
      });
    }
  } catch (error) {
    // console.log(error);
    showToast("请求失败！");
  }
});
</script>

<template>
  <UserCard :user-list="userList"/>
  <van-empty description="暂无推荐" v-if="userList.length === 0" image-size="300"/>
</template>

<style scoped>

</style>