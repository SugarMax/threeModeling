<template>
    <div
        v-drag-width="{ minHeight: 100, maxHeight: 300, type: 'bottom-right' }"
        class="target-div"
        style="margin-top: 100px; width: 500px; height: 200px; background-color: tomato"
    >
        内容区域（通过指令实现拖拽）
    </div>
</template>

<script setup lang="ts">
import drag from '@/utils/directives/drag'
const vDragWidth = drag
</script>

<style scoped lang="less"></style>
