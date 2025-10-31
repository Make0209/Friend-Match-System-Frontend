<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue';
import type { UserType } from '../model/user';
import myAxios from '../plugins/MyAxios.ts';
import { showToast } from 'vant';
import UserCard from '../components/UserCard.vue';

const userList = ref<UserType[]>([]);
const currentPage = ref(1);
const pageSize = 10;
const isLoading = ref(false);
const noMoreData = ref(false);

async function loadUsers(page = currentPage.value) {
  if (isLoading.value || noMoreData.value) return;
  isLoading.value = true;
  try {
    const response = await myAxios.get('/user/recommend', {
      params: { current: page, size: pageSize }
    });
    // 如果后端返回无新数据的标识
    if (response.data.code === 40000) {
      noMoreData.value = true;
      // 可选：显示顶部提示
      // showToast('没有更多数据');
      return;
    }
    if (response.data?.data) {
      const newData: UserType[] = response.data.data;
      // 解析 tags 字符串
      newData.forEach(user => user.tags = JSON.parse(user.tags));
      if (page === 1) {
        // 首次加载，直接赋值
        userList.value = newData;
      } else {
        // 追加新数据，保留已有数据
        userList.value = userList.value.concat(newData);
      }
    }
  } catch (error) {
    showToast('请求失败！');
  } finally {
    isLoading.value = false;
  }
}

function onScroll() {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const clientHeight = document.documentElement.clientHeight;
  const scrollHeight = document.documentElement.scrollHeight;
  if (scrollTop + clientHeight >= scrollHeight && !noMoreData.value) {
    currentPage.value++;
    loadUsers();
  }
}

onMounted(() => {
  // 首次加载第一页
  loadUsers();
  // 注册滚动事件
  window.addEventListener('scroll', onScroll);
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
});
</script>

<template>
  <!-- 用户卡片列表 -->
  <UserCard :user-list="userList" />
  <!-- 列表为空时展示提示 -->
  <van-empty description="暂无推荐" v-if="userList.length === 0" image-size="300" />

  <!-- 底部状态提示 -->
  <div v-if="isLoading" style="text-align:center; margin:10px 0;">
    <van-loading size="20" type="spinner" />
    <span>加载中...</span>
  </div>
  <div v-else-if="noMoreData" style="text-align:center; margin:10px 0;">
    没有更多数据了
  </div>
</template>
