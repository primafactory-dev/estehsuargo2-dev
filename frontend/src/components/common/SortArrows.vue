<template>
  <div class="ml-2 w-4 h-4 text-gray-400">
    <ChevronUpIcon class="h-3 w-3 -mb-1" :class="{ 'text-light-primary dark:text-dark-accent': isActive && sortDirection === 'asc' }" />
    <ChevronDownIcon class="h-3 w-3 -mt-1" :class="{ 'text-light-primary dark:text-dark-accent': isActive && sortDirection === 'desc' }" />
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { ChevronUpIcon, ChevronDownIcon } from '@heroicons/vue/24/solid';

const props = defineProps({
  sortKey: String,
  sortDirection: String,
  currentKey: String,
});

const isActive = computed(() => props.sortKey === props.currentKey);
</script>