"use client";

import type { ReactNode } from "react";
import styles from "./DataTable.module.css";

export type SortDirection = "asc" | "desc";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  width?: string;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  caption: string;
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
  compact?: boolean;
  sortKey?: string | null;
  sortDirection?: SortDirection;
  onSort?: (key: string) => void;
  onRowClick?: (row: T) => void;
  selectedRowKey?: string | null;
}

export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  emptyMessage = "No records found.",
  compact = false,
  sortKey = null,
  sortDirection = "asc",
  onSort,
  onRowClick,
  selectedRowKey = null,
}: DataTableProps<T>) {
  return (
    <div className={styles.wrapper}>
      <table
        className={`${styles.table} ${compact ? styles.compact : ""}`}
        aria-label={caption}
      >
        <thead>
          <tr>
            {columns.map((col) => {
              const alignClass =
                col.align === "right"
                  ? styles.alignRight
                  : col.align === "center"
                    ? styles.alignCenter
                    : "";
              const isSorted = sortKey === col.key;
              return (
                <th
                  key={col.key}
                  scope="col"
                  className={alignClass}
                  style={col.width ? { width: col.width } : undefined}
                  aria-sort={
                    col.sortable && isSorted
                      ? sortDirection === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                >
                  {col.sortable && onSort ? (
                    <button
                      type="button"
                      className={styles.sortButton}
                      onClick={() => onSort(col.key)}
                    >
                      <span>{col.header}</span>
                      {isSorted ? (
                        <span className={styles.sortIndicator} aria-hidden="true">
                          {sortDirection === "asc" ? "▲" : "▼"}
                        </span>
                      ) : null}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className={styles.emptyCell}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const key = rowKey(row);
              const isSelected = selectedRowKey === key;
              const rowClass = [
                onRowClick ? styles.rowInteractive : "",
                isSelected ? styles.rowSelected : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <tr
                  key={key}
                  className={rowClass || undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((col) => {
                    const alignClass =
                      col.align === "right"
                        ? styles.alignRight
                        : col.align === "center"
                          ? styles.alignCenter
                          : "";
                    return (
                      <td key={col.key} className={alignClass || undefined}>
                        {col.render(row)}
                      </td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
