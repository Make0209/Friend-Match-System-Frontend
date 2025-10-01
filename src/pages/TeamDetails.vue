<script setup lang="ts">
import {computed, onMounted, ref} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {showConfirmDialog, showToast} from 'vant';
import myAxios from '../plugins/MyAxios.ts';

const route = useRoute();
const router = useRouter();

// 定义类型
interface UserVO {
  id: number;
  username: string;
  avatarUrl: string;
  gender: number;
}

interface TeamDetailVO {
  id: number;
  name: string;
  description: string;
  maxNum: number;
  userId: number; // 队长ID
  status: number;
  createTime: string;
  expireTime: string;
  userVOList: UserVO[];
}

const teamDetail = ref<TeamDetailVO | null>(null);
const currentUser = ref<any>({});
const loading = ref(false);
const deleteLoading = ref(false);

// 获取当前登录用户
const getCurrentUser = async () => {
  try {
    const res = await myAxios.get('/user/current');
    if (res.data?.code === 0) {
      currentUser.value = res.data.data;
    }
  } catch (error) {
    console.error('获取当前用户失败:', error);
  }
};

// 从队伍列表中获取队伍详情
const getTeamDetail = async () => {
  loading.value = true;
  try {
    const teamId = route.params.id;
    console.log('获取队伍ID:', teamId);

    // 调用队伍列表接口
    const res = await myAxios.get('/team/list');
    if (res.data?.code === 0) {
      const teamList = res.data.data || [];
      // 从列表中找到对应的队伍
      const team = teamList.find((t: TeamDetailVO) => t.id === Number(teamId));

      if (team) {
        teamDetail.value = team;
        console.log('成功获取队伍数据:', teamDetail.value);
      } else {
        showToast('未找到该队伍');
        setTimeout(() => {
          router.back();
        }, 1000);
      }
    } else {
      showToast('获取队伍信息失败');
      setTimeout(() => {
        router.back();
      }, 1000);
    }
  } catch (error) {
    console.error('获取队伍详情失败:', error);
    showToast('网络错误');
    setTimeout(() => {
      router.back();
    }, 1000);
  } finally {
    loading.value = false;
  }
};

// 判断当前用户是否是队长
const isTeamOwner = computed(() => {
  return teamDetail.value && currentUser.value.id === teamDetail.value.userId;
});

// 获取队长信息
const teamLeader = computed(() => {
  if (!teamDetail.value || !teamDetail.value.userVOList) return null;
  return teamDetail.value.userVOList.find(user => user.id === teamDetail.value.userId);
});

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

// 获取队伍状态类型
const getStatusType = (status: number) => {
  return status === 0 ? 'primary' : 'warning';
};

// 退出队伍
const quitTeam = async () => {
  try {
    const result = await showConfirmDialog({
      title: '提示',
      message: '确定要退出该队伍吗？',
    });

    if (result === 'confirm') {
      const res = await myAxios.post('/team/quit', { teamId: teamDetail.value?.id });
      if (res.data?.code === 0) {
        showToast('退出成功');
        router.back();
      } else {
        showToast(res.data?.description || '退出失败');
      }
    }
  } catch (error) {
    console.log('取消退出');
  }
};

// 删除队伍
const deleteTeam = async () => {
  try {
    const result = await showConfirmDialog({
      title: '警告',
      message: '确定要解散该队伍吗？此操作不可撤销！',
      confirmButtonText: '确认解散',
      confirmButtonColor: '#ee0a24',
    });

    if (result === 'confirm') {
      deleteLoading.value = true;
      const res = await myAxios.delete('/team/delete', {
        data: { teamId: teamDetail.value?.id }  // 注意这里是 teamId
      });
      if (res.data?.code === 0) {
        showToast('解散成功');
        await router.replace('/team');
      } else {
        showToast(res.data?.description || '解散失败');
      }
    }
  } catch (error) {
    if (error !== 'cancel') {
      showToast('网络错误');
      console.error(error);
    }
  } finally {
    deleteLoading.value = false;
  }
};

// ========== 更新队伍弹窗 ==========
const showUpdatePopup = ref(false);
const updateLoading = ref(false);
const showUpdateCalendar = ref(false);

// 更新队伍表单
const updateTeamForm = ref({
  id: 0,
  name: '',
  description: '',
  status: 0,
  password: null,
  expireTime: ''
});

// 格式化日期（给更新弹窗用）
// 格式化日期（给更新弹窗显示用）
const formatDateForDisplay = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
};



// 打开更新弹窗并填充数据
// 编辑按钮
const openUpdatePopup = () => {
  if (!teamDetail.value) return;
  updateTeamForm.value = {
    id: teamDetail.value.id,
    name: teamDetail.value.name,
    description: teamDetail.value.description,
    status: teamDetail.value.status,
    password: '', // 私有队伍可重新设置密码
    expireTime: teamDetail.value.expireTime || ''
  };
  showUpdatePopup.value = true;
};


// 日历确认（更新队伍）
const onUpdateCalendarConfirm = (date: Date) => {
  // 设置为当天 23:59:59，ISO 格式
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  updateTeamForm.value.expireTime = `${year}-${month}-${day}T23:59:59`;
  showUpdateCalendar.value = false;
};



// 提交更新请求
const submitUpdateTeam = async () => {
  if (!updateTeamForm.value.name) {
    showToast('请输入队伍名称');
    return;
  }
  if (updateTeamForm.value.status === 1 && !/^\d{6}$/.test(updateTeamForm.value.password)) {
    showToast('私有队伍必须输入6位数字密码');
    return;
  }

  try {
    updateLoading.value = true;
    const res = await myAxios.post('/team/update', updateTeamForm.value);
    if (res.data?.code === 0) {
      showToast('更新成功');
      showUpdatePopup.value = false;
      await getTeamDetail(); // 刷新队伍信息
    } else {
      showToast(res.data?.description || '更新失败');
    }
  } catch (error) {
    console.error('更新失败', error);
    showToast('网络错误');
  } finally {
    updateLoading.value = false;
  }
};


onMounted(async () => {
  await getCurrentUser();
  await getTeamDetail();
});
</script>

<template>
  <div class="team-detail-page" v-if="teamDetail">
    <!-- 头部背景区域 -->
    <div class="header-banner" :style="{ backgroundImage: `url(${teamLeader?.avatarUrl || 'src/assets/p2915942528.webp'})` }">
      <div class="banner-overlay">
        <div class="banner-content">
          <!-- 左侧：队伍名称和描述 -->
          <div class="team-basic-info">
            <h1 class="team-name">{{ teamDetail.name }}</h1>
            <p class="team-description">{{ teamDetail.description || '暂无描述' }}</p>
            <van-tag :type="getStatusType(teamDetail.status)" size="large" class="status-tag">
              {{ getStatusText(teamDetail.status) }}
            </van-tag>
          </div>

          <!-- 右侧：人数统计 -->
          <div class="team-stats">
            <div class="member-count">
              <span class="current-count">{{ teamDetail.userVOList?.length || 0 }}</span>
              <span class="divider">/</span>
              <span class="max-count">{{ teamDetail.maxNum }}</span>
            </div>
            <p class="stats-label">队伍人数</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 主体内容区域 -->
    <div class="content-area">
      <!-- 队长信息 -->
      <van-cell-group inset class="info-card">
        <van-cell title-class="section-title">
          <template #title>
            <b>队长信息</b>
          </template>
        </van-cell>

        <van-cell v-if="teamLeader">
          <template #title>
            <div class="leader-info">
              <img :src="teamLeader.avatarUrl || 'src/assets/p2915942528.webp'" alt="队长头像" class="leader-avatar" />
              <div class="leader-details">
                <span class="leader-name">{{ teamLeader.username }}</span>
                <van-tag type="success" size="small">队长</van-tag>
              </div>
            </div>
          </template>
        </van-cell>
      </van-cell-group>

      <!-- 队伍信息 -->
      <van-cell-group inset class="info-card">
        <van-cell title-class="section-title">
          <template #title>
            <b>队伍信息</b>
          </template>
        </van-cell>
        <van-cell title="创建时间" :value="formatDate(teamDetail.createTime)" />
        <van-cell title="过期时间" :value="formatDate(teamDetail.expireTime)" v-if="teamDetail.expireTime" />
        <van-cell title="队伍ID" :value="String(teamDetail.id)" />
      </van-cell-group>

      <!-- 成员列表 -->
      <van-cell-group inset class="info-card">
        <van-cell title-class="section-title">
          <template #title>
            <b>队伍成员 ({{ teamDetail.userVOList?.length || 0 }})</b>
          </template>
        </van-cell>

        <van-cell v-for="user in teamDetail.userVOList" :key="user.id">
          <template #title>
            <div class="member-info">
              <img :src="user.avatarUrl || 'src/assets/p2915942528.webp'" :alt="user.username" class="member-avatar" />
              <span class="member-name">{{ user.username }}</span>
              <van-tag v-if="user.id === teamDetail.userId" type="success" size="small">队长</van-tag>
              <van-tag v-if="user.id === currentUser.id" type="primary" size="small">我</van-tag>
            </div>
          </template>
        </van-cell>
      </van-cell-group>

      <!-- 操作按钮区域 -->
      <div class="action-area">
        <!-- 队长专属操作 -->
        <template v-if="isTeamOwner">
          <van-button
              type="primary"
              size="large"
              round
              block
              @click="openUpdatePopup"
              class="action-btn"
          >
            <van-icon name="edit" />
            编辑队伍
          </van-button>

          <van-button
              type="danger"
              size="large"
              round
              block
              :loading="deleteLoading"
              @click="deleteTeam"
              class="action-btn"
          >
            <van-icon name="delete-o" />
            解散队伍
          </van-button>
        </template>
        <!-- 显示退出队伍按钮 -->
        <!-- 退出队伍按钮 -->
        <van-button
            v-if="teamDetail && teamDetail.userVOList.length > 1"
            type="warning"
            size="large"
            round
            block
            @click="quitTeam"
            class="action-btn"
        >
          <van-icon name="warning-o" />
          退出队伍
        </van-button>
      </div>
    </div>

    <!-- 更新队伍弹窗 -->
    <van-popup
        v-model:show="showUpdatePopup"
        round
        position="bottom"
        :style="{ height: '80%', paddingTop: '20px' }"
    >
      <!-- 头部 -->
      <div class="create-team-header">
        <span class="create-team-title">更新队伍</span>
        <van-icon name="cross" size="20" @click="showUpdatePopup = false" />
      </div>

      <!-- 表单 -->
      <div class="create-team-form">
        <van-form>
          <van-cell-group inset>
            <!-- 队伍ID (只读) -->
            <van-field
                v-model="updateTeamForm.id"
                label="队伍ID"
                readonly
            />

            <van-field
                v-model="updateTeamForm.name"
                label="队伍名称"
                placeholder="请输入队伍名称（最多20字）"
                maxlength="20"
                show-word-limit
                required
            />

            <van-field
                v-model="updateTeamForm.description"
                label="队伍描述"
                type="textarea"
                placeholder="请输入队伍描述（最多512字）"
                maxlength="512"
                rows="3"
                show-word-limit
                autosize
            />

            <van-field name="radio" label="队伍类型" required>
              <template #input>
                <van-radio-group v-model="updateTeamForm.status" direction="horizontal">
                  <van-radio :name="0">公开</van-radio>
                  <van-radio :name="1">私有</van-radio>
                </van-radio-group>
              </template>
            </van-field>

            <van-field
                v-if="updateTeamForm.status === 1"
                v-model="updateTeamForm.password"
                label="队伍密码"
                type="tel"
                placeholder="请输入6位数字密码"
                maxlength="6"
                inputmode="numeric"
            />

            <van-field
                v-model="updateTeamForm.expireTime"
                label="过期时间"
                placeholder="请选择过期时间"
                readonly
                @click="showUpdateCalendar = true"
            >
              <template #input>
                <div>{{ formatDateForDisplay(updateTeamForm.expireTime) || '请选择过期时间' }}</div>
              </template>
            </van-field>
          </van-cell-group>
        </van-form>
      </div>

      <!-- 底部按钮 -->
      <div class="create-team-footer">
        <van-button
            size="large"
            round
            plain
            type="default"
            style="flex: 1;"
            @click="showUpdatePopup = false"
        >
          取消
        </van-button>
        <van-button
            size="large"
            round
            type="primary"
            style="flex: 1;"
            :loading="updateLoading"
            @click="submitUpdateTeam"
        >
          更新
        </van-button>
      </div>
    </van-popup>

    <!-- 日历选择器 -->
    <van-calendar
        v-model:show="showUpdateCalendar"
        :min-date="new Date()"
        @confirm="onUpdateCalendarConfirm"
    />



    <!-- 加载状态 -->
    <van-loading v-if="loading" type="spinner" size="48px" class="loading-spinner" vertical>
      加载中...
    </van-loading>


  </div>
</template>

<style scoped>
.team-detail-page {
  min-height: 100vh;
  background-color: #f7f8fa;
}

/* 头部背景区域 */
.header-banner {
  height: 220px;
  background-size: cover;
  background-position: center;
  position: relative;
  overflow: hidden;
}

.banner-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.75));
  display: flex;
  align-items: flex-end;
  padding: 24px 16px 16px;
}

.banner-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}

.team-basic-info {
  flex: 1;
  color: #fff;
  min-width: 0;
}

.team-name {
  font-size: 24px;
  font-weight: bold;
  margin: 0 0 6px 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.team-description {
  font-size: 13px;
  margin: 0 0 10px 0;
  opacity: 0.95;
  line-height: 1.4;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.status-tag {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.team-stats {
  text-align: center;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  padding: 12px 20px;
  border-radius: 12px;
  min-width: 90px;
  flex-shrink: 0;
}

.member-count {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 3px;
  margin-bottom: 2px;
}

.current-count {
  font-size: 28px;
  font-weight: bold;
  color: #fff;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  line-height: 1;
}

.divider {
  font-size: 20px;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1;
}

.max-count {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1;
}

.stats-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.9);
  margin: 4px 0 0;
}

/* 内容区域 */
.content-area {
  position: relative;
}

.info-card {
  margin-bottom: 12px;
  border-radius: 13px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #323233;
}

/* 队长信息 */
.leader-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
}

.leader-avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #07c160;
  box-shadow: 0 2px 8px rgba(7, 193, 96, 0.3);
}

.leader-details {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.leader-name {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
}

/* 成员信息 */
.member-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
}

.member-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #ebedf0;
  transition: all 0.3s;
}

.member-avatar:hover {
  transform: scale(1.1);
  border-color: #1989fa;
}

.member-name {
  font-size: 15px;
  color: #323233;
  font-weight: 500;
}

/* 操作按钮区域 */
.action-area {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 16px 32px;
}

.action-btn {
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.action-btn :deep(.van-icon) {
  margin-right: 6px;
  font-size: 18px;
}

/* 加载状态 */
.loading-spinner {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}

/* Cell 样式调整 */
:deep(.van-cell) {
  padding: 14px 16px;
}

:deep(.van-cell__title) {
  font-size: 15px;
}

:deep(.van-cell__value) {
  color: #646566;
}

/* 弹窗头部 */
.create-team-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  height: 48px;
  border-bottom: 1px solid #ebedf0;
}

.create-team-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
}

/* 表单区域 */
.create-team-form {
  padding: 16px;
}

/* 底部按钮区域 */
.create-team-footer {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: #fff;
}

</style>