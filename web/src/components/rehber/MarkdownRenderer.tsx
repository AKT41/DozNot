import React from "react";
import Link from "next/link";

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Handles **bold**, *italic*, `code`, and [label](url) safely without dangerouslySetInnerHTML
  const pattern =
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(pattern);

  parts.forEach((part, idx) => {
    if (!part) return;
    if (part.startsWith("**") && part.endsWith("**")) {
      nodes.push(
        <strong key={idx} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    } else if (part.startsWith("*") && part.endsWith("*")) {
      nodes.push(
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    } else if (part.startsWith("`") && part.endsWith("`")) {
      nodes.push(
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-surface-tinted font-mono text-[0.88em] text-ink"
        >
          {part.slice(1, -1)}
        </code>
      );
    } else if (part.startsWith("[") && part.includes("](") && part.endsWith(")")) {
      const splitIdx = part.indexOf("](");
      const label = part.slice(1, splitIdx);
      const href = part.slice(splitIdx + 2, -1);
      const isSafe =
        href.startsWith("/") ||
        href.startsWith("https://") ||
        href.startsWith("http://");
      if (isSafe) {
        if (href.startsWith("/")) {
          nodes.push(
            <Link
              key={idx}
              href={href}
              className="text-accent font-medium underline underline-offset-4 hover:text-accent-hover"
            >
              {label}
            </Link>
          );
        } else {
          nodes.push(
            <a
              key={idx}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent font-medium underline underline-offset-4 hover:text-accent-hover"
            >
              {label}
            </a>
          );
        }
      } else {
        nodes.push(label);
      }
    } else {
      nodes.push(part);
    }
  });

  return nodes;
}

export function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Headings
    if (line.startsWith("## ")) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="font-display text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.015em] text-ink pt-6 pb-2"
        >
          {renderInline(line.slice(3))}
        </h2>
      );
      i += 1;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="font-display text-[22px] leading-snug text-ink pt-4 pb-1"
        >
          {renderInline(line.slice(4))}
        </h3>
      );
      i += 1;
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="my-5 rounded-xl bg-warn-soft border-l-4 border-warn px-4 py-3.5 text-[14.5px] leading-relaxed text-ink"
        >
          {renderInline(quoteLines.join(" "))}
        </blockquote>
      );
      continue;
    }

    // Table
    if (line.startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      if (tableLines.length >= 2) {
        const parseRow = (rowStr: string) =>
          rowStr
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((cell) => cell.trim());

        const headers = parseRow(tableLines[0]);
        const bodyRows = tableLines
          .slice(2)
          .filter((r) => !/^\|[\s\-:|]+\|$/.test(r))
          .map(parseRow);

        blocks.push(
          <div
            key={`tbl-${i}`}
            className="my-6 overflow-x-auto rounded-xl hairline-border bg-surface"
          >
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="bg-surface-tinted hairline-b">
                  {headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className="px-4 py-3 text-[12.5px] font-semibold text-ink whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-4 py-3 text-[13.5px] text-ink tabular-num"
                      >
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    // Unordered list
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-4 space-y-2.5 pl-5 list-disc marker:text-accent">
          {items.map((item, idx) => (
            <li key={idx} className="text-[16px] leading-[1.68] text-ink/90">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s/, ""));
        i += 1;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="my-4 space-y-2.5 pl-5 list-decimal marker:font-mono marker:text-accent marker:font-semibold"
        >
          {items.map((item, idx) => (
            <li key={idx} className="text-[16px] leading-[1.68] text-ink/90">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith(">") &&
      !lines[i].trim().startsWith("|") &&
      !lines[i].trim().startsWith("- ") &&
      !/^\d+\.\s/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    blocks.push(
      <p
        key={`p-${i}`}
        className="my-4 text-[16px] sm:text-[16.5px] leading-[1.72] text-ink/90"
      >
        {renderInline(paraLines.join(" "))}
      </p>
    );
  }

  return <div className="max-w-[72ch]">{blocks}</div>;
}
