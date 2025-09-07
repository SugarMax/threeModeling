<template>
    <canvas ref="canvasRef" />
</template>

<script setup lang="ts">
import { useProjectStore } from '@/stores/projectStore'
// import { createTestMesh } from '@/three/test/testCube'
// import SceneManager from '@/three/manager/sceneManager'

import { onMounted, ref } from 'vue'

const store = useProjectStore()
const canvasRef = ref(null)

onMounted(() => {
    if (canvasRef.value) {
        store.createProject('new_Project', canvasRef.value)
    }
})
</script>

<style scoped lang="less">
canvas {
    border-radius: 8px;
    background-color: tomato;
}
</style>
