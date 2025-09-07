<template>
    <div class="Modeling-wrap">
        <div class="Modeling-Header">
            <!-- <el-upload class="upload-demo" drag :auto-upload="false" :on-change="handleChangeFile">
                <div class="el-upload__text">Drop file here or <em>click to upload</em></div>
            </el-upload> -->
        </div>
        <div class="Modeling-Main">
            <div class="Modeling-sider">
                <SolidTree />
            </div>
            <div class="Modeling-model">
                <div class="Modeling-canvas" v-resize="handleResizeCanvas">
                    <ModelingCanvas />
                </div>
                <div class="Modeling-footer"><SubTools /></div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import ModelingCanvas from '@/components/three/ModelingCanvas.vue'
// import { useProjectStore } from '@/stores/projectStore'
import { debounce } from 'lodash-es'

import resize from '@/utils/directives/resize'
import SolidTree from '@/components/three/SolidTree.vue'
import SubTools from '@/components/three/SubTools.vue'
// import { UploadFilled } from '@element-plus/icons-vue'
const vResize = resize
// const projectStore = useProjectStore()

const handleChangeFile = (e) => {
    // projectStore.activeScene.addModelByFile('glb', e.raw)
}
const handleResizeCanvas = debounce((el) => {
    // projectStore.activeScene.resize(el.width, el.height)
}, 200)
</script>

<style scoped lang="less">
.Modeling-wrap {
    width: 100%;
    height: 100vh;
    min-height: 400px;
    display: flex;
    flex-direction: column;

    .Modeling-Main {
        display: flex;
        flex: 1;
        width: 100%;
        .Modeling-sider {
            // background-color: tomato;
            width: 200px;
            min-width: 150px;
        }
        .Modeling-model {
            display: flex;
            flex-direction: column;
            flex: 1;
            // background-color: turquoise;
            .Modeling-canvas {
                display: flex;
                flex-direction: column;
                flex-grow: 1;
                min-height: 0;
                overflow: hidden;
                canvas {
                    flex: 1;
                }
            }
            .Modeling-footer {
                height: 40px;
                flex-shrink: 0;
                background-color: gainsboro;
            }
        }
    }
}
</style>
