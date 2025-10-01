<script setup lang="ts">
import {useRouter} from "vue-router";
import {computed, onMounted, ref} from "vue";
import myAxios from "../plugins/MyAxios.ts";
import {showToast} from 'vant';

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

const currentUser = ref<any>({});

onMounted(async () => {
  const res = await myAxios.get("/user/current");
  currentUser.value = res.data?.data;
});

// Use computed property that reactively updates when currentUser changes
const user = computed(() => ({
  id: currentUser.value.id,
  username: currentUser.value.username,
  userAccount: currentUser.value.userAccount,
  avatarUrl: currentUser.value.avatarUrl,
  gender: currentUser.value.gender === 0 ? '男' : currentUser.value.gender === 1 ? '女' : '未知',
  email: currentUser.value.email,
  phone: currentUser.value.phone,
  createTime: currentUser.value.createTime,
  profile: currentUser.value.profile,
  tags: currentUser.value.tags ? JSON.parse(currentUser.value.tags) : []
}));

const logoutLoading = ref(false);

const logout = async () => {
  try {
    logoutLoading.value = true;
    const res = await myAxios.post("/user/outLogin");
    if (res.data?.code === 0) {
      showToast("注销成功");
      // 刷新页面，触发登录状态检查
      window.location.reload();
    } else {
      showToast(res.data?.description || "注销失败");
    }
  } catch (error) {
    console.error(error);
    showToast("网络错误");
  } finally {
    logoutLoading.value = false;
  }
};


</script>

<template>
  <div class="user-container">
    <van-cell-group inset>
      <div class="user-info">
        <img :src="user.avatarUrl || 'src/assets/vue.svg'" alt="用户头像" class="avatar">
        <p style="color: gray;">{{ user.profile }}</p>
      </div>
      <van-cell title="昵称" value="内容" is-link @click="toEdit('username','昵称', user.username)">
        <template #value>
          {{ user.username }}
        </template>
      </van-cell>
      <van-cell title="账号" value="内容">
        <template #value>
          {{ user.userAccount }}
        </template>
      </van-cell>
      <van-cell title="性别" value="内容" is-link @click="toEdit('gender','性别', user.gender)">
        <template #value>
          {{ user.gender }}
        </template>
      </van-cell>
      <van-cell title="邮箱" value="内容" is-link @click="toEdit('email','邮箱', user.email)">
        <template #value>
          {{ user.email }}
        </template>
      </van-cell>
      <van-cell title="注册时间" value="内容">
        <template #value>
          {{ user.createTime ? new Date(user.createTime).toLocaleDateString() : '加载中...' }}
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
    <!-- 注销按钮 -->
    <div class="action-area">
      <van-button
          type="danger"
          block
          round
          :loading="logoutLoading"
          @click="logout"
          icon="replay"
      >
        注销登录
      </van-button>

    </div>
  </div>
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

.action-area {
  margin: 24px 16px;
}

</style>