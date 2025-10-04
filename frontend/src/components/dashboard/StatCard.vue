<template>
<div class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg flex items-center space-x-4">
<div class="p-3 rounded-full" :class="iconBgColor">
<component :is="icon" class="w-8 h-8" :class="iconColor" />
</div>
<div>
<p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ title }}</p>
<p class="text-2xl font-bold">{{ value }}</p>
</div>
</div>
</template>
<script setup>
defineProps({
icon: [Object, Function],
title: String,
value: [String, Number],
iconBgColor: String,
iconColor: String
});
</script>