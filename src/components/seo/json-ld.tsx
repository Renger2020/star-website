/**
 * 结构化数据注入。
 * 用原生 script 标签 + JSON.stringify，避免引入额外序列化依赖；
 * 内容全部来自本地常量与数据，不含用户输入。
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // 数据来自受控常量，不涉及用户输入或富文本
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
