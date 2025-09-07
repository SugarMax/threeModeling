import type { Directive } from 'vue'

type HandlerPosition = 'right ' | 'bottom'

type HandlerType = HandlerPosition | 'bottom-right'

const baseStyle = `
    position: absolute;
    opacity: 0;
    transition: opacity 0.3s;`

const createHandler = (type: HandlerPosition, css: string) => {
    const handlerEl = document.createElement('div')
    let cssText = ''
    cssText = css + baseStyle
    if (type === 'bottom') {
        cssText += `${type}: 0; width: 100%; height: 4px; cursor: row-resize;`
    } else {
        cssText += `top: 0; ${type}: 0; height: 100%; width: 4px; cursor: col-resize;`
    }

    handlerEl.style.cssText = cssText

    // 设置透明度
    handlerEl.addEventListener('mouseenter', () => {
        handlerEl.style.opacity = '1'
    })
    handlerEl.addEventListener('mouseleave', () => {
        handlerEl.style.opacity = '0'
    })

    // 拖拽位置
    handlerEl.addEventListener('mousedown', () => {})

    return handlerEl
}

const drag: Directive = {
    mounted(el, binding) {
        const minWidth = binding.value?.minWidth || 0
        const maxWidth = binding.value?.maxWidth || 0
        const minHeight = binding.value?.minHeight || 0
        const maxHeight = binding.value?.maxHeight || 0
        const color = binding.value?.color || '#d6d6d6'
        const type = (binding.value?.type as HandlerType) || 'top'
        const cssText = `background: ${color};`

        // 拖拽数据
        const startP = { x: 0, y: 0 }
        const size = { width: 0, height: 0 }
        // 拖拽方法
        const onMouseMove = (e: MouseEvent) => {
            if (type === 'bottom') {
                const moveY = e.clientY - startP.y
                const newHeight = size.height + moveY
                if (maxHeight === 0 && minHeight === 0) {
                    el.style.height = `${newHeight}px`
                } else if (maxHeight > 0 && minHeight < newHeight && newHeight < maxHeight) {
                    el.style.height = `${newHeight}px`
                }
            } else {
                const moveX = e.clientX - startP.x
                const newWidth = size.width + moveX
                if (maxWidth === 0 && minWidth === 0) {
                    el.style.width = `${newWidth}px`
                } else if (maxWidth > 0 && minWidth < newWidth && newWidth < maxWidth) {
                    el.style.width = `${newWidth}px`
                }
            }
        }
        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove)
            document.removeEventListener('mouseup', onMouseUp)
        }
        // 创建handler
        const list = type.split('-')
        list.forEach((item) => {
            const e = createHandler(item as HandlerPosition, cssText)
            e.addEventListener('mousedown', (e: MouseEvent) => {
                startP.x = e.clientX
                startP.y = e.clientY
                size.width = el.clientWidth
                size.height = el.clientHeight
                document.addEventListener('mousemove', onMouseMove)
                document.addEventListener('mouseup', onMouseUp)
                e.preventDefault()
            })
            el.appendChild(e)
        })

        el.style.position = 'relative'
    }
}

export default drag
