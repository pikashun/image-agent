/** IPC 客户端封装，Renderer 通过 preload 暴露的 window.api 通信 */

export function getApi(): typeof window.api {
  if (!window.api) {
    throw new Error('IPC API not available. Preload script may not be loaded.')
  }
  return window.api
}
