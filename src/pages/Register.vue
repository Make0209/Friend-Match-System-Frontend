<script setup lang="ts">
import {ref} from "vue";
import {useRouter} from "vue-router";

const username = ref('');
const password = ref('');
const confirmPassword = ref('');

const onSubmit = (values) => {
  console.log('register submit', values);
};

// 添加路由器
const router = useRouter();

// 修复跳转逻辑
const goToLogin = () => {
  router.push('/login'); // 使用路由跳转而不是 emit
};

// 用户名验证正则表达式
const usernamePattern = /^[a-zA-Z0-9_]{3,20}$/;

// 异步用户名校验（示例）
const asyncUsernameValidator = async (val: string) => {
  // 这里可以添加异步校验逻辑，比如检查用户名是否已存在
  // 示例：模拟异步校验
  return new Promise((resolve) => {
    setTimeout(() => {
      if (val === 'admin') {
        resolve('用户名已存在');
      } else {
        resolve(true);
      }
    }, 500);
  });
};

// 密码验证函数
const passwordValidator = (val: string) => {
  if (val.length < 6) {
    return '密码至少需要6位';
  }
  if (!/(?=.*[a-zA-Z])(?=.*\d)/.test(val)) {
    return '密码必须包含字母和数字';
  }
  return true;
};

// 自定义确认密码验证规则
const confirmPasswordValidator = (val: string) => {
  if (val !== password.value) {
    return '两次输入的密码不一致';
  }
  return true;
};

// 表单验证失败处理
const onFailed = (errorInfo) => {
  console.log('validation failed', errorInfo);
};
</script>

<template>
  <div class="register-container">
    <!-- 背景装饰 -->
    <div class="background-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
    </div>

    <div class="register-content">
      <!-- Logo 区域 -->
      <div class="logo-section">
        <div class="logo-placeholder">
          <div class="logo-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
            </svg>
          </div>
        </div>
        <h1 class="app-title">创建账户</h1>
        <p class="app-subtitle">加入我们，开启美好体验</p>
      </div>

      <!-- 注册表单 -->
      <div class="form-section">
        <van-form @submit="onSubmit" @failed="onFailed" class="register-form">
          <van-cell-group inset class="form-group">
            <!-- 用户名：正则校验 + 异步校验 -->
            <van-field
                v-model="username"
                name="用户名"
                label="用户名"
                placeholder="3-20位字母数字下划线"
                :rules="[
                  { required: true, message: '请填写用户名' },
                  { pattern: usernamePattern, message: '用户名只能包含字母、数字、下划线，3-20位' },
                  { validator: asyncUsernameValidator }
                ]"
                class="form-field"
            />
            <!-- 密码：函数校验 -->
            <van-field
                v-model="password"
                type="password"
                name="密码"
                label="密码"
                placeholder="至少6位，包含字母和数字"
                :rules="[
                  { required: true, message: '请填写密码' },
                  { validator: passwordValidator }
                ]"
                class="form-field"
            />
            <!-- 确认密码：返回错误提示的函数校验 -->
            <van-field
                v-model="confirmPassword"
                type="password"
                name="确认密码"
                label="确认密码"
                placeholder="请再次输入密码"
                :rules="[
                  { validator: confirmPasswordValidator }
                ]"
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
              立即注册
            </van-button>
          </div>
        </van-form>

        <!-- 底部链接 -->
        <div class="footer-links">
          <span class="link-text" @click="goToLogin">已有账号？立即登录</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.register-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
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
  background: rgba(255, 255, 255, 0.15);
  animation: float 6s ease-in-out infinite;
}

.circle-1 {
  width: 120px;
  height: 120px;
  top: 15%;
  right: 20%;
  animation-delay: 0s;
}

.circle-2 {
  width: 80px;
  height: 80px;
  top: 65%;
  left: 15%;
  animation-delay: 2s;
}

.circle-3 {
  width: 100px;
  height: 100px;
  top: 35%;
  right: 8%;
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

.register-content {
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
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
}

.logo-placeholder {
  margin-bottom: 20px;
}

.logo-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto;
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 10px 30px rgba(168, 237, 234, 0.4);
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

.register-form {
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
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
  border: none;
  box-shadow: 0 8px 25px rgba(168, 237, 234, 0.4);
  transition: all 0.3s ease;
}

:deep(.submit-btn:active) {
  transform: translateY(1px);
  box-shadow: 0 4px 15px rgba(168, 237, 234, 0.5);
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
  color: #a8edea;
}

.divider {
  color: #dcdfe6;
  font-size: 12px;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .register-container {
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