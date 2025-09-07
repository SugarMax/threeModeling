import type { Directive, DirectiveBinding } from 'vue'

// 扩展 HTMLElement 类型以包含自定义属性
declare global {
    interface HTMLElement {
        _resizeObserver?: ResizeObserver
    }
}

// 定义指令类型
const resizeDirective: Directive = {
    mounted(el: HTMLElement, binding: DirectiveBinding<(rect: DOMRectReadOnly) => void>) {
        // 获取回调函数
        const callback = binding.value

        // 创建 ResizeObserver 实例
        const observer = new ResizeObserver((entries: ResizeObserverEntry[]) => {
            if (entries[0]) {
                callback(entries[0].contentRect)
            }
        })

        // 将 observer 附加到元素
        observer.observe(el)
        el._resizeObserver = observer // 存储引用以便卸载时使用[3](@ref)
    },

    unmounted(el: HTMLElement) {
        // 清理 ResizeObserver[2,3](@ref)
        if (el._resizeObserver) {
            el._resizeObserver.disconnect()
            delete el._resizeObserver
        }
    }
}

export default resizeDirective
