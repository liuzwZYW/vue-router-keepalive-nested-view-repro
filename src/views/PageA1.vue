<script setup>
defineProps({
  pa: { type: String, required: true },
})
</script>

<template>
  <p class="page page-a1">Page A1 (pa = {{ pa }})</p>
</template>
