import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

// Renders a semantic `<table>` and injects a per-cell label (taken from the
// header row) so CSS can turn each row into a labelled card on narrow screens.
//
// Two variants:
// - "blog":   light prose tables (labels: `.blog-table-card-label`, wrapper
//             `.blog-table-wrap`).
// - "dark":   app/simulator tables (labels: `.rt-label`, wrapper carries
//             `data-responsive-table`). See `app/globals.css`.
//
// Labels are real DOM text (not CSS `::before`) so screen readers can read them
// at every viewport; CSS hides them on wide screens where the header row shows.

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

function injectRow(
  row: ReactElement<CellProps>,
  labels: string[],
  labelClassName: string
): ReactNode {
  const cells = Children.map(row.props.children, (cell, index) => {
    if (!isValidElement<CellProps>(cell) || cell.type !== "td") return cell;
    const label = labels[index] ?? "";
    return cloneElement(
      cell,
      {},
      label ? <span className={labelClassName}>{label}</span> : null,
      cell.props.children
    );
  });
  return cloneElement(row, {}, cells);
}

function injectLabels(
  children: ReactNode,
  labels: string[],
  labelClassName: string
): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement<CellProps>(child)) return child;
    if (child.type === "thead") return child;
    if (child.type === "tbody") {
      const rows = Children.map(child.props.children, (row) =>
        isValidElement<CellProps>(row) && row.type === "tr"
          ? injectRow(row, labels, labelClassName)
          : row
      );
      return cloneElement(child, {}, rows);
    }
    if (child.type === "tr") return injectRow(child, labels, labelClassName);
    return child;
  });
}

interface ResponsiveTableProps {
  label: string;
  children?: ReactNode;
  /** "blog" (default) uses the prose classes; "dark" uses the app/simulator ones. */
  variant?: "blog" | "dark";
  /** Extra classes for the wrapper (e.g. borders/rounding in the simulator). */
  wrapperClassName?: string;
  [key: string]: unknown;
}

export function ResponsiveTable({
  label,
  children,
  variant = "blog",
  wrapperClassName,
  ...rest
}: ResponsiveTableProps) {
  const isDark = variant === "dark";
  const wrapper = wrapperClassName ?? (isDark ? "" : "blog-table-wrap");
  const labelClassName = isDark ? "rt-label" : "blog-table-card-label";

  const elements = Children.toArray(children);
  const head = elements.find(
    (child): child is ReactElement<CellProps> =>
      isValidElement<CellProps>(child) && child.type === "thead"
  );
  const labels = head ? labelsFromHead(head) : [];
  const body = injectLabels(children, labels, labelClassName);

  return (
    <div className={wrapper} data-responsive-table={isDark ? "" : undefined}>
      <table aria-label={label} {...rest}>
        <caption className="sr-only">{label}</caption>
        {body}
      </table>
    </div>
  );
}
