'use client'

import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'

export const DropdownField = createContext<{ label: string; required?: boolean } | null>(null)

type Props = {
  options: readonly string[]
  label?: string
  placeholder?: string
  emptyMessage?: string
  disabled?: boolean
  action?: { label: string; run: () => void }
} & ({ multiple: true; value: string[]; change: (value: string[]) => void } | { multiple?: false; value: string; change: (value: string) => void })

export default function Dropdown(props: Props) {
  const { options, label, placeholder, emptyMessage, action } = props
  const values = props.multiple ? props.value : props.value ? [props.value] : []
  const field = useContext(DropdownField)
  const name = label ?? field?.label
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const keys = useRef({ text: '', time: 0 })
  const [position, setPosition] = useState<CSSProperties | null>(null)
  const [active, setActive] = useState(0)
  const open = position !== null
  const emptyChoice = placeholder && !field?.required && !action ? [{ value: '', label: placeholder }] : []
  const rows = [...emptyChoice, ...options.map(value => ({ value, label: value }))]
  const count = rows.length + (action ? 1 : 0)
  const selected = rows.findIndex(row => values.includes(row.value) || (!values.length && row.value === ''))
  const activeId = `${id}-option-${Math.min(active, count - 1)}`

  function measure() {
    const rect = trigger.current?.getBoundingClientRect()
    if (!rect) return
    const viewportWidth = document.documentElement.clientWidth
    const viewportHeight = window.innerHeight
    const below = viewportHeight - rect.bottom - 14
    const above = rect.top - 14
    const height = Math.min(count * 44 + 10 + (!options.length && emptyMessage ? 42 : 0), 280)
    const flip = below < height && above > below
    const width = Math.min(rect.width, viewportWidth - 16)
    setPosition({
      left: Math.min(Math.max(rect.left, 8), viewportWidth - width - 8),
      width,
      maxHeight: Math.max(48, Math.min(280, flip ? above : below)),
      ...(flip ? { bottom: viewportHeight - rect.top + 6 } : { top: rect.bottom + 6 }),
    })
  }

  function show(index = Math.max(0, selected)) {
    if (!count) return
    keys.current = { text: '', time: 0 }
    setActive(index)
    measure()
  }

  function choose(index: number) {
    const row = rows[index]
    if (!row && (!action || index !== rows.length)) return
    if (row && props.multiple) {
      setActive(index)
      props.change(row.value === '' ? [] : values.includes(row.value) ? values.filter(value => value !== row.value) : [...values, row.value])
      trigger.current?.focus({ preventScroll: true })
      return
    }
    setPosition(null)
    trigger.current?.focus({ preventScroll: true })
    if (row && !props.multiple) props.change(row.value)
    else action?.run()
  }

  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent) {
      if (!(event.target instanceof Node)) return
      if (!trigger.current?.contains(event.target) && !popup.current?.contains(event.target)) setPosition(null)
    }
    function moved(event: Event) {
      if (event.target instanceof Node && (popup.current?.contains(event.target) || !event.target.contains(trigger.current))) return
      const rect = trigger.current?.getBoundingClientRect()
      const container = event.target instanceof Element ? event.target.getBoundingClientRect() : null
      if (!rect || rect.bottom <= Math.max(0, container?.top ?? 0) || rect.top >= Math.min(window.innerHeight, container?.bottom ?? window.innerHeight)) {
        setPosition(null)
        return
      }
      measure()
    }
    document.addEventListener('pointerdown', outside)
    window.addEventListener('scroll', moved, true)
    window.addEventListener('resize', moved)
    return () => {
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('scroll', moved, true)
      window.removeEventListener('resize', moved)
    }
  }, [open])

  useEffect(() => {
    if (!open || !popup.current) return
    const row = document.getElementById(activeId)
    if (!row) return
    const frame = popup.current.getBoundingClientRect()
    const item = row.getBoundingClientRect()
    if (item.bottom > frame.bottom - 4) popup.current.scrollTop += item.bottom - frame.bottom + 4
    else if (item.top < frame.top + 4) popup.current.scrollTop -= frame.top + 4 - item.top
  }, [open, activeId])

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault()
        const down = event.key === 'ArrowDown'
        if (!open) show(selected >= 0 ? selected : down ? 0 : count - 1)
        else setActive(index => Math.max(0, Math.min(count - 1, index + (down ? 1 : -1))))
        return
      }
      case 'Home':
      case 'End': {
        if (!open) return
        event.preventDefault()
        setActive(event.key === 'Home' ? 0 : count - 1)
        return
      }
      case 'Enter':
      case ' ': {
        event.preventDefault()
        if (open) choose(Math.min(active, count - 1))
        else show()
        return
      }
      case 'Escape':
        if (open) { event.preventDefault(); event.stopPropagation(); setPosition(null) }
        return
      case 'Tab':
        setPosition(null)
        return
      default: {
        if (event.key.length !== 1 || event.altKey || event.ctrlKey || event.metaKey) return
        const now = Date.now()
        const key = event.key.toLocaleLowerCase()
        const text = now - keys.current.time < 650 ? keys.current.text + key : key
        const prefix = [...text].every(letter => letter === key) ? key : text
        const labels = [...rows.map(row => row.label), ...(action ? [action.label] : [])]
        const start = prefix.length === 1 ? (open ? active : selected) + 1 : (open ? active : Math.max(0, selected))
        const match = labels.map((_, i) => (Math.max(0, start) + i) % count)
          .find(i => labels[i].toLocaleLowerCase().startsWith(prefix))
        if (match === undefined) return
        event.preventDefault()
        if (!open) show(match)
        else setActive(match)
        keys.current = { text, time: now }
      }
    }
  }

  const renderRow = (text: string, index: number, isAction = false) => {
    const checked = !isAction && (values.includes(rows[index]?.value) || (!values.length && rows[index]?.value === ''))
    return <div
      key={index}
      id={`${id}-option-${index}`}
      role="option"
      aria-selected={checked}
      onMouseDown={event => event.preventDefault()}
      onClick={() => choose(index)}
      className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2.5 text-sm leading-5 ${
        isAction ? 'font-semibold text-action' : checked ? 'font-semibold text-action' : 'font-medium text-ink'
      } ${active === index ? 'bg-[#eaf2ff] ring-1 ring-inset ring-[#a8c7fb]' : checked ? 'bg-[#f2f6ff] hover:bg-[#eaf2ff]' : 'hover:bg-canvas'}`}
    >
      <span className="flex min-w-0 items-center gap-2.5 wrap-break-word">
        {isAction && <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#e1ecff]"><Mark kind="plus" /></span>}
        <span className="min-w-0">{text}</span>
      </span>
      {checked && <Mark kind="check" />}
    </div>
  }

  return <>
    <button
      ref={trigger}
      type="button"
      role="combobox"
      aria-label={name}
      aria-required={field?.required || undefined}
      aria-expanded={open}
      aria-haspopup="listbox"
      aria-controls={open ? `${id}-list` : undefined}
      aria-activedescendant={open ? activeId : undefined}
      disabled={props.disabled || !count}
      onBlur={() => setPosition(null)}
      onClick={() => open ? setPosition(null) : show()}
      onKeyDown={onKeyDown}
      className={`flex min-h-11 w-full min-w-0 items-center justify-between gap-3 rounded-lg border bg-white px-3 text-left text-sm font-medium motion-safe:transition-colors ${
        open ? 'border-action ring-2 ring-[#dbe8ff]' : 'border-[#cfd9e5] enabled:hover:border-[#8da8cb]'
      } disabled:bg-[#f8faff] ${values.length ? 'text-ink' : 'text-muted'}`}
    >
      <span className="min-w-0 truncate" title={values.join(', ')}>{values.length ? values.join(', ') : placeholder ?? 'Select an option'}</span>
      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded text-muted ${open ? 'bg-[#edf4ff] text-action' : ''}`}><Mark kind="chevron" flipped={open} /></span>
    </button>
    {position && count > 0 && createPortal(
      <div
        ref={popup}
        id={`${id}-list`}
        role="listbox"
        aria-multiselectable={props.multiple || undefined}
        aria-label={name}
        style={position}
        className="fixed z-50 overscroll-contain overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-[0_10px_28px_#17243a24,0_2px_6px_#17243a0d]"
      >
        {!options.length && emptyMessage && <p className="px-3 py-2.5 text-sm text-muted">{emptyMessage}</p>}
        {rows.map((row, index) => renderRow(row.label, index))}
        {action && <div role="presentation" className="mt-1 border-t border-line pt-1">{renderRow(action.label, rows.length, true)}</div>}
      </div>,
      document.body,
    )}
  </>
}

function Mark({ kind, flipped }: { kind: 'plus' | 'check' | 'chevron'; flipped?: boolean }) {
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${flipped ? 'rotate-180' : ''}`}>
    <path d={kind === 'check' ? 'm5 12 4 4L19 6' : kind === 'plus' ? 'M12 5v14M5 12h14' : 'm6 9 6 6 6-6'} />
  </svg>
}
