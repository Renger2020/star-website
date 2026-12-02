/**
 * 装饰性星空背景：纯 CSS 渐变 + 伪元素星点，无图片、无第三方请求。
 * 纯装饰 → aria-hidden，避免干扰屏幕阅读器。
 */
export function StarField() {
  return <div className="starfield" aria-hidden="true" />;
}
