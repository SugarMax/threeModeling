import type { TreeData } from '@/tools/interface/model'
import { getNodeByPath } from '../tools/treeData'

export default class SolidTreeManager {
    rootNode: TreeData
    constructor(node: TreeData) {
        this.rootNode = node
    }
    addSolid = (node: TreeData) => {
        const targetPath = node.path.substring(0, node.path.lastIndexOf('/'))
        const targetNode = getNodeByPath([this.rootNode], targetPath)
        if (targetNode && Array.isArray(targetNode.children)) {
            targetNode.children.push(node)
        }
    }
    getTree() {
        return this.rootNode
    }
}
