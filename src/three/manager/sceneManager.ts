import {
    Scene,
    PerspectiveCamera,
    WebGLRenderer,
    Color,
    Group,
    Mesh,
    AmbientLight,
    DirectionalLight,
    Vector2,
    Camera,
    SRGBColorSpace,
    ACESFilmicToneMapping
} from 'three'
import {
    CopyShader,
    EffectComposer,
    FXAAShader,
    GammaCorrectionShader,
    OrbitControls,
    RenderPass,
    ShaderPass,
    TransformControls
} from 'three/examples/jsm/Addons.js'
import { createGridHelper } from '../helper/helper'
import rayTools from '../tools/rayraster'
import type { TreeData } from '@/tools/interface/model'
import ModelSelecter from '../tools/modelSelecter'
import { OutlinePass } from 'three/examples/jsm/Addons.js'
import { getNodeByPath } from '../tools/treeData'
import Solid from '@/tools/modeling/solid'
// interface

// 根节点分组
// type GroupType = 'model' | 'helper' | 'aux'

export default class SceneManager {
    // 渲染
    private scene: Scene
    private camera: PerspectiveCamera
    private renderer: WebGLRenderer

    private size: { width: number; height: number } = { width: 0, height: 0 }
    // 控制器
    private controls: OrbitControls
    private transformControls: TransformControls
    private composer: EffectComposer
    private outlinePass: OutlinePass
    // 动画 ---------------------------------------------------------------------
    private animationFrameId: number | null = null
    private lastTime: number = 0
    private frameInterval: number = 1000 / 60 // 默认60FPS
    // 数据 ---------------------------------------------------------------------
    public sceneId: string
    public rootNodeId: number = -999
    private solidTree: TreeData = {} as TreeData
    // 交互 ---------------------------------------------------------------------
    // 模型选择
    private modelSelecter: ModelSelecter
    constructor(para: { canvas: HTMLElement }) {
        // 渲染
        this.size.width = para.canvas.offsetWidth
        this.size.height = para.canvas.offsetHeight
        this.scene = this.initScene()
        this.camera = this.initCamera()
        this.renderer = this.initRenderer(para.canvas)
        this.composer = this.initComposer(this.renderer, this.scene, this.camera)
        this.outlinePass = this.initOutLinePass()
        // 控制器
        this.controls = this.initControls(para.canvas)
        this.transformControls = this.initTransformControls(para.canvas)
        this.modelSelecter = new ModelSelecter(this.scene, this.camera, this.outlinePass)

        //

        // 注册事件
        this.renderer.domElement.addEventListener('dblclick', this.clickModel.bind(this))
        this.renderer.domElement.addEventListener('resize', () => {
            console.log('resize')
        })
        this.transformControls.addEventListener('dragging-changed', (event) => {
            this.controls.enabled = !event.value
        })

        // 启动动画循环
        this.animate(60)
        // 记录信息
        this.sceneId = this.scene.uuid
    }
    // 初始化
    private initScene = () => {
        // 创建场景
        const scene = new Scene()
        // 设置背景
        scene.background = new Color('#403F3E')
        // 设置场景组
        const modelGroup = new Group()
        const helperGroup = new Group()
        const auxGroup = new Group()
        modelGroup.name = 'model'
        helperGroup.name = 'helper'
        auxGroup.name = 'aux'
        // 创建网格
        const gridHelper = createGridHelper()
        helperGroup.add(gridHelper)
        scene.add(modelGroup, helperGroup, auxGroup)
        this.rootNodeId = modelGroup.id
        this.solidTree = {
            id: modelGroup.id,
            label: 'root',
            path: 'root',
            type: 'group',
            children: []
        }
        // 场景设置
        scene.add(...this.setLight())

        return scene
    }
    // 设置相机
    private initCamera = () => {
        const camera = new PerspectiveCamera()
        camera.fov = 75 // 视野角度（默认 50）
        camera.aspect = this.size.width / this.size.height
        camera.near = 0.1 // 近裁截面（默认 0.1）
        camera.far = 2000 // 远裁截面（默认 2000）
        // 设置相机位置
        camera.position.z = 5
        camera.position.y = 2
        camera.position.x = 2
        camera.lookAt(0, 0, 0)
        camera.updateProjectionMatrix()
        return camera
    }
    // 渲染器
    private initRenderer = (canvas: HTMLElement) => {
        const renderer = new WebGLRenderer({
            canvas: canvas,
            antialias: true, // 开启硬件抗锯齿
            powerPreference: 'high-performance',
            precision: 'highp' // 高精度着色器
        })
        const { width, height } = this.size
        renderer.setSize(width, height)
        // 设置渲染器的像素比（pixel ratio
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        renderer.outputColorSpace = SRGBColorSpace
        renderer.toneMapping = ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.0
        return renderer
    }
    // 后处理 --------------------------------------------------------------------
    private initComposer = (renderer: WebGLRenderer, scene: Scene, camera: Camera) => {
        const composer = new EffectComposer(renderer)
        const renderPass = new RenderPass(scene, camera)
        composer.addPass(renderPass)
        // 3. Gamma校正解决场景变暗问题
        const gammaPass = new ShaderPass(GammaCorrectionShader)
        composer.addPass(gammaPass)

        // 4. FXAA抗锯齿
        const fxaaPass = new ShaderPass(FXAAShader)
        fxaaPass.uniforms['resolution'].value.set(
            1 / (this.size.width * this.renderer.getPixelRatio()),
            1 / (this.size.width * this.renderer.getPixelRatio())
        )
        composer.addPass(fxaaPass)
        // 5. 最终复制通道
        const copyPass = new ShaderPass(CopyShader)
        copyPass.renderToScreen = true
        composer.addPass(copyPass)
        return composer
    }
    private initOutLinePass = () => {
        const { width, height } = this.size
        const outlinePass = new OutlinePass(new Vector2(width, height), this.scene, this.camera)

        // 4. 配置轮廓参数
        outlinePass.edgeStrength = 3.0 // 轮廓强度
        outlinePass.edgeGlow = 0.5 // 轮廓发光
        outlinePass.edgeThickness = 1.0 // 轮廓厚度
        outlinePass.pulsePeriod = 0 // 脉动周期（0表示无脉动）
        outlinePass.visibleEdgeColor.set('#ffffff')
        outlinePass.hiddenEdgeColor.set(0xffff00)

        this.composer.addPass(outlinePass)
        return outlinePass
    }
    // 控制器
    private initControls = (canvas: HTMLElement) => {
        const controls = new OrbitControls(this.camera, canvas)
        controls.enableDamping = false
        return controls
    }
    private initTransformControls = (canvas: HTMLElement) => {
        const transformControls = new TransformControls(this.camera, canvas)
        const group = this.scene.getObjectByName('helper')
        if (group) {
            group.add(transformControls.getHelper())
        }
        return transformControls
    }
    // 动画
    private animate = (timestamp: number) => {
        // 初始化时间基准
        if (this.lastTime === 0) this.lastTime = timestamp

        // 计算时间差
        const delta = timestamp - this.lastTime

        // 达到帧间隔时更新
        if (delta >= this.frameInterval) {
            this.controls.update() // 更新控制器
            this.renderer.render(this.scene, this.camera)
            this.composer.render()
            this.lastTime = timestamp - (delta % this.frameInterval) // 避免时间漂移
        }

        // 持续请求下一帧
        this.animationFrameId = requestAnimationFrame(this.animate)
    }
    // 启动动画循环
    private startAnimation = () => {
        this.lastTime = 0 // 重置时间基准
        this.animationFrameId = requestAnimationFrame(this.animate)
    }
    // 光线
    private setLight = () => {
        // 1. 环境光
        const ambientLight = new AmbientLight(0xffffff, 2)

        // 3. 多方向平行光
        const directionalLight1 = new DirectionalLight(0xffffff, 0.6)
        directionalLight1.position.set(10, 10, 10).normalize()

        const directionalLight2 = new DirectionalLight(0xffffff, 0.6)
        directionalLight2.position.set(-10, -10, 5).normalize()

        const directionalLight3 = new DirectionalLight(0xffffff, 0.3)
        directionalLight3.position.set(-15, 5, -10).normalize()

        // 关闭所有光源阴影
        ;[ambientLight, directionalLight1, directionalLight2, directionalLight3].forEach((light) => {
            light.castShadow = false
        })

        return [ambientLight, directionalLight1, directionalLight2, directionalLight3]
        // this.scene.add(ambientLight, directionalLight1, directionalLight2, directionalLight3)
    }
    // ----------------------------------------------------------------------------------
    // 添加实体
    public addMesh = (path: string, mesh: Mesh) => {
        const model = new Solid(mesh, path)
        const node = {
            id: model.id,
            label: model.name,
            path: `root/${path}`,
            type: 'solid'
        } as TreeData
        const targetPath = node.path.substring(0, node.path.lastIndexOf('/'))
        const targetNode = getNodeByPath([this.solidTree], targetPath)
        if (targetNode && Array.isArray(targetNode.children)) {
            const targetGroup = this.scene.getObjectById(targetNode.id)
            if (targetGroup) {
                targetGroup.add(mesh)
                return node
            } else {
                throw new Error('场景中位建立该组未建立')
            }
        }
    }
    // 双击模型
    public clickModel = (event: MouseEvent) => {
        const mouse = { x: event.offsetX, y: event.offsetY }
        const group = this.scene.getObjectByName('model')
        if (!group) {
            throw new Error('modelgroup初始化错误')
        }
        if (!(group instanceof Group)) {
            throw new Error('modelgroup初始化错误') // true，且不会报错
        }
        const modelList = rayTools.checkModel({
            mouse,
            group: group,
            camera: this.camera,
            renderer: this.renderer
        })
        if (modelList.length === 0) {
            // 未选中模型, 取消选中状态
            console.log('未选中模型, 取消选中状态')
            this.modelSelecter.clearSelect()
            // this.outlinePass.selectedObjects = []
        } else {
            // 选中模型
            const model = modelList[0].object

            this.modelSelecter.addSelect(model as Mesh)
        }
    }
    // 选中模型
    public selectModel = (id: number) => {
        const model = this.scene.getObjectById(id)
        this.modelSelecter.addSelect(model as Mesh)
    }
    // 变换模型
    public transformModel = () => {
        const idList = this.modelSelecter.getSelectList()
        idList.forEach((mesh) => {
            this.transformControls.attach(mesh)
        })
        // this.controls.enabled = false
    }
    // 取消变换
    public closeTransform = () => {
        this.transformControls.detach()
    }
    //
    // 改变大小
    public resize = (width: number, height: number) => {
        const aspect = width / height
        this.renderer.setSize(width, height)
        if (this.camera.isPerspectiveCamera) {
            this.camera.aspect = aspect
            this.camera.updateProjectionMatrix()
        }
        this.renderer.render(this.scene, this.camera)
    }
}
