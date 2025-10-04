<template>
  <router-view />
</template>
<script setup>
import { onMounted } from 'vue';
import { useThemeStore } from '@/store/theme.store.js';
onMounted(() => {
  useThemeStore().initTheme();
})
</script>