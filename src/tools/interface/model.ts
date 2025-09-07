export interface TreeData {
    id: number
    label: string
    path: string
    type: 'group' | 'solid'
    children?: TreeData[]
}
