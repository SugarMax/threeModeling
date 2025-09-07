import * as three from 'three'
export const createTestMesh = () => {
    const geometry = new three.BoxGeometry()
    const material = new three.MeshStandardMaterial({ color: 0x00ff00 })
    const cube = new three.Mesh(geometry, material)
    cube.name = 'cube'

    const sphereGeometry = new three.SphereGeometry(1)
    const sphereMaterial = new three.MeshStandardMaterial({ color: 0xff0000 })
    const sphere = new three.Mesh(sphereGeometry, sphereMaterial)
    sphere.position.x = 2
    sphere.name = 'sphere'
    return { cube, sphere }
}
