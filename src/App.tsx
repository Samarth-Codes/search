import { useEffect, useMemo, useRef, useState, type ReactNode, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Loader2, Search, Link as LinkIcon, ExternalLink, Paperclip, UserRound, MessageCircleMore, List as ListIcon, Grid2X2, Users, FileText, Settings2, MessageCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './index.css'

type Kind = 'all' | 'files' | 'people' | 'chats' | 'lists'

type Result = {
  id: string
  kind: 'file' | 'person' | 'chat' | 'list'
  title: string
  subtitle?: string
  metaRight?: string
}

const DATA: Result[] = [
  { id: '1', kind: 'person', title: 'Caroline Dribbsson', subtitle: 'Unarchived', metaRight: 'Active 1w ago' },
  { id: '2', kind: 'person', title: 'Adam Cardibean', subtitle: '', metaRight: 'Active 1w ago' },
  { id: '3', kind: 'file', title: 'final_dribbble_presentation.jpg', subtitle: 'in Presentations · Edited 1w ago', metaRight: '' },
  { id: '4', kind: 'person', title: 'Margareth Cendrígssøn', subtitle: 'Active 2w ago', metaRight: '' },
  { id: '5', kind: 'file', title: 'dribbble.animation.avi', subtitle: 'in Videos · Added 1y ago', metaRight: '' },
  { id: '6', kind: 'file', title: 'Dribbble Folder', subtitle: 'in Projects · Edited 2m ago · 12 Files', metaRight: '' },
  { id: '7', kind: 'chat', title: 'Design sync with team', subtitle: 'in Chats · Yesterday', metaRight: '' },
  { id: '8', kind: 'chat', title: 'Product feedback thread', subtitle: 'in Chats · 2d ago', metaRight: '' },
  { id: '9', kind: 'list', title: 'Brand Assets Checklist', subtitle: 'List · 7 items', metaRight: '' }
]

function tabToKind(t: Kind): Result['kind'] | null {
  if (t === 'files') return 'file'
  if (t === 'people') return 'person'
  if (t === 'chats') return 'chat'
  if (t === 'lists') return 'list'
  return null
}

function useFilteredResults(query: string, tab: Kind, toggles: { files: boolean; people: boolean; chats: boolean; lists: boolean }) {
  return useMemo(() => {
    const q = query.trim().toLowerCase()
    let allowed: Array<Result['kind']> = []
    if (toggles.files) allowed.push('file')
    if (toggles.people) allowed.push('person')
    if (toggles.chats) allowed.push('chat')
    if (toggles.lists) allowed.push('list')
    let base = DATA.filter(r => allowed.includes(r.kind))
    const k = tabToKind(tab)
    if (k) base = base.filter(r => r.kind === k)
    if (!q) return base
    return base.filter(r => r.title.toLowerCase().includes(q))
  }, [query, tab, toggles])
}

function App() {
  const [query, setQuery] = useState('Drib')
  const [tab, setTab] = useState<Kind>('all')
  const [openSettings, setOpenSettings] = useState(false)
  const [showChats, setShowChats] = useState(false)
  const [showLists, setShowLists] = useState(false)
  const [showFiles, setShowFiles] = useState(true)
  const [showPeople, setShowPeople] = useState(true)
  const [loading, setLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState<number>(-1)
  const settingsRef = useRef<HTMLDivElement | null>(null)
  const underlineRef = useRef<HTMLDivElement | null>(null)

  const results = useFilteredResults(query, tab, { files: showFiles, people: showPeople, chats: showChats, lists: showLists })

  // detect query change -> show loading
  const lastQueryRef = useRef(query)
  if (lastQueryRef.current !== query) {
    lastQueryRef.current = query
    setLoading(true)
    setTimeout(()=> setLoading(false), 500) // smooth delay
  }

  // ...

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setQuery('')
    }
  }

  // counts for tabs (respect current query and toggles, independent of selected tab)
  const baseForCounts = useMemo(() => {
    const q = query.trim().toLowerCase()
    const allowed: Array<Result['kind']> = [
      ...(showFiles ? ['file'] as const : []),
      ...(showPeople ? ['person'] as const : []),
      ...(showChats ? ['chat'] as const : []),
      ...(showLists ? ['list'] as const : []),
    ]
    let base = DATA.filter(r => allowed.includes(r.kind))
    if (q) base = base.filter(r => r.title.toLowerCase().includes(q))
    return base
  }, [query, showFiles, showPeople, showChats, showLists])

  type TabDef = { id: Kind; icon: ReactNode; label: string; count: number }
  const tabs: TabDef[] = useMemo(() => {
    const allCount = baseForCounts.length
    const filesCount = baseForCounts.filter(r => r.kind === 'file').length
    const peopleCount = baseForCounts.filter(r => r.kind === 'person').length
    const chatsCount = baseForCounts.filter(r => r.kind === 'chat').length
    const listsCount = baseForCounts.filter(r => r.kind === 'list').length
    const list: TabDef[] = [
      { id: 'all', icon: <Grid2X2 size={14} />, label: 'All', count: allCount },
    ]
    if (showFiles) list.push({ id: 'files', icon: <FileText size={14} />, label: 'Files', count: filesCount })
    if (showPeople) list.push({ id: 'people', icon: <Users size={14} />, label: 'People', count: peopleCount })
    if (showChats) list.push({ id: 'chats', icon: <MessageCircle size={14} />, label: 'Chats', count: chatsCount })
    if (showLists) list.push({ id: 'lists', icon: <ListIcon size={14} />, label: 'Lists', count: listsCount })
    return list
  }, [baseForCounts, showFiles, showPeople, showChats, showLists])

  // Ensure selected tab is valid when sections are toggled off
  useEffect(() => {
    if (tab === 'files' && !showFiles) setTab('all')
    if (tab === 'people' && !showPeople) setTab('all')
    if (tab === 'chats' && !showChats) setTab('all')
    if (tab === 'lists' && !showLists) setTab('all')
  }, [tab, showFiles, showPeople, showChats, showLists])

  return (
    <div className="container">
      <motion.div 
        className="card" 
        initial={{ y: 20, opacity: 0, scale: 0.98 }} 
        animate={{ y: 0, opacity: 1, scale: 1 }} 
        transition={{ type: 'spring', stiffness: 120, damping: 18 }}
      >
        <div className="search-header row" style={{ position: 'relative' }}>
          {/* Search icon -> loader when typing */}
          <motion.div
            className="icon"
            animate={loading ? { rotate: 360 } : { rotate: 0 }}
            transition={loading ? { repeat: Infinity, ease: "linear", duration: 1 } : {}}
          >
            {loading ? <Loader2 size={18} /> : <Search size={18} />}
          </motion.div>

          <input 
            className="search-input" 
            value={query} 
            onChange={(e)=>{ setQuery(e.target.value); }} 
            onKeyDown={handleKeyDown} 
            placeholder="Search…" 
          />

          {/* Settings popover */}
          <div ref={settingsRef} style={{ position:'relative' }}>
            <button className="subtle-btn" aria-label="Settings" onClick={()=>setOpenSettings(v=>!v)}>
              <Settings2 size={16} />
            </button>
            <AnimatePresence>
              {openSettings && (
                <motion.div 
                  className="settings-popover" 
                  initial={{ opacity: 0, y: -8 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -8 }} 
                  transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                >
                  <SettingsRow icon={<Paperclip size={16}/>} label="Files" hasToggle checked={showFiles} onChange={()=>setShowFiles(v=>!v)} />
                  <SettingsRow icon={<UserRound size={16}/>} label="People" hasToggle checked={showPeople} onChange={()=>setShowPeople(v=>!v)} />
                  <SettingsRow icon={<MessageCircleMore size={16}/>} label="Chats" hasToggle checked={showChats} onChange={()=>setShowChats(v=>!v)} />
                  <SettingsRow icon={<ListIcon size={16}/>} label="Lists" hasToggle checked={showLists} onChange={()=>setShowLists(v=>!v)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button className="clear-link" onClick={()=>{ setQuery(''); }}>
            Clear
          </button>
        </div>

        {/* Tabs */}
        {query && (
          <div className="tabs">
            {tabs.map((t) => (
              <button key={t.id} className={`tab ${tab===t.id?'active':''}`} onClick={()=>setTab(t.id)}>
                {t.icon}
                {t.label}
                <span className="tab-count">{t.count}</span>
              </button>
            ))}
            <motion.div 
              ref={underlineRef} 
              className="underline" 
              layoutId="underline" 
              transition={{ type: 'spring', stiffness: 400, damping: 30 }} 
              style={{ width: 40 }} 
            />
          </div>
        )}

        {/* Results */}
       {/* Results */}
{query && (
  <div className="results">
    <AnimatePresence initial={false} mode="wait">
      <motion.div
        key={`${tab}-${showFiles}-${showPeople}-${showChats}-${showLists}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
      {loading ? (
        // --- Skeleton rows while loading ---
        [...Array(4)].map((_, idx) => (
          <motion.div
            key={`skeleton-${idx}`}
            className="skeleton-row"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, delay: idx * 0.08, ease: 'easeOut' }}
          >
            <div className="skeleton-avatar" />
            <div className="skeleton-text">
              <div className="skeleton-line short" />
              <div className="skeleton-line long" />
            </div>
          </motion.div>
        ))
      ) : (
        // --- Real results after loading ends ---
        results.map((r, idx) => (
          <motion.div 
            key={r.id} 
            className="result-row" 
            tabIndex={0} 
            initial={{ opacity: 0, y: -10, scale: 0.98 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            exit={{ opacity: 0, y: -10, scale: 0.98 }} 
            transition={{ duration: 0.45, delay: idx * 0.05, ease: 'easeOut' }}
            onMouseEnter={()=>setActiveIndex(idx)} 
            style={activeIndex===idx?{background:'#0f1319'}:undefined}
          >
            <div className={r.kind === 'person' ? 'avatar' : 'file-icon'}>
              {r.kind === 'person' ? <Users size={14} /> : <FileText size={14} />}
            </div>
            <div>
              <div className="title">{r.title}</div>
              {r.subtitle && <div className="meta">{r.subtitle}</div>}
            </div>
            <div className="right-meta">{r.metaRight}</div>
            {r.kind === 'file' && (
              <div className="result-actions">
                <ActionButton label="Copy link" successLabel="Link copied" icon={<LinkIcon size={14}/>} onClick={async ()=>{ try { await navigator.clipboard.writeText(location.origin + '/file/' + r.id); } catch {} }} />
                <ActionButton label="Open in new tab" icon={<ExternalLink size={14}/>} onClick={()=>window.open(location.origin + '/file/' + r.id, '_blank', 'noopener,noreferrer')} />
              </div>
            )}
          </motion.div>
        ))
      )}
      </motion.div>
    </AnimatePresence>
  </div>
)}
      </motion.div>
    </div>
  )
}
export default App

function SettingsRow({ icon, label, hasToggle, checked, onChange, disabled, readOnly }: { icon: ReactNode; label: string; hasToggle?: boolean; checked?: boolean; onChange?: ()=>void; disabled?: boolean; readOnly?: boolean }) {
  return (
    <div className="settings-item" aria-disabled={disabled} style={disabled?{opacity:.6}:{}}>
      <div className="settings-icon">{icon}</div>
      <div>{label}</div>
      {hasToggle && (
        <label
          className="switch-button"
          role="switch"
          aria-checked={!!checked}
          tabIndex={0}
        >
          <div className="switch-outer">
            <input
              type="checkbox"
              checked={!!checked}
              onChange={()=>{ if(!readOnly && onChange) onChange() }}
            />
            <div className="button">
              <div className="button-toggle" />
              <div className="button-indicator" />
            </div>
          </div>
        </label>
      )}
      {!hasToggle && <div className="toggle" />}
    </div>
  )
}

function ActionButton({ label, icon, onClick, successLabel }: { label: string; icon: ReactNode; onClick: ()=>void; successLabel?: string }) {
  const [show, setShow] = useState(false)
  const [text, setText] = useState(label)
  const timerRef = useRef<number | null>(null)

  const handleClick = () => {
    onClick()
    if (successLabel) {
      setText(successLabel)
      setShow(true)
      if (timerRef.current) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(()=> setShow(false), 1200)
    }
  }

  return (
    <div style={{ position:'relative' }}>
      <div className="tooltip" style={{ opacity: show? 1: 0, transform: show? 'translateY(0)': 'translateY(4px)' }}>{text}</div>
      <button className="icon-btn" onClick={handleClick} aria-label={label}>
        {icon}
      </button>
    </div>
  )
}
