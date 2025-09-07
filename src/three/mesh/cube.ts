import { Mesh, MeshBasicMaterial, BoxGeometry } from 'three'

export const createBoxMesh = (size: number[], material: MeshBasicMaterial) => {
    const geometry = new BoxGeometry(...size)
    return new Mesh(geometry, material)
}
