import SceneManager from '@/three/manager/sceneManager'
import type Solid from './solid'
import SolidTreeManager from '@/three/manager/solidTreeManager'
import type { TreeData } from '../interface/model'
import type { Mesh } from 'three'

export default class ModelProject {
    public projectId: string
    public projectName: string
    private solidTreeManager: SolidTreeManager
    scene: SceneManager
    solidMap: Map<number, Solid> = new Map()
    constructor(name: string, canvas: HTMLElement) {
        const scene = new SceneManager({ canvas })
        this.projectName = name
        this.projectId = scene.sceneId
        this.scene = scene
        const rootNode: TreeData = {
            id: scene.rootNodeId,
            label: 'root',
            path: 'root',
            type: 'group',
            children: []
        }
        this.solidTreeManager = new SolidTreeManager(rootNode)
    }
    getTreeNode = () => {
        return this.solidTreeManager.getTree()
    }
    addSolid = (path: string, Mesh: Mesh) => {
        const node = this.scene.addMesh(path, Mesh)
        return node
    }
}
