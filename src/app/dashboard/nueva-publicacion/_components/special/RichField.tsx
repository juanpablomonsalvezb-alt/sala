'use client'

import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'

// Solo párrafos, subtítulos, negritas, cursivas, listas y enlaces: nada de HTML libre.
export default function RichField({ label, value, onChange }: { label: string; value: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, codeBlock: false, code: false, horizontalRule: false, blockquote: false, strike: false, underline: false, link: { openOnClick: false } })],
    content: value,
    editorProps: { attributes: { class: 'min-h-[110px] px-3 py-2 text-[15px] leading-relaxed outline-none [&_p]:my-2 [&_h2]:text-[20px] [&_h2]:font-bold [&_h3]:font-bold [&_a]:underline', 'aria-label': label, role: 'textbox' } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
  })
  const tool = (text: string, run: () => void, on = false, name = text) => (
    <button key={name} type="button" aria-label={name} aria-pressed={on} onClick={run} className={`border border-[#DEDEDE] px-2 py-1 text-[12px] ${on ? 'bg-[#121212] text-white' : 'bg-white'}`}>{text}</button>
  )
  function link() {
    if (!editor) return
    const href = window.prompt('Dirección del enlace (https://… o #bloque). Vacío lo quita.', editor.getAttributes('link').href ?? '')
    if (href === null) return
    if (!href) editor.chain().focus().unsetLink().run()
    else if (/^(https:\/\/|#)/.test(href)) editor.chain().focus().setLink({ href }).run()
  }
  return (
    <div>
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#666]">{label}</span>
      <div className="border border-[#DEDEDE] bg-white">
        <div className="flex flex-wrap gap-1 border-b border-[#DEDEDE] p-1">
          {tool('N', () => editor?.chain().focus().toggleBold().run(), editor?.isActive('bold'), 'Negrita')}
          {tool('C', () => editor?.chain().focus().toggleItalic().run(), editor?.isActive('italic'), 'Cursiva')}
          {tool('Encabezado', () => editor?.chain().focus().toggleHeading({ level: 2 }).run(), editor?.isActive('heading', { level: 2 }))}
          {tool('Subtítulo', () => editor?.chain().focus().toggleHeading({ level: 3 }).run(), editor?.isActive('heading', { level: 3 }))}
          {tool('Lista', () => editor?.chain().focus().toggleBulletList().run(), editor?.isActive('bulletList'))}
          {tool('Enlace', link, editor?.isActive('link'))}
        </div>
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
