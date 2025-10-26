<script setup lang="ts">


import {useRoute} from "vue-router";
import {onMounted, ref} from "vue";
import myAxios from "../plugins/MyAxios.ts";
import {showToast} from "vant";
import type {UserType} from "../model/user";
import UserCard from "../components/UserCard.vue";


const route = useRoute();

const searchValue = ref({
  tags: route.query.tags?.toString() || null,
  searchText: route.query.searchText
})

const userList = ref<UserType[]>([]);

onMounted(async () => {
  try {
    const response = await myAxios.get('/user/select/tags', {
      params: {
        tagNames: searchValue.value.tags
      }
    })
    // console.log(response);
    showToast("请求成功！");

    if (response.data?.data) {
      userList.value = response.data?.data;
      userList.value.forEach(user => {
        user.tags  = JSON.parse(user.tags);
      });
    }
  } catch (error) {
    // console.log(error);
    showToast("请求失败！");
  }
});

</script>

<template>
  <UserCard :user-list="userList" />
  <van-empty description="搜索不到用户" v-if="userList.length === 0" image-size="300"/>

</template>

<style scoped>

</style>