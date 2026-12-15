import type { ReactNode } from "react";

// Inline markdown the approved copy uses: [text](href).
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (!m) return <span key={i}>{part}</span>;
        const href = m[2];
        const external = /^https?:\/\//.test(href);
        return (
          <a key={i} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {m[1]}
          </a>
        );
      })}
    </>
  );
}

export function Paragraphs({ body }: { body: string | string[] | undefined }) {
  const list = body === undefined ? [] : Array.isArray(body) ? body : [body];
  // The approved copy sometimes stores one sentence's inline link as its own array item
  // ("…described on the", "[cookie page](/cookies/)", ". Data is not sold…"). An item that
  // does not end a sentence continues the previous paragraph, so the sentence flows instead
  // of breaking around the link with its punctuation stranded on its own line.
  const merged: string[] = [];
  for (const part of list) {
    const previous = merged[merged.length - 1];
    if (previous !== undefined && !/[.!?:]["')\]]?$/.test(previous.trimEnd())) {
      merged[merged.length - 1] = previous.trimEnd() + part;
    } else {
      merged.push(part);
    }
  }
  return (
    <>
      {merged.map((p, i) => (
        <p key={i}><Rich text={p} /></p>
      ))}
    </>
  );
}

export type Item = string | { title?: string; body?: string; term?: string };

export function ItemList({ items, cards = false }: { items: Item[]; cards?: boolean }) {
  return (
    <ul className={cards ? "yp-items yp-items--cards" : "yp-items"}>
      {items.map((item, i) =>
        typeof item === "string" ? (
          <li key={i}><Rich text={item} /></li>
        ) : (
          <li key={i}>
            {item.title ? <strong className="yp-item-title"><Rich text={item.title} /></strong> : null}
            {item.body ? <><Rich text={item.body} /></> : null}
          </li>
        ),
      )}
    </ul>
  );
}

type Row = { cells: string[]; sourceUrl?: string };
export type TableData = { caption?: string; columns: string[]; rows: Row[]; lastCheckedAt?: string };

/** A real table: it scrolls inside its own box on a phone. */
export function DataTable({ table, checkedLabel, sourcesNote }: { table: TableData; checkedLabel: string; sourcesNote: string }) {
  return (
    <div className="ss-scroll">
      <table className="yp-table">
        {table.caption ? <caption>{table.caption}</caption> : null}
        <thead>
          <tr>{table.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i}>{row.cells.map((cell, j) => j === 0 ? <th key={j} scope="row">{row.sourceUrl ? <a href={row.sourceUrl} target="_blank" rel="noopener noreferrer">{cell}</a> : cell}</th> : <td key={j}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
      {table.lastCheckedAt ? (
        <p className="yp-checked">{checkedLabel} <time dateTime={table.lastCheckedAt}>{new Date(`${table.lastCheckedAt}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</time>. {sourcesNote}</p>
      ) : null}
    </div>
  );
}

export function Steps({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="yp-steps">
      {steps.map((s) => (
        <li key={s.title}>
          <h3>{s.title}</h3>
          <p><Rich text={s.body} /></p>
        </li>
      ))}
    </ol>
  );
}

export function SectionIndex({ sections, label }: { sections: { id: string; title: string }[]; label: string }) {
  return (
    <nav className="yp-index" aria-label={label}>
      <p>{label}</p>
      {sections.map((s) => (
        <a key={s.id} href={`#${s.id}`}>{s.title}</a>
      ))}
    </nav>
  );
}

export const unusedReactNode: ReactNode = null;
