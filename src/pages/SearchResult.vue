<script setup lang="ts">


import {useRoute} from "vue-router";
import {onMounted, ref} from "vue";
import myAxios from "../plugins/MyAxios.ts";
import {showToast} from "vant";
import type {UserType} from "../model/user";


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
  <van-swipe-cell>
    <van-card v-for="user in userList"
              :desc="user.profile"
              :title="user.username"
              class="goods-card"
              :thumb="user.avatarUrl || 'src/assets/p2915942528.webp'"
    >
      <template #tags>
        <van-space wrap size="8px" style="margin-top: 11px;margin-left: 3px">
          <van-tag type='primary' v-for="(tag, index) in user.tags" :key="index" size="large">
            {{ tag }}
          </van-tag>
        </van-space>
      </template>
    </van-card>
    <template #right>
      <van-button square text="删除" type="danger" class="delete-button"/>
    </template>
  </van-swipe-cell>
  <van-empty description="搜索不到用户" v-if="userList.length === 0" image-size="300"/>

</template>

<style scoped>

.goods-card {
  margin: 10px;
  background-color: rgba(171, 179, 183, 0.34);
  border-radius: 10px;
}

.delete-button {
  height: 100%;
  border-radius: 10px;
  width: 87%;
}

.goods-card :deep(.van-card__title) {
  font-size: 20px;
  font-weight: bold;
  margin-top: 3px;
  margin-left: 5px;
}

.goods-card :deep(.van-card__desc) {
  font-size: 14px;
  margin-top: 10px;
  margin-left: 5px;
}
</style>