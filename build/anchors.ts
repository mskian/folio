type Node = { type: string; name?: string | null; children?: Node[] };

export function anchors() {
  function visit(node: Node) {
    if (
      node.name === "a" &&
      (node.type === "mdxJsxTextElement" || node.type === "mdxJsxFlowElement")
    )
      node.name = "NoteAnchor";
    node.children?.forEach(visit);
  }
  return visit;
}
