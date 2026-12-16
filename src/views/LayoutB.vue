<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<template>
  <div class="layout layout-b">
    <h1>Layout B</h1>
    <RouterView v-slot="{ Component }">
      <component :is="Component" :pb="route.params.pb" />
    </RouterView>
  </div>
</template>
