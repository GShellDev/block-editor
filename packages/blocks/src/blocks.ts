/**
 * Modelo universal de blocos — o coração do Block Editor.
 *
 * Página, parágrafo, to-do, imagem e linha de database são o mesmo
 * registro: id, type, properties, filhos ordenados e um pai usado
 * para herança de permissões. Tipos novos não exigem migração.
 */

export const BLOCK_TYPES = [
  "page",
  "paragraph",
  "heading_1",
  "heading_2",
  "heading_3",
  "bulleted_list_item",
  "numbered_list_item",
  "to_do",
  "toggle",
  "quote",
  "callout",
  "code",
  "divider",
  "image",
  "file",
  "embed",
  "column_list",
  "column",
  "database",
  "synced_block",
] as const;

export type BlockType = (typeof BLOCK_TYPES)[number];

/** Trecho de texto rico inline: texto + marcas (negrito, link, menção...). */
export interface RichTextSegment {
  text: string;
  marks?: Array<
    | { type: "bold" | "italic" | "underline" | "strikethrough" | "code" }
    | { type: "link"; href: string }
    | { type: "mention"; blockId: string }
  >;
}

export interface Block {
  id: string;
  workspaceId: string;
  /** Pai na árvore: herança de permissão e aninhamento. */
  parentId: string | null;
  type: BlockType;
  /** Atributos do tipo; quase todo bloco tem `title` (rich text). */
  properties: Record<string, unknown> & { title?: RichTextSegment[] };
  /** Fractional index: ordem entre irmãos sem renumerar a página. */
  position: string;
  /** Controle otimista de concorrência no salvamento. */
  version: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export function plainText(segments: RichTextSegment[] | undefined): string {
  return (segments ?? []).map((s) => s.text).join("");
}
