<!--------------------------------
 - @Author: Ronnie Zhang
 - @LastEditor: Ronnie Zhang
 - @LastEditTime: 2023/12/05 21:28:36
 - @Email: zclzone@outlook.com
 - Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 --------------------------------->

<template>
  <div class="wh-full flex-col bg-[url(@/assets/images/login_bg.webp)] bg-cover">
    <div class="m-auto max-w-700 min-w-345 f-c-c rounded-8 bg-opacity-20 bg-cover p-12 card-shadow auto-bg">
      <div class="hidden w-380 px-20 py-35 md:block">
        <img src="@/assets/images/login_banner.webp" class="w-full" alt="login_banner">
      </div>

      <div class="w-320 flex-col px-20 py-32">
        <h2 class="f-c-c text-24 text-#6a6a6a font-normal">
          <!-- <img src="@/assets/images/logo.png" class="mr-12 h-50"> -->
          {{ title }}
        </h2>
        <n-input v-model:value="loginInfo.username" autofocus class="mt-32 h-40 items-center" placeholder="請輸入帳號"
          :maxlength="20">
          <template #prefix>
            <i class="i-fe:user mr-12 opacity-20" />
          </template>
        </n-input>
        <n-input v-model:value="loginInfo.password" class="mt-20 h-40 items-center" type="password"
          show-password-on="mousedown" placeholder="請輸入密碼" :maxlength="20" @keydown.enter="handleLogin()">
          <template #prefix>
            <i class="i-fe:lock mr-12 opacity-20" />
          </template>
        </n-input>
        <div class="mt-20 flex items-center">
          <n-button class="h-40 flex-1 rounded-5 text-16" type="primary" :loading="loading" :disabled="isDisabled"
            @click="handleLogin()">
            登入
          </n-button>
        </div>
      </div>
    </div>

    <TheFooter class="py-12" />
  </div>
</template>

<script setup>
import { useAuthStore } from '@/store'
import api from './api'

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const title = import.meta.env.VITE_TITLE

const loginInfo = ref({
  username: '',
  password: '',
})

function quickLogin() {
  loginInfo.value.username = 'admin'
  loginInfo.value.password = '123456'
  handleLogin(true)
}

const loading = ref(false)
const isDisabled = ref(false)
async function handleLogin(isQuick) {
  const { username, password } = loginInfo.value
  if (!username || !password)
    return $message.warning('請輸入帳號和密碼')

  try {
    loading.value = true
    isDisabled.value = true
    $message.loading('驗證中請稍後...', { key: 'login' })
    const data = await api.login({ username, password: password.toString() })
    onLoginSuccess(data)
  } catch (error) {
    // http error code
    if (error?.code === 500) {
    } else if (error?.code === 400) {
      $message.error('帳號或密碼錯誤!')
    }
    $message.destroy('login')
    console.error(error)
    isDisabled.value = false
  }
  loading.value = false
}

async function onLoginSuccess(data = {}) {
  authStore.setToken(data)
  $message.loading('登入中...', { key: 'login' })
  try {
    $message.success('登入成功', { key: 'login' })
    if (route.query.redirect) {
      const path = route.query.redirect
      delete route.query.redirect
      router.push({ path, query: route.query })
    } else {
      router.push('/order') // 若沒轉導頁面則預設每日訂單
    }
  } catch (error) {
    console.error(error)
    $message.destroy('login')
  }
}
</script>
