import { defineStore } from 'pinia'
import type { TreeData } from '@/tools/interface/model'
import { getNodeByPath } from '@/three/tools/treeData'

export const useTreeStore = defineStore('treeStore', {
    state: () => ({
        treeMap: new Map() as Map<number, TreeData>,
        solidTree: {
            id: 0,
            label: 'root',
            path: 'root',
            type: 'group',
            children: []
        } as TreeData
    }),
    getters: {},
    actions: {
        createTree(id: number) {
            const rootNode: TreeData = {
                id,
                label: 'root',
                path: 'root',
                type: 'group',
                children: []
            }
            this.treeMap.set(id, rootNode)
            this.solidTree = rootNode
        },
        addSolid(node: TreeData) {
            const targetPath = node.path.substring(0, node.path.lastIndexOf('/'))
            const targetNode = getNodeByPath([this.solidTree], targetPath)
            if (targetNode && Array.isArray(targetNode.children)) {
                targetNode.children.push(node)
            }
        }
    }
})
