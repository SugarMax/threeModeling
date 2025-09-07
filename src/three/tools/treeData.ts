import { Object3D } from 'three'
import type { TreeData } from '@/tools/interface/model'
const id = 1
export const convertGroupToTreeData = (scene: Object3D, path: string): TreeData => {
    const treeNode: TreeData = {
        id: scene.id, // 使用Three.js对象自身的唯一标识符
        label: scene.name || scene.uuid,
        path: 'root' + path,
        type: 'group'
    }

    if (scene.children && scene.children.length > 0) {
        treeNode.children = [] // 初始化children数组
        for (const child of scene.children) {
            // 对每个子对象递归调用此函数
            const path = `root/${child.name || id}`
            treeNode.children.push(convertGroupToTreeData(child, path))
        }
    }

    return treeNode
}
/**
 * 通过路径向树结构中添加节点
 * @param rootNode 树的根节点
 * @param pathStr 路径字符串，例如 'group1/subGroupA'
 * @param newNode 要添加的新节点对象
 * @returns 更新后的根节点（通常就是传入的 rootNode）
 */
export const addNode = (rootNode: TreeData, newNode: TreeData): TreeData => {
    const pathStr = newNode.path
    const pathSegments = pathStr.split('/').filter((segment) => segment.length > 0)
    pathSegments.pop()

    let currentNode = rootNode
    for (let i = 0; i < pathSegments.length; i++) {
        const segment = pathSegments[i]
        if (i === pathSegments.length - 1) {
            if (currentNode.children) {
                currentNode.children.push(newNode)
            } else {
                throw new Error('未知路径,添加失败')
            }
        } else {
            if (currentNode.children) {
                const nextNode = currentNode.children.find((child) => child.label === segment)
                if (nextNode) {
                    currentNode = nextNode
                } else {
                    throw new Error('未知路径,添加失败')
                }
            }
        }
    }
    return rootNode
}

export const getNodeByPath = (treeData: TreeData[], targetPath: string): TreeData | undefined => {
    // 遍历传入的树数据数组
    for (const node of treeData) {
        // 如果当前节点的 path 与目标路径匹配，直接返回该节点
        if (node.path === targetPath) {
            return node
        }
        // 如果当前节点有子节点，则递归地在子树中查找
        if (node.children && node.children.length > 0) {
            const foundInChildren = getNodeByPath(node.children, targetPath)
            // 如果在子树中找到了，就返回这个找到的节点
            if (foundInChildren) {
                return foundInChildren
            }
        }
    }
    // 如果遍历完所有节点都没有找到，返回 undefined
    return undefined
}
