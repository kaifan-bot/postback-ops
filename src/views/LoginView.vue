<template>
  <div class="login-page">
    <section class="login-brand">
      <div class="brand-mark">BD</div>
      <h1>回传运营台</h1>
      <p>管理 Involve 回传、TikTok 推广和发送预警。</p>
      <ul>
        <li>先创建联盟密钥，Involve 才能把 PB 送进来</li>
        <li>推广启用后，对应转化才会发给 TikTok</li>
        <li>未配置或发送失败的记录会进入预警</li>
      </ul>
    </section>
    <section class="login-panel">
      <div class="login-card">
        <h2>登录</h2>
        <p>请输入运营访问令牌。这个令牌只给内部运营使用。</p>
        <el-form @submit.prevent="submit">
          <el-form-item>
            <el-input
              v-model="token"
              type="password"
              show-password
              size="large"
              placeholder="运营访问令牌"
            />
          </el-form-item>
          <el-button type="primary" size="large" :loading="loading" native-type="submit" style="width: 100%">
            进入运营台
          </el-button>
        </el-form>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login } from '../api/admin'
import { setToken } from '../utils/auth'

const router = useRouter()
const token = ref('')
const loading = ref(false)

async function submit() {
  if (!token.value.trim()) {
    ElMessage.warning('请输入运营访问令牌')
    return
  }
  loading.value = true
  try {
    await login(token.value.trim())
    setToken(token.value.trim())
    router.push('/alerts')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  background: #fff;
}

.login-brand {
  padding: 72px 64px;
  background: #001529;
  color: #fff;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #1677ff;
  font-weight: 700;
}

.login-brand h1 {
  margin: 24px 0 12px;
  font-size: 32px;
}

.login-brand p,
.login-brand li {
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.8;
}

.login-brand ul {
  margin: 28px 0 0;
  padding-left: 18px;
}

.login-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
}

.login-card {
  width: 360px;
}

.login-card h2 {
  margin: 0 0 8px;
  font-size: 24px;
}

.login-card p {
  margin: 0 0 24px;
  color: #8c8c8c;
}

@media (max-width: 860px) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .login-brand {
    display: none;
  }
}
</style>
