<template>
    <div>
        <el-tree-v2 ref="treeRef" style="max-width: 600px" :data="treeData" :props="props" :height="400" />
        <!-- <el-button @click="addModel">Default</el-button>
        <el-button @click="handlerTransformOn">变换</el-button>
        <el-button @click="handlerTransformOff">取消变换</el-button> -->
    </div>
</template>

<script setup lang="ts">
import { useTreeStore } from '@/stores/treeStore'
import type { TreeData } from '@/tools/interface/model'
import type { TreeV2Instance } from 'element-plus/es/components/index.mjs'
import { ref, watch } from 'vue'

const treeStore = useTreeStore()
const treeRef = ref<TreeV2Instance>()
const treeData = [{ id: 999, label: 'root', path: 'root', type: 'group', children: [] }] as TreeData[]
const props = {
    value: 'id',
    label: 'label',
    children: 'children'
}

watch(
    () => treeStore.solidTree,
    () => {
        treeRef.value!.setData([treeStore.solidTree])
    },
    { deep: true }
)
</script>

<style scoped lang="less"></style>
