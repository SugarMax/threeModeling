import { GridHelper, Color } from 'three'

interface CreateGridHelperOptions {
    color?: string
    size?: [number, number] // [gridSize: 网格总长度, divisions: 分割段数]
}

/**
 * 创建带透明度的网格辅助对象
 * @param options 配置项
 * @param options.color 网格颜色（默认：'#ffffff'）
 * @param options.size 网格参数 [总长度, 分割段数]（默认：[100, 10]）
 * @returns 配置后的GridHelper实例
 */
export const createGridHelper = (options?: CreateGridHelperOptions) => {
    // 合并默认配置与用户配置
    const {
        color = '#ffffff',
        size = [100, 100] // [总长度, 分割段数]
    } = options || {}

    // 解构网格参数（添加安全校验）
    const [gridSize = 100, divisions = 10] = size

    // 创建网格辅助对象
    const gridHelper = new GridHelper(
        gridSize, // 网格总长度
        divisions, // 分割段数
        new Color(color) // 转换为Three.js颜色对象
    )

    // 配置材质透明度
    gridHelper.material.transparent = true
    gridHelper.material.opacity = 0.25

    return gridHelper
}
