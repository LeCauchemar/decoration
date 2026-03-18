<template>
  <div class="login-container">
    <el-card class="login-box">
      <h2 style="text-align: center;">装修管理系统</h2>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="账号登录" name="login">
          <el-form label-position="top">
            <el-form-item label="用户名">
              <el-input v-model="form.username" placeholder="请输入用户名" />
            </el-form-item>
            <el-form-item label="密码">
              <el-input v-model="form.password" type="password" show-password />
            </el-form-item>
            <el-form-item label="专属密钥">
              <el-input v-model="form.secretKey" placeholder="请输入注册密钥" />
            </el-form-item>
            <el-button type="primary" style="width: 100%" @click="handleLogin">登录</el-button>
          </el-form>
        </el-tab-pane>
        <el-tab-pane label="新用户注册" name="register">
          <el-form label-position="top">
            <el-form-item label="设置用户名">
              <el-input v-model="form.username" />
            </el-form-item>
            <el-form-item label="设置密码">
              <el-input v-model="form.password" type="password" />
            </el-form-item>
            <el-form-item label="专属密钥">
              <el-input v-model="form.secretKey" placeholder="请输入注册密钥" />
            </el-form-item>
            <el-button type="success" style="width: 100%" @click="handleRegister">注册</el-button>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { ElMessage } from 'element-plus';

const router = useRouter();
const activeTab = ref('login');
const form = reactive({ username: '', password: '', secretKey: '' });

const handleLogin = async () => {
  try {
    const res = await axios.post(import.meta.env.VITE_API_BASE_URL + '/login', form);
    if (res.data.code === 200) {
      localStorage.setItem('token', res.data.token);
      ElMessage.success('登录成功');
      router.push('/home'); // 跳转到主页
    } else {
      ElMessage.error(res.data.message);
    }
  } catch (err) { ElMessage.error('服务器连接失败'); }
};

const handleRegister = async () => {
  const res = await axios.post(import.meta.env.VITE_API_BASE_URL + '/register', form);
  if (res.data.code === 200) {
    ElMessage.success('注册成功，请登录');
    activeTab.ref = 'login';
  }
};
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
.login-box { width: 400px; border-radius: 12px; }
</style>