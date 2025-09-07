import type { Mesh } from 'three'

export const getModelMaterialNames = (mesh: Mesh): string[] => {
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]

    return materials.map((mat) => {
        if (!mat) return 'Missing Material'
        if (typeof mat === 'string') return mat
        return mat.name || `Material_${mat.uuid}`
    })
}
