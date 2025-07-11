'use client'

import { useEditor, EditorContent, BubbleMenu, Editor as IEditor, FloatingMenu } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Button } from '../ui/button'
import { Bold, ChartArea, ChevronDown, Code, Italic, Strikethrough } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BubbleButton } from './bubble.button'
import debounce from 'lodash.debounce'
import Heading from '@tiptap/extension-heading'
import { useCallback } from 'react'

interface EditorProps {
    onChange?: (data: string) => void
    content?: string
    disabled?: boolean
}

const Editor = ({ content = 'Adicione algo...', onChange, disabled }: EditorProps) => {

    const handleContentChange = useCallback(debounce(({ editor }: { editor: IEditor }) => {
        const content = editor.getHTML()
        onChange?.(content)
    }, 1000), [])

    const editor = useEditor({
        extensions: [
            StarterKit,
            Heading.configure({ levels: [1, 2, 3] })
        ],
        content: content,
        editorProps: {
            attributes: {
                class: 'prose outline-hidden'
            }
        },
        onUpdate: handleContentChange,
        immediatelyRender: false,
    })

    return (
        <>
            <EditorContent editor={editor} disabled={disabled} className='mx-auto' />

            {editor &&
                <FloatingMenu
                    editor={editor}
                    shouldShow={({ state }) => {
                        const { $from } = state.selection
                        const currentLineText = $from.nodeBefore?.textContent

                        return currentLineText === '/'
                    }}
                    className='py-2 px-1 shadow-xl border shadow-black/20 rounded-lg overflow-hidden flex flex-col gap-1 bg-white'
                >
                    <button className='flex items-center gap-2 p-1 hover:bg-muted'>
                        <img src={'http://www.notion.so/images/blocks/text/en-US.png'} alt="text" className='w-12 border rounded' />
                        <div className='flex flex-col text-left'>
                            <span className='text-sm'>Text</span>
                            <span className='text-xs'>Just writing with plain text</span>
                        </div>
                    </button>
                    <button
                        className='flex items-center gap-2 p-1 hover:bg-muted'
                    >
                        <img src={'http://www.notion.so/images/blocks/header.57a7576a.png'} alt="text" className='w-12 border rounded' />
                        <div className='flex flex-col text-left'>
                            <span className='text-sm'>Heading 1</span>
                            <span className='text-xs'>Big section head</span>
                        </div>
                    </button>
                    <button
                        className='flex items-center gap-2 p-1 hover:bg-muted'
                        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    >
                        <img src={'http://www.notion.so/images/blocks/header.57a7576a.png'} alt="text" className='w-12 border rounded' />
                        <div className='flex flex-col text-left'>
                            <span className='text-sm'>Heading 2</span>
                            <span className='text-xs'>Big section head</span>
                        </div>
                    </button>
                    <button
                        className='flex items-center gap-2 p-1 hover:bg-muted'
                        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                    >
                        <img src={'http://www.notion.so/images/blocks/header.57a7576a.png'} alt="text" className='w-12 border rounded' />
                        <div className='flex flex-col text-left'>
                            <span className='text-sm'>Heading 3</span>
                            <span className='text-xs'>Big section head</span>
                        </div>
                    </button>
                </FloatingMenu>
            }
            {editor &&
                <BubbleMenu editor={editor} className='shadow-xl border rounded-lg overflow-hidden flex space-x-2 z-10 bg-white'>
                    <Button className='p-2 text-sm font-medium leading-none' variant="ghost">
                        Text<ChevronDown />
                    </Button>
                    <Button className='' variant="ghost">
                        Comment<ChartArea />
                    </Button>
                    <BubbleButton
                        data-active={editor.isActive('bold')}
                        onClick={() => editor.chain().focus().toggleBold().run()}
                    >
                        <Bold />
                    </BubbleButton>
                    <BubbleButton
                        data-active={editor.isActive('italic')}
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                    >
                        <Italic />
                    </BubbleButton>
                    <BubbleButton
                        data-active={editor.isActive('strike')}
                        onClick={() => editor.chain().focus().toggleStrike().run()}
                    >
                        <Strikethrough />
                    </BubbleButton>
                    <BubbleButton
                        data-active={editor.isActive('code')}
                        onClick={() => editor.chain().focus().toggleCode().run()}
                    >
                        <Code />
                    </BubbleButton>
                </BubbleMenu>
            }
        </>
    )
}

export { Editor }