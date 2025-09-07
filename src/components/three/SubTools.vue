<template>
    <div>
        <el-button type="primary" @click="addModel">添加物体</el-button>
        <el-button type="primary" @click="handlerTransformOn">变换</el-button>
        <el-button type="primary" @click="handlerTransformOff">取消变换</el-button>
    </div>
</template>

<script setup lang="ts">
import { useProjectStore } from '@/stores/projectStore'
import { useTreeStore } from '@/stores/treeStore'
import { createTestMesh } from '@/three/test/testCube'

const projectStore = useProjectStore()
const treeStore = useTreeStore()
const addModel = () => {
    const { cube, sphere } = createTestMesh()
    const project = projectStore.getProject()
    if (project) {
        const cubeNode = project.addSolid('cube', cube)
        const sphereNode = project.addSolid('sphere', sphere)
        if (cubeNode) {
            treeStore.addSolid(cubeNode)
        }
        if (sphereNode) {
            treeStore.addSolid(sphereNode)
        }
    }
}
const handlerTransformOn = () => {
    const project = projectStore.getProject()
    if (project) {
        project.scene.transformModel()
    }
}
const handlerTransformOff = () => {
    const project = projectStore.getProject()
    if (project) {
        project.scene.closeTransform()
    }
}
</script>

<style scoped lang="less"></style>
