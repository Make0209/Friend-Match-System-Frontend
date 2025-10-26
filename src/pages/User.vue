<script setup lang="ts">
import {useRouter} from "vue-router";
import {computed, onMounted, ref} from "vue";
import myAxios from "../plugins/MyAxios.ts";
import {showToast, showConfirmDialog} from 'vant';
import {clearAuth, getUserInfo} from "../utils/auth.ts";
import {isLogin} from "../store/login.ts";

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
  try {
    // 优先从 localStorage 获取用户信息（避免重复请求）
    const cachedUser = getUserInfo();
    if (cachedUser) {
      currentUser.value = cachedUser;
    }

    // 再从后端获取最新数据
    const res = await myAxios.get("/user/current");
    if (res.data?.code === 0) {
      currentUser.value = res.data.data;
    }
  } catch (error) {
    console.error("获取用户信息失败:", error);
  }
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
    // 弹出确认对话框
    await showConfirmDialog({
      title: '确认注销',
      message: '确定要退出登录吗？',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    });

    logoutLoading.value = true;

    // 调用后端注销接口
    try {
      const res = await myAxios.post("/user/outLogin");
      if (res.data?.code === 0) {
        // 后端注销成功
        handleLogoutSuccess();
      } else {
        showToast({
          message: res.data?.message || res.data?.description || "注销失败",
          position: 'top'
        });
      }
    } catch (error: any) {
      // 即使后端请求失败，也要清除本地 token
      console.error("注销请求失败:", error);

      // 如果是 401 错误，说明 token 已失效，直接清除本地数据
      if (error.response?.status === 401 || error.response?.data?.code === 40100) {
        handleLogoutSuccess();
      } else {
        showToast({
          message: "网络错误，但已清除本地登录信息",
          position: 'top'
        });
        handleLogoutSuccess();
      }
    }
  } catch (error) {
    // 用户取消注销
    console.log("用户取消注销");
  } finally {
    logoutLoading.value = false;
  }
};

// 处理注销成功的逻辑
const handleLogoutSuccess = () => {
  // 1. 清除本地 token 和用户信息
  clearAuth();

  // 2. 更新登录状态
  isLogin.value = false;

  // 3. 提示用户
  showToast({
    message: '已退出登录',
    position: 'top'
  });

  // 4. 跳转到登录页
  setTimeout(() => {
    router.replace('/login');
  }, 500);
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
          :disabled="logoutLoading"
          @click="logout"
          icon="replay"
      >
        {{ logoutLoading ? '注销中...' : '注销登录' }}
      </van-button>
    </div>
  </div>
</template>

<style scoped>
.user-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 20px;
}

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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.user-info p {
  margin-top: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
}

.avatar:hover {
  transform: scale(1.05);
}

.action-area {
  margin: 24px 16px;
}

:deep(.van-button--danger) {
  height: 50px;
  font-size: 16px;
  font-weight: 500;
}
</style>