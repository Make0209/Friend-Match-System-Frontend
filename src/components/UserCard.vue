<script setup lang="ts">
import type {UserType} from "../model/user";

interface UserCardProps {
  userList: UserType[];
}
const props = defineProps<UserCardProps>();
</script>

<template>
  <van-swipe-cell v-for="user in props.userList">
    <van-card
              :desc="user.profile"
              :title="user.username"
              class="goods-card"
              :thumb="user.avatarUrl || 'src/assets/p2915942528.webp'"
    >
      <template #tags>
        <van-space wrap size="6.5px" style="margin-top: 11px;margin-left: 3px;">
          <van-tag type='primary' v-for="(tag, index) in user.tags" :key="index" size="medium" style="border-radius: 4px;">
            {{ tag }}
          </van-tag>
        </van-space>
      </template>
    </van-card>
    <template #right>
      <van-button square text="删除" type="danger" class="delete-button"/>
    </template>
  </van-swipe-cell>
</template>

<style scoped>
.goods-card {
  background-color: rgba(171, 179, 183, 0.34);
  border-radius: 10px;
  margin: 3px 10px 10px;
}

.delete-button {
  height: 100%;
  border-radius: 10px;
  width: 87%;
}

.goods-card :deep(.van-card__title) {
  font-size: 15px;
  font-weight: bold;
  margin-top: 3px;
  margin-left: 5px;
}

.goods-card :deep(.van-card__desc) {
  font-size: 14px;
  margin-top: 10px;
  margin-left: 5px;
}

/* 让 header 里的 thumb 和 content 垂直居中对齐 */
.goods-card :deep(.van-card__header) {
  display: flex;             /* 改成 flex 布局 */
  align-items: center;       /* 垂直居中 */
}

/* 头像容器大小可以自己调 */
.goods-card :deep(.van-card__thumb) {
  width: 80px;   /* 控制头像宽度 */
  height: 80px;  /* 控制头像高度 */
  flex-shrink: 0; /* 不要被压缩 */
}

/* 让图片自适应填满容器 */
.goods-card :deep(.van-card__thumb img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

</style>