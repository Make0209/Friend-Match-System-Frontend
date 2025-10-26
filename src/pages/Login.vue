<script setup lang="ts">
import {ref} from "vue";
import {useRouter} from "vue-router";
import myAxios from "../plugins/MyAxios.ts";
import {showToast} from "vant";
import {isLogin} from "../store/login.ts";

const username = ref<string>('');
const password = ref<string>('');
const router = useRouter();

showToast({
  message: '加载成功',
  position: 'bottom'
});

const onSubmit = async () => {
  try {
    const response = await myAxios.post('/user/login', {
      userAccount: username.value,
      userPassword: password.value
    });

    if (response.data.code === 0) {
      const userData = response.data.data;

      // 保存 token 到 localStorage
      localStorage.setItem('token', userData.token);

      // 保存用户信息到 localStorage（可选）
      localStorage.setItem('userInfo', JSON.stringify(userData));

      // 更新登录状态
      isLogin.value = true;

      showToast({
        message: '登录成功！',
        position: 'top'
      });

      // 跳转到首页
      await router.replace('/');
    } else {
      showToast({
        message: response.data.message || '登录失败！账号或密码错误',
        position: 'top'
      });
    }
  } catch (error: any) {
    console.error('登录错误:', error);

    // 处理不同的错误情况
    if (error.response) {
      showToast({
        message: error.response.data?.message || '请求失败，请稍后重试',
        position: 'top'
      });
    } else {
      showToast({
        message: '网络连接失败，请检查网络',
        position: 'top'
      });
    }
  }
};

const goToRegister = () => {
  router.push('/register');
}
</script>

<template>
  <div class="login-container">
    <!-- 背景装饰 -->
    <div class="background-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
    </div>

    <div class="login-content">
      <!-- Logo 区域 -->
      <div class="logo-section">
        <div class="logo-placeholder">
          <div class="logo-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
        </div>
        <h1 class="app-title">欢迎登录</h1>
        <p class="app-subtitle">请输入您的账户信息</p>
      </div>

      <!-- 登录表单 -->
      <div class="form-section">
        <van-form @submit="onSubmit" class="login-form">
          <van-cell-group inset class="form-group">
            <van-field
                v-model="username"
                name="账号"
                label="账号"
                placeholder="请输入账号"
                :rules="[{ required: true, message: '请填写账号' }]"
                class="form-field"
            />
            <van-field
                v-model="password"
                type="password"
                name="密码"
                label="密码"
                placeholder="请输入密码"
                :rules="[{ required: true, message: '请填写密码' }]"
                class="form-field"
            />
          </van-cell-group>

          <div class="submit-section">
            <van-button
                round
                block
                type="primary"
                native-type="submit"
                class="submit-btn"
            >
              立即登录
            </van-button>
          </div>
        </van-form>

        <!-- 底部链接 -->
        <div class="footer-links">
          <span class="link-text">忘记密码？</span>
          <span class="divider">|</span>
          <span class="link-text" @click="goToRegister">注册账号</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 6s ease-in-out infinite;
}

.circle-1 {
  width: 120px;
  height: 120px;
  top: 10%;
  right: 15%;
  animation-delay: 0s;
}

.circle-2 {
  width: 80px;
  height: 80px;
  top: 70%;
  left: 10%;
  animation-delay: 2s;
}

.circle-3 {
  width: 100px;
  height: 100px;
  top: 40%;
  right: 5%;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
}

.login-content {
  width: 100%;
  max-width: 400px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  animation: slideUp 0.8s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(50px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.logo-section {
  text-align: center;
  padding: 40px 30px 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.logo-placeholder {
  margin-bottom: 20px;
}

.logo-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
  transform: scale(1);
  transition: transform 0.3s ease;
}

.logo-icon:hover {
  transform: scale(1.05);
}

.logo-icon svg {
  width: 40px;
  height: 40px;
}

.app-title {
  font-size: 28px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 8px 0;
  letter-spacing: -0.5px;
}

.app-subtitle {
  font-size: 16px;
  color: #7f8c8d;
  margin: 0;
  font-weight: 400;
}

.form-section {
  padding: 30px;
}

.login-form {
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 24px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

:deep(.van-cell) {
  padding: 16px 16px;
  border-bottom: 1px solid #f0f0f0;
}

:deep(.van-cell:last-child) {
  border-bottom: none;
}

:deep(.van-field__label) {
  color: #606266;
  font-weight: 500;
  font-size: 15px;
}

:deep(.van-field__control) {
  font-size: 16px;
  color: #303133;
}

:deep(.van-field__control::placeholder) {
  color: #c0c4cc;
}

.submit-section {
  margin-bottom: 20px;
}

.submit-btn {
  height: 50px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
  transition: all 0.3s ease;
}

:deep(.submit-btn:active) {
  transform: translateY(1px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.footer-links {
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.link-text {
  color: #909399;
  font-size: 14px;
  cursor: pointer;
  transition: color 0.3s ease;
}

.link-text:hover {
  color: #667eea;
}

.divider {
  color: #dcdfe6;
  font-size: 12px;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-container {
    padding: 10px;
  }

  .logo-section {
    padding: 30px 20px 15px;
  }

  .app-title {
    font-size: 24px;
  }

  .form-section {
    padding: 20px;
  }

  .logo-icon {
    width: 70px;
    height: 70px;
  }

  .logo-icon svg {
    width: 35px;
    height: 35px;
  }
}
</style>