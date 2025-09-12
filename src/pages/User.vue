<script setup lang="ts">

import {useRouter} from "vue-router";

const user = {
  id: 1, // 主键，自增，一般是可选的
  username: 'kefan', // 用户昵称
  userAccount: '1489512614', // 账号
  avatarUrl: 'src/assets/p2915942528.webp', // 用户头像，可为空
  gender: '男', // 性别（0：女，1：男等）
  email: '1489512614@qq.com', // 邮箱
  phone: '123456789', // 电话
  createTime: new Date(), // 创建时间，Date 通常以字符串形式从后端传递
  profile:'这个人什么都没有说',
  tags: ["大一", "大二", "Java"]
}

const router = useRouter()
const toEdit = (key: string, keyName: string, currentValue: string) => {
  router.push({
    path: '/edit',
    query: {
      key: key,
      keyName: keyName,
      currentValue: currentValue,
    }
  })
}

</script>

<template>
  <van-cell-group inset>
    <div class="user-info">
      <img :src="user.avatarUrl" alt="用户头像" class="avatar">
      <p style="font-size: 15px;color: gray">{{user.profile}}</p>
    </div>
    <van-cell title="昵称" value="内容" is-link @click="toEdit('username','昵称' ,user.username)">
      <template #value>
        {{ user.username }}
      </template>
    </van-cell>
    <van-cell title="账号" value="内容" is-link @click="toEdit('userAccount','账号' ,user.userAccount)">
      <template #value>
        {{ user.userAccount }}
      </template>
    </van-cell>

    <van-cell title="性别" value="内容" is-link @click="toEdit('gender','性别' ,user.gender)">
      <template #value>
        {{ user.gender }}
      </template>
    </van-cell>
    <van-cell title="邮箱" value="内容" is-link @click="toEdit('email','邮箱' ,user.email)">
      <template #value>
        {{ user.email }}
      </template>
    </van-cell>
    <van-cell title="注册时间" value="内容" is-link>
      <template #value>
        {{ user.createTime.toLocaleDateString() }}
      </template>
    </van-cell>
    <van-cell title="标签" label="个人标签">
      <template #label>
        <van-space wrap size="10px">
          <van-tag type='primary' v-for="(tag, index) in user.tags" :key="index" size="large">
            {{ tag }}
          </van-tag>
        </van-space>
      </template>
    </van-cell>
  </van-cell-group>
</template>

<style scoped>

.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #4a90e2;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s ease;
}

.user-info {
  text-align: center;
  padding: 20px;
}

.avatar:hover {
  transform: scale(1.05);
}
</style>