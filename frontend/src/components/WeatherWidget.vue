<template>
  <div v-if="siteConfig.weather.enabled" class="weather">
    <p v-if="loading" class="weather-status">加载天气…</p>
    <p v-else-if="error" class="weather-status muted">{{ error }}</p>
    <div v-else-if="data" class="weather-card">
      <span class="weather-icon" aria-hidden="true">{{ weatherEmoji }}</span>
      <div class="weather-body">
        <span class="weather-city">{{ data.city }}</span>
        <span class="weather-temp">{{ Math.round(data.temperature) }}{{ data.unit }}</span>
        <span class="weather-desc">{{ data.description }}</span>
      </div>
      <span class="weather-meta">
        湿度 {{ data.humidity }}% · 风速 {{ data.windSpeed }} km/h
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { siteConfig } from '../config/site'
import { fetchWeather } from '../api/blog'

const loading = ref(true)
const error = ref('')
const data = ref(null)

const weatherEmoji = computed(() => {
  const d = data.value?.description || ''
  if (d.includes('雨')) return '🌧️'
  if (d.includes('雪')) return '❄️'
  if (d.includes('雷')) return '⛈️'
  if (d.includes('雾')) return '🌫️'
  if (d.includes('云') || d.includes('阴')) return '☁️'
  return '☀️'
})

onMounted(async () => {
  try {
    data.value = await fetchWeather(siteConfig.weather.city)
  } catch (e) {
    if (e.message === 'static') {
      error.value = ''
    } else {
      error.value = '天气暂不可用'
    }
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.weather {
  margin-bottom: 2rem;
}

.weather-status {
  font-size: 0.875rem;
  color: var(--text-muted);
  margin: 0;
}

.weather-status.muted {
  color: var(--text-dim);
}

.weather-card {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem 1.25rem;
  padding: 1rem 1.35rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: var(--shadow);
}

.weather-icon {
  font-size: 1.75rem;
  line-height: 1;
}

.weather-body {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem 0.75rem;
}

.weather-city {
  font-weight: 600;
  color: var(--text);
}

.weather-temp {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--accent);
}

.weather-desc {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.weather-meta {
  width: 100%;
  font-size: 0.75rem;
  color: var(--text-dim);
}

@media (min-width: 480px) {
  .weather-meta {
    width: auto;
    margin-left: auto;
  }
}
</style>
