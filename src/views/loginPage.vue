<script setup>

import LoginPanel from "@/components/loginPanel.vue";
</script>

<template>

  <div class="login-page">
    <!-- 左侧：暂留空占位，后续补充内容 -->
    <aside class="left-panel">
      <!-- TODO: 后续补充左侧内容 -->
    </aside>

    <!-- 右侧：登录面板 -->
    <main class="right-panel">
      <LoginPanel />
    </main>
  </div>

</template>

<style scoped>
.login-page {
  display: flex;
  min-height: 100vh;
  width: 100%;
}
/* 左侧占位：浅紫渐变背景，模仿截图氛围 */
.left-panel {
  flex: 1 1 50%;
  background: linear-gradient(135deg, #f3edff 0%, #e9e2ff 50%, #efeaff 100%);
  /* 后续内容加在这里 */
}
/* 右侧白底 */
.right-panel {
  flex: 1 1 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}
/* 移动端适配：左侧隐藏，右侧全宽 */
@media (max-width: 768px) {
  .left-panel { display: none; }
  .right-panel { flex: 1 1 100%; }
}
</style>