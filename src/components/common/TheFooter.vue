<!--------------------------------
 - @Description: 底部
 - @Author: Ronnie Zhang
 - @LastEditor: Ronnie Zhang
 - @LastEditTime: 2023/12/04 22:42:33
 - @Email: zclzone@outlook.com
 - Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 --------------------------------->

<template>
  <footer class="f-c-c text-14 text-gray-500">
    <p>
      Copyright © {{ fullYear }}
      <a href="https://www.jurui.com.tw" target="__blank" class="transition" hover="decoration-underline color-primary">
        鉅銳國際有限公司
      </a>
    </p>
  </footer>
</template>

<script setup>
const fullYear = new Date().getFullYear();
</script>
