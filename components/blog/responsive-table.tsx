import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

// Renders a markdown/JSX table and injects a per-cell label (from the header
// row) so CSS can turn each row into a labelled card on narrow screens.
// The labels are real DOM text (not CSS `::before`), so screen readers can read
// them at every viewport; they are hidden with CSS on wide screens.

type CellProps = { children?: ReactNode };

function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<CellProps>(node)) return nodeText(node.props.children);
  return "";
}

function labelsFromHead(head: ReactElement<CellProps>): string[] {
  const row = Children.toArray(head.props.children)[0];
  if (!isValidElement<CellProps>(row)) return [];
  return Children.toArray(row.props.children).map((cell) =>
    isValidElement<CellProps>(cell) ? nodeText(cell.props.children) : ""
  );
}

function injectRow(row: ReactElement<CellProps>, labels: string[]): ReactNode {
  const cells = Children.map(row.props.children, (cell, index) => {
    if (!isValidElement<CellProps>(cell) || cell.type !== "td") return cell;
    const label = labels[index] ?? "";
    return cloneElement(
      cell,
      {},
      label ? <span className="blog-table-card-label">{label}</span> : null,
      cell.props.children
    );
  });
  return cloneElement(row, {}, cells);
}

function injectLabels(children: ReactNode, labels: string[]): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement<CellProps>(child)) return child;
    if (child.type === "thead") return child;
    if (child.type === "tbody") {
      const rows = Children.map(child.props.children, (row) =>
        isValidElement<CellProps>(row) && row.type === "tr" ? injectRow(row, labels) : row
      );
      return cloneElement(child, {}, rows);
    }
    if (child.type === "tr") return injectRow(child, labels);
    return child;
  });
}

export function ResponsiveTable({
  label,
  children,
  ...rest
}: { label: string; children?: ReactNode } & Record<string, unknown>) {
  const elements = Children.toArray(children);
  const head = elements.find(
    (child): child is ReactElement<CellProps> =>
      isValidElement<CellProps>(child) && child.type === "thead"
  );
  const labels = head ? labelsFromHead(head) : [];
  const body = injectLabels(children, labels);

  return (
    <div className="blog-table-wrap">
      <table aria-label={label} {...rest}>
        <caption className="sr-only">{label}</caption>
        {body}
      </table>
    </div>
  );
}
