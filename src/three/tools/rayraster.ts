import { Raycaster, Group, PerspectiveCamera, WebGLRenderer, Vector2 } from 'three'
class RayraseterTool {
    public raycaster: Raycaster
    constructor() {
        this.raycaster = new Raycaster()
    }

    // 检测模型
    public checkModel(para: {
        mouse: { x: number; y: number }
        group: Group
        renderer: WebGLRenderer
        camera: PerspectiveCamera
    }) {
        const { mouse, group, camera, renderer } = para
        // 计算标准化坐标
        const cX = renderer.domElement.offsetWidth
        const cY = renderer.domElement.offsetHeight

        const pos = new Vector2((mouse.x / cX) * 2 - 1, -(mouse.y / cY) * 2 + 1)
        // 执行光线投射
        this.raycaster.setFromCamera(pos, camera)
        const intersects = this.raycaster.intersectObjects([group], true)
        return intersects
    }
}
const rayTools = new RayraseterTool()

export default rayTools
