<!--------------------------------
 - @Author: Ronnie Zhang
 - @LastEditor: Ronnie Zhang
 - @LastEditTime: 2023/12/16 18:51:02
 - @Email: zclzone@outlook.com
 - Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 --------------------------------->

<template>
  <div class="wh-full flex">
    <aside v-if="!isMobile" class="flex-col flex-shrink-0 transition-width-300"
      :class="appStore.collapsed ? 'w-64' : 'w-220'" border-r="1px solid light_border dark:dark_border">
      <SideBar />
    </aside>

    <n-drawer v-model:show="showSideDrawer" :width="220" :placement="'left'">
      <aside class="flex-col flex-shrink-0">
        <SideBar />
      </aside>
    </n-drawer>

    <article class="w-0 flex-col flex-1">
      <AppHeader class="h-60 flex-shrink-0" />
      <div class="p-12" border-b="1px solid light_border dark:dark_border">
        <AppTab class="flex-shrink-0" />
      </div>
      <slot />
    </article>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { AppTab } from '@/layouts/components'
import { useAppStore } from '@/store'
import AppHeader from './header/index.vue'
import SideBar from './sidebar/index.vue'

const appStore = useAppStore()

const isMobile = computed({
  get: () => appStore.getIsMobile,
  set: (val) => appStore.setIsMobile(val),
});

const collapsed = computed({
  get: () => appStore.getCollapsed,
  set: (val) => appStore.setCollapsed(val),
});

// 控制显示或隐藏移动端侧边栏
const showSideDrawer = computed({
  get: () => isMobile.value && collapsed.value,
  set: (val) => (appStore.setCollapsed(val)),
});

//判断是否触发移动端模式
const mobileWidth = 800;
const checkMobileMode = () => {
  if (document.body.clientWidth <= mobileWidth) {
    appStore.setIsMobile(true);
  } else {
    appStore.setIsMobile(false);
  }
  appStore.setCollapsed(false);
};

const watchWidth = () => {
  const Width = document.body.clientWidth;
  if (Width <= 950) {
    appStore.setCollapsed(true);
  } else appStore.setCollapsed(false);

  checkMobileMode();
};

onMounted(() => {
  checkMobileMode();
  window.addEventListener('resize', watchWidth);
});

</script>

<style>
.collapsed {
  width: 64px;
}
</style>
