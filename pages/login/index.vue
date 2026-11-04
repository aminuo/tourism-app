<template>
  <view class="login-page">
    <view class="title">{{ isRegister ? '注册账号' : '账号登录' }}</view>
    <view class="subtitle">H5 端暂不支持微信登录，请使用账号密码</view>

    <view class="form">
      <input
        v-model="form.username"
        class="input"
        type="text"
        :maxlength="20"
        placeholder="用户名（4-20位字母、数字或下划线）"
        placeholder-class="placeholder"
      />
      <input
        v-model="form.password"
        class="input"
        :password="true"
        :maxlength="32"
        placeholder="密码（6-32位）"
        placeholder-class="placeholder"
      />
      <button class="submit" type="primary" :loading="loading" :disabled="loading" @click="submit">
        {{ isRegister ? '注册并登录' : '登录' }}
      </button>
      <view class="switch" @click="toggleMode">
        {{ isRegister ? '已有账号？去登录' : '没有账号？去注册' }}
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { register, loginByPassword } from '../../api/login/index.js';

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{4,20}$/;

const isRegister = ref(false);
const loading = ref(false);
const form = reactive({
  username: '',
  password: '',
});

const toggleMode = () => {
  isRegister.value = !isRegister.value;
};

const submit = async () => {
  const username = form.username.trim();
  // 前后端校验规则保持一致
  if (!USERNAME_PATTERN.test(username)) {
    uni.showToast({ title: '用户名需为4-20位字母、数字或下划线', icon: 'none' });
    return;
  }
  if (form.password.length < 6 || form.password.length > 32) {
    uni.showToast({ title: '密码长度需在6-32位之间', icon: 'none' });
    return;
  }

  loading.value = true;
  try {
    const request = isRegister.value ? register : loginByPassword;
    const { token, nickName, avatarUrl } = await request({
      username,
      password: form.password,
    });

    // token 存储方式与微信登录保持一致
    uni.setStorageSync('token', token);
    uni.setStorageSync('userInfo', JSON.stringify({ nickName: nickName || username, avatarUrl: avatarUrl || '' }));

    uni.showToast({ title: isRegister.value ? '注册成功' : '登录成功', icon: 'success' });
    setTimeout(() => {
      uni.navigateBack({
        // 直接打开该页时没有上一页，退回“我的”页
        fail: () => uni.switchTab({ url: '/pages/my/index' }),
      });
    }, 500);
  } catch (error) {
    // 错误提示已由 http.js 统一弹出
    console.error(error);
  } finally {
    loading.value = false;
  }
};
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  padding: 120rpx 60rpx 0;
  box-sizing: border-box;
  background: #f5f7fa;

  .title {
    font-size: 48rpx;
    font-weight: 600;
    color: #222;
    text-align: center;
  }

  .subtitle {
    margin-top: 16rpx;
    font-size: 24rpx;
    color: #999;
    text-align: center;
  }

  .form {
    margin-top: 80rpx;
    padding: 40rpx 32rpx;
    background: #fff;
    border-radius: 16rpx;

    .input {
      height: 88rpx;
      padding: 0 24rpx;
      margin-bottom: 28rpx;
      font-size: 28rpx;
      background: #f5f7fa;
      border-radius: 8rpx;
    }

    .placeholder {
      color: #bbb;
      font-size: 26rpx;
    }

    .submit {
      margin-top: 16rpx;
      background: #2867ce;
      border-radius: 8rpx;
      font-size: 30rpx;
    }

    .switch {
      margin-top: 32rpx;
      font-size: 26rpx;
      color: #2867ce;
      text-align: center;
    }
  }
}
</style>
