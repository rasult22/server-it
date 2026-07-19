<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-900 text-white">
    <div class="text-center space-y-4">
      <h1 class="text-4xl font-bold">Nuxt Load Balancing</h1>
      <div v-if="data" class="bg-gray-800 rounded-lg p-6 space-y-2">
        <p>Instance: <span class="text-green-400 font-mono">{{ data.instance }}</span></p>
        <p>Time: <span class="text-blue-400 font-mono">{{ data.timestamp }}</span></p>
      </div>
      <button
        class="px-4 py-2 bg-blue-600 rounded hover:bg-blue-500 transition"
        @click="refresh"
      >
        Refresh
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const { data, refresh } = await useFetch('/api/health', {
  server: false,
})
</script>
