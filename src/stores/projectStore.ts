import type { TreeData } from '@/tools/interface/model'
import ModelProject from '@/tools/modeling/project'
import { defineStore } from 'pinia'

export const useProjectStore = defineStore('projectStore', {
    state: () => ({
        projectMap: new Map() as Map<string, ModelProject>,
        activeProject: '',
        activeTree: {
            id: 0,
            label: 'root',
            path: 'root',
            type: 'group',
            children: []
        } as TreeData
    }),
    getters: {},
    actions: {
        createProject(name: string, canvas: HTMLElement) {
            const project = new ModelProject(name, canvas)
            this.projectMap.set(project.projectId, project)
            this.activeProject = project.projectId
            this.activeTree = project.getTreeNode()
        },
        getProject() {
            const project = this.projectMap.get(this.activeProject)
            return project
        },
        getProjectModelTree() {
            const project = this.projectMap.get(this.activeProject)
            if (project) {
                return project.getTreeNode()
            } else {
                throw new Error('未初始化项目')
            }
        }
    }
})
