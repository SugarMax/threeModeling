import * as THREE from 'three'
import {
    CopyShader,
    EffectComposer,
    FXAAShader,
    GammaCorrectionShader,
    OutlinePass,
    RenderPass,
    ShaderPass
} from 'three/examples/jsm/Addons.js'
import { createGridHelper } from '../helper/helper'

class SceneRenderer {
    private scene: THREE.Scene
    private camera: THREE.PerspectiveCamera
    private renderer: THREE.WebGLRenderer
    private composer: EffectComposer
    private outlinePass: OutlinePass
    private selectedObjects: THREE.Mesh[] = []

    constructor(canvas: HTMLCanvasElement) {
        this.scene = new THREE.Scene()
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            powerPreference: 'high-performance'
        })
        this.composer = new EffectComposer(this.renderer)
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        const resolution = new THREE.Vector2(window.innerWidth, window.innerHeight)
        this.outlinePass = new OutlinePass(resolution, this.scene, this.camera)
        // 使用颜色空间替代outputEncoding
        this.renderer.outputColorSpace = THREE.SRGBColorSpace
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping
        this.renderer.toneMappingExposure = 1.0

        this.setupComposer()
        this.setupScene()
    }

    private setupComposer() {
        this.composer = new EffectComposer(this.renderer)

        // 1. 渲染通道
        const renderPass = new RenderPass(this.scene, this.camera)
        this.composer.addPass(renderPass)

        // 2. 轮廓效果通道

        this.outlinePass.edgeStrength = 3.0 // 轮廓强度
        this.outlinePass.edgeGlow = 0.5 // 轮廓发光
        this.outlinePass.edgeThickness = 1.0 // 轮廓厚度
        this.outlinePass.pulsePeriod = 0 // 脉动周期（0表示无脉动）
        this.outlinePass.visibleEdgeColor.set('#ffffff') // 可见轮廓颜色
        this.outlinePass.hiddenEdgeColor.set('#190a05') // 隐藏轮廓颜色
        this.composer.addPass(this.outlinePass)

        // 3. Gamma校正解决场景变暗问题
        const gammaPass = new ShaderPass(GammaCorrectionShader)
        this.composer.addPass(gammaPass)

        // 4. FXAA抗锯齿
        const fxaaPass = new ShaderPass(FXAAShader)
        fxaaPass.uniforms['resolution'].value.set(
            1 / (window.innerWidth * this.renderer.getPixelRatio()),
            1 / (window.innerHeight * this.renderer.getPixelRatio())
        )
        this.composer.addPass(fxaaPass)

        // 5. 最终复制通道
        const copyPass = new ShaderPass(CopyShader)
        copyPass.renderToScreen = true
        this.composer.addPass(copyPass)
    }

    private setupScene() {
        this.scene.background = new THREE.Color('#403F3E')
        // 1. 环境光
        const ambientLight = new THREE.AmbientLight(0xffffff, 2)

        // 3. 多方向平行光
        const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.6)
        directionalLight1.position.set(10, 10, 10).normalize()

        const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.6)
        directionalLight2.position.set(-10, -10, 5).normalize()

        const directionalLight3 = new THREE.DirectionalLight(0xffffff, 0.3)
        directionalLight3.position.set(-15, 5, -10).normalize()

        // 关闭所有光源阴影
        ;[ambientLight, directionalLight1, directionalLight2, directionalLight3].forEach((light) => {
            light.castShadow = false
        })

        // return [ambientLight, directionalLight1, directionalLight2, directionalLight3]
        this.scene.add(ambientLight, directionalLight1, directionalLight2, directionalLight3)

        // 添加示例几何体
        const geometry = new THREE.BoxGeometry()
        const material = new THREE.MeshStandardMaterial({ color: 0x00ff00 })
        const cube = new THREE.Mesh(geometry, material)
        cube.name = 'cube'

        const sphereGeometry = new THREE.SphereGeometry(1)
        const sphereMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 })
        const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial)
        sphere.position.x = 2
        sphere.name = 'sphere'

        this.scene.add(cube, sphere)

        // 将物体添加到选中列表（将显示轮廓）
        this.selectedObjects.push(cube, sphere)
        this.outlinePass.selectedObjects = this.selectedObjects
        const gridHelper = createGridHelper()
        this.scene.add(gridHelper)
        this.camera.position.z = 5
        this.camera.position.y = 2
        this.camera.position.x = 2
    }

    public render() {
        this.composer.render()
    }

    public onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight
        this.camera.updateProjectionMatrix()
        this.renderer.setSize(window.innerWidth, window.innerHeight)
        this.composer.setSize(window.innerWidth, window.innerHeight)

        // 更新FXAA分辨率
        const fxaaPass = this.composer.passes.find((p) => p instanceof ShaderPass && p.uniforms['resolution'])
        if (fxaaPass) {
            ;(fxaaPass as ShaderPass).uniforms['resolution'].value.set(
                1 / (window.innerWidth * this.renderer.getPixelRatio()),
                1 / (window.innerHeight * this.renderer.getPixelRatio())
            )
        }
    }
}

export default class SceneViewModel {
    private renderer: SceneRenderer

    constructor(canvas: HTMLCanvasElement) {
        this.renderer = new SceneRenderer(canvas)
        window.addEventListener('resize', () => this.onResize())
        this.onResize() // 初始调整尺寸
    }

    private onResize() {
        this.renderer.onResize()
    }

    public animate() {
        const renderLoop = () => {
            requestAnimationFrame(renderLoop)
            this.renderer.render()
        }
        renderLoop()
    }
}
