"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Table, Code, Trash2 } from "lucide-react";

export type BlockType = "h2" | "h3" | "paragraph" | "list" | "quote";

export interface BlogRow {
  id: string;
  type: BlockType;
  label: string;
  body: string;
}

const escapeHtml = (str: string) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const formatInline = (text: string) =>
  text
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(
      /(^|[\s>])(https?:\/\/[^\s<]+)/g,
      '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>'
    );

export const rowsToHtml = (rows: BlogRow[]): string => {
  return rows
    .map((row) => {
      const label = row.label.trim();
      const body = row.body.trim();
      if (!label && !body) return "";

      switch (row.type) {
        case "h2":
          return `<h2>${escapeHtml(label || body)}</h2>`;
        case "h3":
          return `<h3>${escapeHtml(label || body)}</h3>`;
        case "list": {
          const items = body
            .split("\n")
            .map((line) => line.replace(/^[-•*]\s*/, "").trim())
            .filter(Boolean)
            .map((item) => `<li>${formatInline(item)}</li>`)
            .join("");
          const heading = label ? `<p><strong>${escapeHtml(label)}</strong></p>` : "";
          return items ? `${heading}<ul>${items}</ul>` : heading;
        }
        case "quote":
          return `<blockquote>${formatInline(body || label)}</blockquote>`;
        case "paragraph":
        default:
          if (label && body) {
            return `<p><strong>${escapeHtml(label)}:</strong> ${formatInline(body)}</p>`;
          }
          return `<p>${formatInline(body || label)}</p>`;
      }
    })
    .filter(Boolean)
    .join("\n");
};

export const htmlOrTextToRows = (raw: string): BlogRow[] => {
  const trimmed = (raw || "").trim();
  if (!trimmed) {
    return [{ id: `row-${Date.now()}`, type: "h2", label: "", body: "" }];
  }

  const rows: BlogRow[] = [];
  const makeId = (idx: number) => `row-${Date.now()}-${idx}`;

  if (/<(h[1-4]|p|ul|ol|blockquote)\b/i.test(trimmed)) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, "text/html");
    let idx = 0;
    doc.body.childNodes.forEach((node) => {
      if (node.nodeType !== Node.ELEMENT_NODE) {
        const text = (node.textContent || "").trim();
        if (text) {
          rows.push({ id: makeId(idx++), type: "paragraph", label: "", body: text });
        }
        return;
      }
      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();
      if (tag === "h1" || tag === "h2") {
        rows.push({ id: makeId(idx++), type: "h2", label: el.textContent?.trim() || "", body: "" });
      } else if (tag === "h3" || tag === "h4") {
        rows.push({ id: makeId(idx++), type: "h3", label: el.textContent?.trim() || "", body: "" });
      } else if (tag === "ul" || tag === "ol") {
        const items = Array.from(el.querySelectorAll("li"))
          .map((li) => li.textContent?.trim() || "")
          .filter(Boolean)
          .join("\n");
        rows.push({ id: makeId(idx++), type: "list", label: "", body: items });
      } else if (tag === "blockquote") {
        rows.push({ id: makeId(idx++), type: "quote", label: "", body: el.textContent?.trim() || "" });
      } else {
        const text = el.textContent?.trim() || "";
        if (text) {
          rows.push({ id: makeId(idx++), type: "paragraph", label: "", body: text });
        }
      }
    });
  } else {
    const normalized = trimmed
      .replace(/\s+(#{1,3}\s+)/g, "\n$1")
      .replace(/\s+(\*\*[^*]+:\*\*)/g, "\n$1");
    const lines = normalized.split("\n").map((l) => l.trim()).filter(Boolean);
    let idx = 0;
    let listBuffer: string[] = [];

    const flushList = () => {
      if (listBuffer.length > 0) {
        rows.push({ id: makeId(idx++), type: "list", label: "", body: listBuffer.join("\n") });
        listBuffer = [];
      }
    };

    for (const line of lines) {
      if (/^#{1,2}\s+/.test(line)) {
        flushList();
        rows.push({ id: makeId(idx++), type: "h2", label: line.replace(/^#{1,2}\s+/, ""), body: "" });
      } else if (/^###\s+/.test(line)) {
        flushList();
        rows.push({ id: makeId(idx++), type: "h3", label: line.replace(/^###\s+/, ""), body: "" });
      } else if (/^[-•*]\s+/.test(line)) {
        listBuffer.push(line.replace(/^[-•*]\s+/, ""));
      } else {
        flushList();
        const labelMatch = line.match(/^\*\*([^*]+?):\*\*\s*(.*)$/);
        if (labelMatch) {
          rows.push({
            id: makeId(idx++),
            type: "paragraph",
            label: labelMatch[1].trim(),
            body: labelMatch[2].trim(),
          });
        } else {
          rows.push({ id: makeId(idx++), type: "paragraph", label: "", body: line });
        }
      }
    }
    flushList();
  }

  return rows.length > 0
    ? rows
    : [{ id: `row-${Date.now()}`, type: "paragraph", label: "", body: trimmed }];
};

interface BlogTableEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export const BlogTableEditor = ({ value, onChange }: BlogTableEditorProps) => {
  const [mode, setMode] = useState<"table" | "raw">("table");
  const [rows, setRows] = useState<BlogRow[]>(() => htmlOrTextToRows(value));

  const syncRows = (nextRows: BlogRow[]) => {
    setRows(nextRows);
    onChange(rowsToHtml(nextRows));
  };

  const updateRow = (index: number, patch: Partial<BlogRow>) => {
    const next = rows.map((r, i) => (i === index ? { ...r, ...patch } : r));
    syncRows(next);
  };

  const addRow = (type: BlockType = "paragraph") => {
    syncRows([...rows, { id: `row-${Date.now()}-${rows.length}`, type, label: "", body: "" }]);
  };

  const removeRow = (index: number) => {
    const next = rows.filter((_, i) => i !== index);
    syncRows(next.length > 0 ? next : [{ id: `row-${Date.now()}`, type: "paragraph", label: "", body: "" }]);
  };

  const moveRow = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    syncRows(next);
  };

  const switchToTable = () => {
    setRows(htmlOrTextToRows(value));
    setMode("table");
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs text-muted uppercase tracking-wider">
          Blog Content (Structured Block Table)
        </label>
        <div className="inline-flex rounded-lg border border-line bg-mist p-0.5 text-xs">
          <button
            type="button"
            onClick={switchToTable}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-colors ${
              mode === "table" ? "bg-brand text-white" : "text-muted hover:text-ink"
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            Table View
          </button>
          <button
            type="button"
            onClick={() => setMode("raw")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-colors ${
              mode === "raw" ? "bg-brand text-white" : "text-muted hover:text-ink"
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            Raw HTML
          </button>
        </div>
      </div>

      {mode === "raw" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={8}
          className="w-full bg-mist/40 border border-line text-ink rounded-lg px-4 py-2 text-sm font-mono focus:outline-none focus:border-brand resize-y"
          placeholder="<h2>Section Heading</h2><p>Paragraph text...</p>"
        />
      ) : (
        <div className="border border-line rounded-xl overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-mist border-b border-line text-[11px] font-bold uppercase tracking-wider text-brand-mid">
                  <th className="px-3 py-2.5 border-r border-line w-10 text-center">#</th>
                  <th className="px-3 py-2.5 border-r border-line w-36">Format</th>
                  <th className="px-3 py-2.5 border-r border-line w-48">Heading / Label</th>
                  <th className="px-3 py-2.5 border-r border-line">Content / Details</th>
                  <th className="px-3 py-2.5 w-24 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((row, idx) => (
                  <tr key={row.id} className="align-top hover:bg-mist/30">
                    <td className="px-2 py-2.5 border-r border-line text-center text-xs font-semibold text-muted">
                      {idx + 1}
                    </td>
                    <td className="p-1.5 border-r border-line">
                      <select
                        value={row.type}
                        onChange={(e) => updateRow(idx, { type: e.target.value as BlockType })}
                        className="w-full bg-mist/50 border border-line text-ink rounded-md px-2 py-1.5 text-xs font-medium focus:outline-none"
                      >
                        <option value="h2">Heading (H2)</option>
                        <option value="h3">Subheading (H3)</option>
                        <option value="paragraph">Paragraph</option>
                        <option value="list">Bullet List</option>
                        <option value="quote">Quote</option>
                      </select>
                    </td>
                    <td className="p-1.5 border-r border-line">
                      <input
                        type="text"
                        value={row.label}
                        onChange={(e) => updateRow(idx, { label: e.target.value })}
                        placeholder={
                          row.type === "h2" || row.type === "h3"
                            ? "Enter heading..."
                            : "Optional label"
                        }
                        className="w-full bg-white border border-line text-ink rounded-md px-2.5 py-1.5 text-xs focus:outline-none"
                      />
                    </td>
                    <td className="p-1.5 border-r border-line">
                      {row.type === "h2" || row.type === "h3" ? (
                        <div className="px-2 py-1.5 text-[11px] text-muted italic">
                          Uses Heading / Label column
                        </div>
                      ) : (
                        <textarea
                          value={row.body}
                          onChange={(e) => updateRow(idx, { body: e.target.value })}
                          rows={row.type === "list" ? 3 : 2}
                          placeholder={
                            row.type === "list"
                              ? "One bullet item per line..."
                              : "Write paragraph or details..."
                          }
                          className="w-full bg-white border border-line text-ink rounded-md px-2.5 py-1.5 text-xs focus:outline-none resize-y"
                        />
                      )}
                    </td>
                    <td className="p-1.5 text-center">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveRow(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded text-muted hover:bg-mist hover:text-brand disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveRow(idx, 1)}
                          disabled={idx === rows.length - 1}
                          className="p-1 rounded text-muted hover:bg-mist hover:text-brand disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeRow(idx)}
                          className="p-1 rounded text-muted hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 bg-mist/50 border-t border-line">
            <button
              type="button"
              onClick={() => addRow("h2")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-line text-xs font-medium text-brand-mid hover:bg-brand-tint"
            >
              <Plus className="w-3 h-3" /> Heading
            </button>
            <button
              type="button"
              onClick={() => addRow("h3")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-line text-xs font-medium text-brand-mid hover:bg-brand-tint"
            >
              <Plus className="w-3 h-3" /> Subheading
            </button>
            <button
              type="button"
              onClick={() => addRow("paragraph")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-line text-xs font-medium text-brand-mid hover:bg-brand-tint"
            >
              <Plus className="w-3 h-3" /> Paragraph
            </button>
            <button
              type="button"
              onClick={() => addRow("list")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-line text-xs font-medium text-brand-mid hover:bg-brand-tint"
            >
              <Plus className="w-3 h-3" /> Bullet List
            </button>
            <button
              type="button"
              onClick={() => addRow("quote")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-line text-xs font-medium text-brand-mid hover:bg-brand-tint"
            >
              <Plus className="w-3 h-3" /> Quote
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

