<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<template>
  <div class="layout layout-a">
    <h1>Layout A</h1>
    <RouterView v-slot="{ Component }">
      <component :is="Component" :pa="route.params.pa" />
    </RouterView>
  </div>
</template>
