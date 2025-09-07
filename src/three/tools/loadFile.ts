import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/Addons.js'
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js'

const gltfLoader = new GLTFLoader()
const dracoLoader = new DRACOLoader()
dracoLoader.setDecoderPath('../../public/draco/')
gltfLoader.setDRACOLoader(dracoLoader)

export const loadModelFile = async (type: 'glb', file: File): Promise<GLTF> => {
    if (type === 'glb') {
        const url = URL.createObjectURL(file)
        try {
            const res = await loadGLB(url)
            if (res.code === '0') {
                return res.result! as GLTF
            } else {
                throw new Error(`模型加载失败，错误码: ${res.code}`)
            }
        } finally {
            URL.revokeObjectURL(url)
        }
    }
    throw new Error(`不支持的类型: ${type}`)
}

const loadGLB = (url: string) => {
    return new Promise<{ code: '0' | '1'; result: GLTF }>((res) => {
        gltfLoader.load(
            url,
            (gltf) => {
                res({ code: '0', result: gltf })
            },
            undefined,
            (error) => {
                console.log('error', error)
            }
        )
    })
}
