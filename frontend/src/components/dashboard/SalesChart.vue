<template>
  <div>
    <h2 class="text-xl font-bold mb-4">Grafik Pendapatan</h2>
    <div class="bg-light-base-200 dark:bg-dark-base-100 p-4 rounded-lg">
      <apexchart
        :key="themeStore.theme"
        type="area"
        height="350"
        :options="chartOptions"
        :series="series"
      ></apexchart>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useThemeStore } from '@/store/theme.store';
import VueApexCharts from 'vue3-apexcharts';

const apexchart = VueApexCharts;
const themeStore = useThemeStore();

const props = defineProps({
  seriesData: {
    type: Array,
    required: true,
  },
});

const series = computed(() => [
  {
    name: 'Pendapatan',
    data: props.seriesData.map(item => parseFloat(item.total)),
  },
]);

const chartOptions = computed(() => ({
  chart: {
    type: 'area',
    height: 350,
    zoom: { enabled: false },
    toolbar: { show: false },
  },
  theme: {
    mode: themeStore.theme,
  },
  dataLabels: {
    enabled: false,
  },
  stroke: {
    curve: 'smooth',
    width: 3,
  },
  colors: ['#00E396'],
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.7,
      opacityTo: 0.2,
      stops: [0, 90, 100]
    }
  },
  xaxis: {
    type: 'category',
    // --- PERBAIKAN ADA DI SINI ---
    categories: props.seriesData.map(item => 
      new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
    ),
    labels: {
      style: {
        colors: themeStore.theme === 'dark' ? '#9CA3AF' : '#6B7280',
      },
    },
    axisBorder: { show: false },
    axisTicks: { show: false },
  },
  yaxis: {
    labels: {
      style: {
        colors: themeStore.theme === 'dark' ? '#9CA3AF' : '#6B7280',
      },
      formatter: function (val) {
        return new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          notation: 'compact',
          minimumFractionDigits: 0,
          maximumFractionDigits: 1,
        }).format(val);
      }
    }
  },
  grid: {
    borderColor: themeStore.theme === 'dark' ? '#374151' : '#E5E7EB',
    strokeDashArray: 4,
    yaxis: { lines: { show: true } },
    xaxis: { lines: { show: false } },
  },
  tooltip: {
    y: {
      formatter: function (val) {
        return new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          minimumFractionDigits: 0,
        }).format(val);
      }
    }
  },
}));
</script>