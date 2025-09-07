import { getModelMaterialNames } from '@/three/tools/modelData'
import * as THREE from 'three'
let idNum = 0
export default class Solid {
    // data
    public id: number // mesh uuid
    public path: string // solid树路径
    public name: string
    public materialNames: string[] // 材料名称

    constructor(mesh: THREE.Mesh, path: string) {
        this.id = mesh.id
        this.path = path
        if (mesh.name) {
            this.name = mesh.name
        } else {
            this.name = `solid_${idNum}`
            idNum++
        }
        this.materialNames = getModelMaterialNames(mesh)
    }
    // 修改模型 ---------------------------------------------------------
    /**
     * 替换实体
     */
    public changeModel = () => {
        // 1. uuid 2. materialName
    }
    // 获取信息 ---------------------------------------------------------
    /**
     * 获取材料名称
     */
    public getMaterial = () => {
        return this.materialNames
    }
}
