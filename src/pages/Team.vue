<script setup lang="ts">
import { reactive, ref, watch, onMounted, onUnmounted } from "vue";
import { showToast } from 'vant';
import myAxios from "../plugins/MyAxios.ts";

const TABBAR_HEIGHT = 50;
const BUBBLE_SIZE = 48;
const GAP = 21;
const SAFE_MARGIN = 10;
const teamList = ref<TeamUserVO[]>([]);
const loading = ref(false);
const joinRequest = ref<JoinTeamRequest>({
  teamId: 0,
  password: ''
})

// 定义类型
interface UserVO {
  id: number;
  username: string;
  avatarUrl: string;
  gender: number;
}

interface TeamUserVO {
  id: number;
  name: string;
  description: string;
  maxNum: number;
  userId: number;
  status: number;
  createTime: string;
  expireTime: string;
  userVOList: UserVO[];
}

interface JoinTeamRequest {
  teamId: number;
  password?: string;
}


// 弹窗 & 密码
const showPwdPopup = ref(false);
const password = ref('');

// 打开密码弹窗
const showPopup = () => {
  password.value = '';
  showPwdPopup.value = true;
};

// 加入队伍（status=0 直接加入，status=1 弹窗输入密码）
const joinTeam = (status: number, teamId: number) => {
  if (status === 0) {
    joinRequest.value = { teamId };
    myAxios.post('/team/join', joinRequest.value)
        .then(res => {
          if (res.data.code === 0) {
            showToast('加入成功');
            getTeamList();
          } else {
            // 优先展示 description，其次 message，最后兜底"加入失败"
            showToast(res.data.description || res.data.message || '加入失败');
          }
        })
        .catch(() => {
          showToast('网络错误');
        });

  } else {
    // 私有队伍：先记录 teamId，然后弹窗要求输入密码
    joinRequest.value = { teamId };
    showPopup();
  }
};

// 确认带密码加入
const confirmJoinWithPwd = async () => {
  if (!/^\d{6}$/.test(password.value)) {
    showToast('请输入6位数字密码');
    return;
  }
  joinRequest.value.password = password.value;
  try {
    const res = await myAxios.post('/team/join', joinRequest.value);
    if (res.data.code === 0) {
      showToast('加入成功');
      showPwdPopup.value = false;
      getTeamList();
    } else {
      showToast(res.data.description || res.data.message || '加入失败');
    }

  } catch (e) {
    showToast('网络错误');
  }
};



// 获取队伍列表
const getTeamList = async () => {
  loading.value = true;
  try {
    const res = await myAxios.get('/team/list');
    if (res.data.code === 0) {
      teamList.value = res.data.data || [];
    } else {
      showToast('获取队伍列表失败');
    }
  } catch (error) {
    showToast('网络错误');
    console.error(error);
  } finally {
    loading.value = false;
  }
};

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

// 获取队伍状态文本
const getStatusText = (status: number) => {
  return status === 0 ? '公开' : '私有';
};

// 计算初始位置 - 在 tabbar 上方
const getInitialPosition = () => ({
  x: window.innerWidth - BUBBLE_SIZE - GAP - 20,
  y: window.innerHeight - TABBAR_HEIGHT - BUBBLE_SIZE - SAFE_MARGIN - 20
});

const state = reactive({
  offset: getInitialPosition()
});

// 动态计算限制范围
const getLimit = () => ({
  xMin: GAP,
  xMax: window.innerWidth - BUBBLE_SIZE - GAP,
  yMin: GAP + 45,
  yMax: window.innerHeight - TABBAR_HEIGHT - BUBBLE_SIZE - SAFE_MARGIN
});

// 限制位置的函数
const limitPosition = () => {
  const limit = getLimit();
  state.offset.x = Math.max(limit.xMin, Math.min(state.offset.x, limit.xMax));
  state.offset.y = Math.max(limit.yMin, Math.min(state.offset.y, limit.yMax));
};

// 监听位置变化
watch(
    () => state.offset,
    () => {
      limitPosition();
    },
    { deep: true }
);

// 监听窗口大小变化
const handleResize = () => {
  limitPosition();
};

onMounted(() => {
  window.addEventListener('resize', handleResize);
  limitPosition();
  getTeamList();
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});
</script>

<template>
  <div class="team-page">
    <van-floating-bubble
        v-model:offset="state.offset"
        axis="y"
        icon="plus"
        :gap="21"
        magnetic="x"
    />

    <van-pull-refresh v-model="loading" @refresh="getTeamList">
      <van-cell-group inset v-for="team in teamList" :key="team.id" class="team-card">
        <van-cell :title="team.name" :label="team.description">
          <template #value>
            <van-tag :type="team.status === 0 ? 'primary' : 'warning'" size="medium">
              {{ getStatusText(team.status) }}
            </van-tag>
          </template>
        </van-cell>

        <van-cell title="队伍人数">
          <template #value>
            <div class="team-info">
              <span>{{ team.userVOList?.length || 0 }}/{{ team.maxNum }}</span>
            </div>
          </template>
        </van-cell>

        <van-cell title="成员列表" v-if="team.userVOList && team.userVOList.length > 0">
          <template #value>
            <div class="member-avatars">
              <img
                  v-for="user in team.userVOList.slice(0, 5)"
                  :key="user.id"
                  :src="user.avatarUrl || 'src/assets/p2915942528.webp'"
                  :alt="user.username"
                  class="avatar"
                  :title="user.username"
              />
              <div v-if="team.userVOList.length > 5" class="more-count">
                +{{ team.userVOList.length - 5 }}
              </div>
            </div>
          </template>
        </van-cell>

        <van-cell title="创建时间" :value="formatDate(team.createTime)" />
        <van-cell title="过期时间" :value="formatDate(team.expireTime)" v-if="team.expireTime" />

        <van-cell>
          <template #default>
            <div class="action-buttons">
              <van-button type="primary" size="small" round @click="joinTeam(team.status, team.id)">加入队伍</van-button>
              <van-button type="default" size="small" round plain>查看详情</van-button>
            </div>
          </template>
        </van-cell>
      </van-cell-group>

      <van-empty
          v-if="!loading && teamList.length === 0"
          description="暂无队伍"
          image="search"
      />
    </van-pull-refresh>
    <!-- 私有队伍密码弹窗 -->
    <van-popup
        v-model:show="showPwdPopup"
        round
        closeable
        position="center"
        :style="{ width: '80%', padding: '24px', borderRadius: '12px' }"
    >
      <div style="text-align: center; margin-bottom: 20px; font-size: 20px; font-weight: 600;">
        输入队伍密码
      </div>

      <van-cell-group inset>
        <van-field
            v-model="password"
            placeholder="请输入6位数字密码"
            type="tel"
            maxlength="6"
            inputmode="numeric"
            clearable
            style="height: 30px; font-size: 16px; border-radius: 12px; padding: 0 12px;"
        />
      </van-cell-group>

      <div style="margin-top: 24px; display: flex; justify-content: flex-end; gap: 12px;">
        <van-button
            size="normal"
            round
            plain
            type="default"
            style="flex: 1; height: 44px; font-size: 14px;"
            @click="showPwdPopup = false"
        >
          取消
        </van-button>
        <van-button
            size="normal"
            round
            type="primary"
            style="flex: 1; height: 44px; font-size: 14px;"
            @click="confirmJoinWithPwd"
        >
          确认
        </van-button>
      </div>
    </van-popup>


  </div>
</template>

<style scoped>
.team-page {
  padding: 10px 0;
  min-height: calc(100vh - 95px);
  background-color: #f7f8fa;
}

.team-card {
  margin-bottom: 12px;
  border-radius: 12px;
  overflow: hidden;
}

.team-card :deep(.van-cell) {
  padding: 12px 16px;
}

.team-card :deep(.van-cell:first-child .van-cell__title) {
  font-size: 16px;
  font-weight: bold;
  color: #323233;
}

.team-card :deep(.van-cell__label) {
  margin-top: 6px;
  color: #646566;
  font-size: 13px;
  line-height: 1.4;
}

.team-info {
  font-size: 14px;
  color: #969799;
}

.member-avatars {
  display: flex;
  align-items: center;
  gap: -8px;
  margin-left: auto;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid #fff;
  object-fit: cover;
  margin-left: -8px;
  transition: transform 0.2s;
}

.avatar:first-child {
  margin-left: 0;
}

.avatar:hover {
  transform: scale(1.15);
  z-index: 1;
}

.more-count {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #ebedf0;
  border: 2px solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #646566;
  margin-left: -8px;
}

.action-buttons {
  display: flex;
  gap: 10px;
  width: 100%;
  padding: 8px 0;
}

.action-buttons .van-button {
  flex: 1;
}

/* 下拉刷新样式 */
:deep(.van-pull-refresh) {
  min-height: calc(100vh - 95px);
}


</style>