import { Scene, Camera, Mesh, Material, MeshPhongMaterial, Color, DoubleSide } from 'three'
import type { OutlinePass } from 'three/examples/jsm/Addons.js'

interface selectModel_info {
    model: Mesh
    material: Material[] | Material
}

export default class ModelSelecter {
    private scene: Scene
    private camera: Camera
    private outlinePass: OutlinePass
    private selectMap: Map<string, selectModel_info> = new Map()
    private highlightColor: Color = new Color(0xffff00)
    private isMultiSelect: boolean = true
    constructor(scene: Scene, camera: Camera, outlinePass: OutlinePass) {
        this.scene = scene
        this.camera = camera
        this.outlinePass = outlinePass
    }
    public getSelectList = (): Mesh[] => {
        const arr = [] as Mesh[]
        this.selectMap.forEach((data) => {
            arr.push(data.model)
        })
        return arr
    }
    // 取消选择
    public clearSelect = () => {
        if (this.selectMap.size > 0) {
            this.selectMap.forEach((item) => {
                item.model.material = item.material
            })
        }
        this.selectMap.clear()
        this.outlinePass.selectedObjects = []
    }
    // 选择
    public addSelect = (mesh: Mesh) => {
        if (this.selectMap.get(mesh.uuid)) {
            return
        }
        const m = mesh.material
        if (!this.isMultiSelect) {
            this.clearSelect()
        }

        this.selectMap.set(mesh.uuid, { model: mesh, material: m })
        this.setHeight(mesh)
        this.outlinePass.selectedObjects = Array.from(this.selectMap.values(), (data) => data.model)
    }
    // 设置高亮
    private setHeight = (mesh: Mesh) => {
        const highlightMaterial = new MeshPhongMaterial({
            color: this.highlightColor,
            transparent: true,
            opacity: 1,
            emissive: this.highlightColor.clone().multiplyScalar(0.2),
            side: DoubleSide
        })
        mesh.material = highlightMaterial
    }
}
