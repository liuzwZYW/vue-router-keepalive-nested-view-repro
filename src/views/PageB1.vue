<script setup>
defineProps({
  pb: { type: String, required: true },
})
</script>

<template>
  <p class="page page-b1">Page B1 (pb = {{ pb }})</p>
</template>
