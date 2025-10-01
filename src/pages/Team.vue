<script setup lang="ts">
import {reactive, ref, watch, onMounted, onUnmounted} from "vue";
import {showToast} from 'vant';
import myAxios from "../plugins/MyAxios.ts";
import {useRouter} from "vue-router";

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
const router = useRouter();

// 查看队伍详情
// 查看队伍详情
// 查看队伍详情
const viewTeamDetail = (teamId: number) => {
  router.push(`/team/detail/${teamId}`);
};
// 记录每个队伍按钮的加载状态
const btnLoadingMap = reactive<Record<number, boolean>>({});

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

// 创建队伍相关
const showCreatePopup = ref(false);
const createTeamForm = reactive({
  name: '',
  description: '',
  maxNum: 5,
  status: 0,
  password: '',
  expireTime: ''
});
const createLoading = ref(false);

// 日历选择器
const showCalendar = ref(false);

// 确认选择日期
const onCalendarConfirm = (value: Date) => {
  createTeamForm.expireTime = formatDateTimeForBackend(value);
  showCalendar.value = false;
};

// 格式化日期时间为后端需要的格式（设置为当天23:59:59）
const formatDateTimeForBackend = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T23:59:59`;
};

// 格式化日期用于显示
const formatDateForDisplay = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
};

// 打开创建队伍弹窗
const openCreatePopup = () => {
  // 重置表单
  createTeamForm.name = '';
  createTeamForm.description = '';
  createTeamForm.maxNum = 5;
  createTeamForm.status = 0;
  createTeamForm.password = '';
  createTeamForm.expireTime = '';
  showCreatePopup.value = true;
};

// 创建队伍
const createTeam = async () => {
  // 表单验证
  if (!createTeamForm.name.trim()) {
    showToast('请输入队伍名称');
    return;
  }
  if (createTeamForm.name.length > 20) {
    showToast('队伍名称不能超过20个字符');
    return;
  }
  if (createTeamForm.description && createTeamForm.description.length > 512) {
    showToast('队伍描述不能超过512个字符');
    return;
  }
  if (!createTeamForm.maxNum || createTeamForm.maxNum < 1) {
    showToast('请输入有效的最大人数');
    return;
  }
  if (createTeamForm.maxNum > 20) {
    showToast('队伍人数上限为20');
    return;
  }
  if (createTeamForm.status === 1) {
    if (!createTeamForm.password || !/^\d{6}$/.test(createTeamForm.password)) {
      showToast('私有队伍密码必须为6位数字');
      return;
    }
  }
  if (createTeamForm.status === 0 && createTeamForm.password) {
    showToast('公开队伍不能设置密码');
    return;
  }
  if (!createTeamForm.expireTime) {
    showToast('请选择过期时间');
    return;
  }

  // 检查过期时间是否晚于当前时间
  const expireDate = new Date(createTeamForm.expireTime);
  if (expireDate <= new Date()) {
    showToast('过期时间必须晚于当前时间');
    return;
  }

  createLoading.value = true;
  try {
    const res = await myAxios.post('/team/add', createTeamForm);
    if (res.data.code === 0) {
      showToast('创建成功');
      showCreatePopup.value = false;
      getTeamList();
    } else {
      showToast(res.data.description || res.data.message || '创建失败');
    }
  } catch (error) {
    showToast('网络错误');
    console.error(error);
  } finally {
    createLoading.value = false;
  }
};

// 打开密码弹窗
const showPopup = () => {
  password.value = '';
  showPwdPopup.value = true;
};

const joinTeam = (status: number, teamId: number) => {
  // 先找到队伍对象
  const team = teamList.value.find(t => t.id === teamId);
  if (!team) {
    showToast('队伍不存在');
    return;
  }

  // 先判断当前用户是否已加入
  const currentUserId = 1; // TODO: 替换成实际当前用户ID
  if (team.userVOList?.some(user => user.id === currentUserId)) {
    showToast('您已加入该队伍，无法重复加入');
    return;
  }

  if (status === 0) {
    btnLoadingMap[teamId] = true;
    joinRequest.value = { teamId };
    myAxios.post('/team/join', joinRequest.value)
        .then(res => {
          if (res.data.code === 0) {
            showToast('加入成功');
            getTeamList();
          } else {
            showToast(res.data.description || res.data.message || '加入失败');
          }
        })
        .catch(() => {
          showToast('网络错误');
        })
        .finally(() => {
          btnLoadingMap[teamId] = false;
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
    btnLoadingMap[joinRequest.value.teamId] = true;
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
  } finally {
    btnLoadingMap[joinRequest.value.teamId] = false;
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
    {deep: true}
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
    <!-- 浮动气泡 - 点击打开创建队伍弹窗 -->
    <van-floating-bubble
        v-model:offset="state.offset"
        axis="y"
        icon="plus"
        :gap="21"
        magnetic="x"
        @click="openCreatePopup"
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

        <van-cell title="创建时间" :value="formatDate(team.createTime)"/>
        <van-cell title="过期时间" :value="formatDate(team.expireTime)" v-if="team.expireTime"/>

        <van-cell>
          <template #default>
            <div class="action-buttons">
              <van-button
                  type="primary"
                  size="small"
                  round
                  :loading="btnLoadingMap[team.id] || false"
                  @click="joinTeam(team.status, team.id)"
              >
                加入队伍
              </van-button>

              <van-button
                  type="default"
                  size="small"
                  round
                  plain
                  @click="viewTeamDetail(team.id)"
              >
                查看详情
              </van-button>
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
            :loading="btnLoadingMap[joinRequest.teamId] || false"
            @click="confirmJoinWithPwd"
        >
          确认
        </van-button>
      </div>
    </van-popup>

    <!-- 创建队伍弹窗 -->
    <van-popup
        v-model:show="showCreatePopup"
        round
        position="bottom"
        :style="{ height: '80%', paddingTop: '20px' }"
    >
      <div class="create-team-header">
        <span class="create-team-title">创建队伍</span>
        <van-icon name="cross" size="20" @click="showCreatePopup = false" />
      </div>

      <div class="create-team-form">
        <van-form>
          <van-cell-group inset>
            <van-field
                v-model="createTeamForm.name"
                label="队伍名称"
                placeholder="请输入队伍名称（最多20字）"
                maxlength="20"
                show-word-limit
                required
                :rules="[{ required: true, message: '请输入队伍名称' }]"
            />

            <van-field
                v-model="createTeamForm.description"
                label="队伍描述"
                type="textarea"
                placeholder="请输入队伍描述（最多512字）"
                maxlength="512"
                rows="3"
                show-word-limit
                autosize
            />

            <van-field
                v-model.number="createTeamForm.maxNum"
                label="最大人数"
                type="digit"
                placeholder="请输入最大人数（1-20）"
                required
                :rules="[{ required: true, message: '请输入最大人数' }]"
            />

            <van-field name="radio" label="队伍类型" required>
              <template #input>
                <van-radio-group v-model="createTeamForm.status" direction="horizontal">
                  <van-radio :name="0">公开</van-radio>
                  <van-radio :name="1">私有</van-radio>
                </van-radio-group>
              </template>
            </van-field>

            <van-field
                v-if="createTeamForm.status === 1"
                v-model="createTeamForm.password"
                label="队伍密码"
                type="tel"
                placeholder="请输入6位数字密码"
                maxlength="6"
                inputmode="numeric"
                required
                :rules="[{ required: true, message: '请输入6位数字密码' }]"
            />

            <van-field
                v-model="createTeamForm.expireTime"
                label="过期时间"
                placeholder="选择过期时间"
                readonly
                required
                :rules="[{ required: true, message: '请选择过期时间' }]"
                @click="showCalendar = true"
            >
              <template #input>
                <div>{{ formatDateForDisplay(createTeamForm.expireTime) || '请选择过期时间' }}</div>
              </template>
            </van-field>
          </van-cell-group>
        </van-form>
      </div>

      <div class="create-team-footer">
        <van-button
            size="large"
            round
            plain
            type="default"
            style="flex: 1;"
            @click="showCreatePopup = false"
        >
          取消
        </van-button>
        <van-button
            size="large"
            round
            type="primary"
            style="flex: 1;"
            :loading="createLoading"
            @click="createTeam"
        >
          创建
        </van-button>
      </div>
    </van-popup>

    <!-- 日历选择器 -->
    <van-calendar
        v-model:show="showCalendar"
        :min-date="new Date()"
        @confirm="onCalendarConfirm"
    />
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

/* 创建队伍弹窗样式 */
.create-team-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #ebedf0;
}

.create-team-title {
  font-size: 20px;
  font-weight: 600;
  color: #323233;
}

.create-team-form {
  padding: 20px 0;
  overflow-y: auto;
  max-height: calc(80vh - 160px);
}

.create-team-form :deep(.van-cell) {
  padding: 14px 16px;
  font-size: 15px;
}

.create-team-form :deep(.van-field__label) {
  width: 90px;
  font-size: 15px;
  color: #323233;
}

.create-team-form :deep(.van-field__control) {
  font-size: 15px;
}

.create-team-form :deep(.van-field__control::placeholder) {
  font-size: 14px;
}

.create-team-form :deep(.van-radio) {
  margin-right: 20px;
}

.create-team-form :deep(.van-radio__label) {
  font-size: 15px;
  margin-left: 8px;
}

.create-team-footer {
  display: flex;
  gap: 16px;
  padding: 20px 24px;
  border-top: 1px solid #ebedf0;
  background-color: #fff;
}

.create-team-footer .van-button {
  height: 48px;
  font-size: 16px;
  font-weight: 500;
}
</style>