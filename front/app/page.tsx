'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import clippingsData from '../data/clippings.json'

type Category = {
  _id: string
  slug: string
  name: string
  nameInTelugu: string
  icon: string
  count?: number
}

type Clipping = {
  id: string
  clipId?: string
  file: string
  url: string
  newspaper: string
  edition: string
  page: number
  index: number
  width: number
  height: number
  date: string
  district: string
  location: string
  headline?: string
  categoryDocs?: Category[]
}

const NEWSPAPER_LABELS: Record<string, { te: string; en: string }> = {
  andhrajyothi: { te: 'ఆంధ్రజ్యోతి', en: 'Andhrajyothi' },
  eenadu:       { te: 'ఈనాడు',       en: 'Eenadu' },
  sakshi:       { te: 'సాక్షి',      en: 'Sakshi' },
  andhra_prabha:{ te: 'ఆంధ్రప్రభ',  en: 'Andhra Prabha' },
}

const EDITION_LABELS: Record<string, { te: string; en: string }> = {
  district: { te: 'జిల్లా ఎడిషన్', en: 'District Edition' },
  main:     { te: 'మెయిన్ ఎడిషన్', en: 'Main Edition' },
}

const CATEGORY_COLORS: Record<string, string> = {
  politics:     'linear-gradient(135deg,#5c6bc0,#7986cb)',
  crime:        'linear-gradient(135deg,#ef5350,#e57373)',
  accidents:    'linear-gradient(135deg,#ff7043,#ffa270)',
  sports:       'linear-gradient(135deg,#66bb6a,#a5d6a7)',
  farmers:      'linear-gradient(135deg,#a1887f,#bcaaa4)',
  'real-estate':'linear-gradient(135deg,#78909c,#b0bec5)',
  education:    'linear-gradient(135deg,#ab47bc,#ce93d8)',
  health:       'linear-gradient(135deg,#26a69a,#80cbc4)',
  government:   'linear-gradient(135deg,#42a5f5,#90caf9)',
  business:     'linear-gradient(135deg,#ffca28,#ffe082)',
  environment:  'linear-gradient(135deg,#66bb6a,#a5d6a7)',
  entertainment:'linear-gradient(135deg,#ec407a,#f48fb1)',
  devotional:   'linear-gradient(135deg,#ff7043,#ffab91)',
}

const NEWSPAPER_ACCENT: Record<string, string> = {
  andhrajyothi: '#e53935',
  eenadu:       '#1565c0',
  sakshi:       '#2e7d32',
  andhra_prabha:'#6a1b9a',
}

const NEWSPAPERS = ['all', 'andhrajyothi', 'eenadu', 'sakshi', 'andhra_prabha']
const EDITIONS = ['all', 'district', 'main']
const API = 'http://localhost:3006/api'

// Fallback categories if backend is not running
const FALLBACK_CATEGORIES: Category[] = [
  { _id: '1', slug: 'politics',     name: 'Politics',     nameInTelugu: 'రాజకీయాలు',    icon: '🏛️' },
  { _id: '2', slug: 'crime',        name: 'Crime',        nameInTelugu: 'నేరాలు',        icon: '⚠️' },
  { _id: '3', slug: 'accidents',    name: 'Accidents',    nameInTelugu: 'ప్రమాదాలు',     icon: '🚨' },
  { _id: '4', slug: 'sports',       name: 'Sports',       nameInTelugu: 'క్రీడలు',       icon: '🏏' },
  { _id: '5', slug: 'farmers',      name: 'Farmers',      nameInTelugu: 'రైతులు',        icon: '🌾' },
  { _id: '6', slug: 'real-estate',  name: 'Real Estate',  nameInTelugu: 'రియల్ ఎస్టేట్', icon: '🏗️' },
  { _id: '7', slug: 'education',    name: 'Education',    nameInTelugu: 'విద్య',         icon: '📚' },
  { _id: '8', slug: 'health',       name: 'Health',       nameInTelugu: 'ఆరోగ్యం',       icon: '🏥' },
  { _id: '9', slug: 'government',   name: 'Government',   nameInTelugu: 'ప్రభుత్వం',     icon: '🏢' },
  { _id: '10', slug: 'business',    name: 'Business',     nameInTelugu: 'వ్యాపారం',      icon: '💼' },
  { _id: '11', slug: 'environment', name: 'Environment',  nameInTelugu: 'పర్యావరణం',    icon: '🌿' },
  { _id: '12', slug: 'entertainment', name: 'Entertainment', nameInTelugu: 'వినోదం',    icon: '🎬' },
  { _id: '13', slug: 'devotional',   name: 'Devotional',    nameInTelugu: 'ఆధ్యాత్మికం', icon: '🙏' },
]

export default function Home() {
  const [view, setView] = useState<'categories' | 'clippings'>('categories')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)
  const [activeNewspaper, setActiveNewspaper] = useState('all')
  const [activeEdition, setActiveEdition] = useState('all')
  const [selectedClipping, setSelectedClipping] = useState<Clipping | null>(null)
  const [categories, setCategories] = useState<Category[]>(FALLBACK_CATEGORIES)
  const [apiClippings, setApiClippings] = useState<Clipping[]>([])
  const [loading, setLoading] = useState(false)
  const [brokenImages, setBrokenImages] = useState<Set<string>>(new Set())
  const [lang, setLang] = useState<'te' | 'en'>('te')
  const today = new Date().toISOString().slice(0, 10)
  const monthStart = today.slice(0, 7) + '-01'
  const [startDate, setStartDate] = useState(monthStart)
  const [endDate, setEndDate] = useState(today)
  const [translations, setTranslations] = useState<Record<string, string>>({})
  const [articleTranslation, setArticleTranslation] = useState<string | null>(null)
  const [ocrLoading, setOcrLoading] = useState(false)
  const [editingArticle, setEditingArticle] = useState(false)
  const cancelOcr = useRef(false)

  // Upload state
  const [uploadOpen, setUploadOpen] = useState(false)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadDragging, setUploadDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle')
  const [uploadResult, setUploadResult] = useState<{ count: number } | null>(null)
  const [uploadError, setUploadError] = useState('')
  const lbl = (obj: { te: string; en: string }) => obj[lang]

  const needsTranslation = (text: string) => /[\u0C00-\u0C7F]/.test(text)

  // Free Google Translate endpoint — no API key required
  const googleTranslate = async (text: string): Promise<string> => {
    const res = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=te&tl=en&dt=t&q=${encodeURIComponent(text)}`
    )
    const data = await res.json()
    return (data[0] as any[]).map((seg: any) => seg[0]).join('')
  }

  const translateArticle = async (imageUrl: string) => {
    cancelOcr.current = false
    setArticleTranslation(null)
    setOcrLoading(true)
    try {
      const Tesseract = (await import('tesseract.js')).default
      const result = await Tesseract.recognize(imageUrl, 'tel', { langPath: '/tessdata' })
      if (cancelOcr.current) return

      const rawText = result.data.text.trim()
      if (!rawText) { setOcrLoading(false); return }

      const chunks = rawText.match(/[\s\S]{1,1000}/g) || []
      const translated: string[] = []
      for (const chunk of chunks) {
        if (cancelOcr.current) return
        if (!needsTranslation(chunk)) { translated.push(chunk); continue }
        try { translated.push(await googleTranslate(chunk)) }
        catch { translated.push(chunk) }
      }
      if (!cancelOcr.current) setArticleTranslation(translated.join(' '))
    } catch {
      if (!cancelOcr.current) setArticleTranslation('Translation failed. Please try again.')
    }
    if (!cancelOcr.current) setOcrLoading(false)
  }

  const translateText = async (text: string): Promise<string> => {
    if (!text || !needsTranslation(text)) return text
    if (translations[text]) return translations[text]
    try {
      const translated = await googleTranslate(text)
      setTranslations(prev => ({ ...prev, [text]: translated }))
      return translated
    } catch {
      return text
    }
  }

  const t = (text: string | undefined) => {
    if (!text) return text
    if (lang === 'te') return text
    return translations[text] ?? text
  }

  useEffect(() => {
    fetch(`${API}/categories`)
      .then((r) => r.json())
      .then((data: Category[]) => { if (data?.length) setCategories(data) })
      .catch(() => {})
  }, [])

  // Fetch clippings when a category is selected
  useEffect(() => {
    if (!activeCategory) return
    setLoading(true)
    const params = new URLSearchParams()
    if (activeNewspaper !== 'all') params.set('newspaper', activeNewspaper)
    if (activeEdition !== 'all') params.set('edition', activeEdition)
    params.set('category', activeCategory.slug)

    fetch(`${API}/clippings?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setApiClippings(
          (data.clippings || []).map((c: any) => ({ ...c, id: c.clipId || c.id }))
        )
      })
      .catch(() => setApiClippings([]))
      .finally(() => setLoading(false))
  }, [activeCategory, activeNewspaper, activeEdition])

  const localClippings: Clipping[] = clippingsData.clippings

  // For "All Clippings" view (no category selected)
  const filteredLocal = useMemo(() => {
    return localClippings.filter((c) => {
      const npMatch = activeNewspaper === 'all' || c.newspaper === activeNewspaper
      const edMatch = activeEdition === 'all' || c.edition === activeEdition
      return npMatch && edMatch
    })
  }, [localClippings, activeNewspaper, activeEdition])

  const applyDateFilter = (clippings: Clipping[]) => {
    if (!startDate && !endDate) return clippings
    return clippings.filter(c => {
      const d = c.date || ''
      if (startDate && d < startDate) return false
      if (endDate && d > endDate) return false
      return true
    })
  }

  const displayClippings = applyDateFilter(activeCategory ? apiClippings : filteredLocal)

  // Reset and restart OCR when clipping changes
  useEffect(() => {
    cancelOcr.current = true   // cancel any in-flight OCR
    setArticleTranslation(null)
    setOcrLoading(false)
    setEditingArticle(false)
    if (selectedClipping && lang === 'en') {
      translateArticle(selectedClipping.url)
    }
  }, [selectedClipping]) // eslint-disable-line react-hooks/exhaustive-deps

  // Trigger OCR when lang switches to en while modal is open
  useEffect(() => {
    if (lang === 'en' && selectedClipping) {
      cancelOcr.current = true
      setArticleTranslation(null)
      translateArticle(selectedClipping.url)
    }
    if (lang === 'te') {
      cancelOcr.current = true
      setArticleTranslation(null)
      setOcrLoading(false)
    }
  }, [lang]) // eslint-disable-line react-hooks/exhaustive-deps

  // Translate all visible headlines when switching to English
  useEffect(() => {
    if (lang !== 'en') return
    displayClippings
      .map(c => c.headline)
      .filter((h): h is string => !!h && needsTranslation(h))
      .forEach(h => translateText(h))
  }, [lang, displayClippings]) // eslint-disable-line react-hooks/exhaustive-deps

  const grouped = useMemo(() => {
    const map = new Map<string, Clipping[]>()
    displayClippings.forEach((c) => {
      const key = `${c.newspaper}|${c.edition}`
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(c)
    })
    return map
  }, [displayClippings])

  const groupLabel = (key: string) => {
    const [np, ed] = key.split('|')
    const npLabel = NEWSPAPER_LABELS[np] ? lbl(NEWSPAPER_LABELS[np]) : np
    const edLabel = EDITION_LABELS[ed] ? lbl(EDITION_LABELS[ed]) : ed
    return `${npLabel} — ${edLabel}`
  }

  const handleCategoryClick = (cat: Category) => {
    setActiveCategory(cat)
    setActiveNewspaper('all')
    setActiveEdition('all')
    setView('clippings')
  }

  const handleBack = () => {
    setView('categories')
    setActiveCategory(null)
    setApiClippings([])
  }

  const handleAllClippings = () => {
    setActiveCategory(null)
    setApiClippings([])
    setView('clippings')
  }

  const handleUploadSubmit = async () => {
    if (!uploadFile) return
    setUploadStatus('uploading')
    setUploadError('')
    try {
      const fd = new FormData()
      fd.append('file', uploadFile)
      fd.append('newspaper', 'eenadu')
      fd.append('edition', 'district')
      fd.append('date', new Date().toISOString().slice(0, 10))
      fd.append('district', 'East Godavari')
      fd.append('location', 'Rajamahendravaram')
      const res = await fetch(`${API}/upload`, { method: 'POST', body: fd })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || `Server error ${res.status}`)
      }
      const data = await res.json()
      setUploadResult({ count: data.count })
      setUploadStatus('done')
      setUploadFile(null)
    } catch (e: any) {
      setUploadError(e.message || 'Upload failed')
      setUploadStatus('error')
    }
  }

  const resetUpload = () => {
    setUploadFile(null)
    setUploadStatus('idle')
    setUploadResult(null)
    setUploadError('')
  }


  return (
    <>
      <header>
        <div className="container">
          <h1>{lang === 'te' ? 'వార్తాపత్రిక కటింగ్‌లు | News Paper Clippings' : 'News Paper Clippings'}</h1>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Date filter in header */}
            <div className="header-date-filter">
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                max={endDate || undefined}
                className="header-date-input"
                title={lang === 'te' ? 'నుండి' : 'From'}
              />
              <span className="header-date-sep">→</span>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                min={startDate || undefined}
                className="header-date-input"
                title={lang === 'te' ? 'వరకు' : 'To'}
              />
              {(startDate || endDate) && (
                <button className="header-date-clear" onClick={() => { setStartDate(''); setEndDate('') }} title="Clear">✕</button>
              )}
            </div>
            <button className="lang-toggle-btn" onClick={() => setLang(l => l === 'te' ? 'en' : 'te')}>
              {lang === 'te' ? '🌐 English' : '🌐 తెలుగు'}
            </button>
            <button className="lang-toggle-btn" onClick={() => { setUploadOpen(true); resetUpload() }}>
              📤 {lang === 'te' ? 'అప్‌లోడ్' : 'Upload'}
            </button>
          </div>
        </div>
      </header>

      {/* ── CATEGORIES VIEW ── */}
      {view === 'categories' && (
        <main>
          <div className="container">
            <div className="cat-page-header">
              <h2>{lang === 'te' ? 'వర్గాలు | Categories' : 'Categories'}</h2>
              <button className="all-clippings-btn" onClick={handleAllClippings}>
                {lang === 'te' ? 'అన్ని కటింగ్‌లు చూడండి | View All Clippings →' : 'View All Clippings →'}
              </button>
            </div>

            <div className="cat-tiles-grid">
              {categories.map((cat) => (
                <div
                  key={cat.slug}
                  className={`cat-tile cat-${cat.slug}${cat.slug === 'business' ? ' light-text' : ''}`}
                  style={{ background: CATEGORY_COLORS[cat.slug] || 'linear-gradient(135deg,#5c6bc0,#7986cb)' }}
                  onClick={() => handleCategoryClick(cat)}
                >
                  {cat.slug === 'farmers' ? (
                    <span className="cat-tile-icon farmers-scene">
                      <span className="farmer-wrap">
                        <span className="farmer-man">👨‍🌾</span>
                      </span>
                    </span>
                  ) : cat.slug === 'sports' ? (
                    <span className="cat-tile-icon">🏏</span>
                  ) : (
                    <span className="cat-tile-icon">{cat.icon}</span>
                  )}
                  <span className="cat-tile-telugu">{lang === 'te' ? cat.nameInTelugu : cat.name}</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ── CLIPPINGS VIEW ── */}
      {view === 'clippings' && (
        <>
          {/* Back bar */}
          <div className="clippings-topbar">
            <div className="container">
              <button className="back-btn" onClick={handleBack}>
                ← {lang === 'te' ? 'వర్గాలు | Categories' : 'Categories'}
              </button>
              {activeCategory && (
                <span className="active-cat-label">
                  {activeCategory.icon} {lang === 'te' ? activeCategory.nameInTelugu : activeCategory.name}
                </span>
              )}
              {!activeCategory && (
                <span className="active-cat-label">{lang === 'te' ? 'అన్నీ | All Clippings' : 'All Clippings'}</span>
              )}
            </div>
          </div>

          {/* Newspaper + Edition filters */}
          <div className="tabs">
            <div className="container">
              {NEWSPAPERS.map((np) => (
                <button
                  key={np}
                  className={`tab-btn${activeNewspaper === np ? ' active' : ''}`}
                  onClick={() => setActiveNewspaper(np)}
                >
                  {np === 'all' ? (lang === 'te' ? 'అన్నీ | All' : 'All') : lbl(NEWSPAPER_LABELS[np])}
                </button>
              ))}
            </div>
          </div>
          <div className="edition-bar">
            <div className="container">
              {EDITIONS.map((ed) => (
                <button
                  key={ed}
                  className={`edition-btn${activeEdition === ed ? ' active' : ''}`}
                  onClick={() => setActiveEdition(ed)}
                >
                  {ed === 'all' ? (lang === 'te' ? 'అన్నీ | All' : 'All') : lbl(EDITION_LABELS[ed])}
                </button>
              ))}
            </div>
          </div>

          {/* Date filter bar */}
          <div className="date-filter-bar">
            <div className="container">
              <span className="date-filter-label">
                📅 {lang === 'te' ? 'తేదీ వడపోత' : 'Filter by Date'}
              </span>
              <div className="date-filter-inputs">
                <div className="date-input-group">
                  <label>{lang === 'te' ? 'నుండి' : 'From'}</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    max={endDate || undefined}
                    className="date-input"
                  />
                </div>
                <span className="date-filter-sep">→</span>
                <div className="date-input-group">
                  <label>{lang === 'te' ? 'వరకు' : 'To'}</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    min={startDate || undefined}
                    className="date-input"
                  />
                </div>
                {(startDate || endDate) && (
                  <button className="date-clear-btn" onClick={() => { setStartDate(''); setEndDate('') }}>
                    ✕ {lang === 'te' ? 'క్లియర్' : 'Clear'}
                  </button>
                )}
                {(startDate || endDate) && (
                  <span className="date-filter-count">
                    {displayClippings.length} {lang === 'te' ? 'ఫలితాలు' : 'results'}
                  </span>
                )}
              </div>
            </div>
          </div>

          <main>
            <div className="container">
              {loading ? (
                <div className="no-results">{lang === 'te' ? 'లోడ్ అవుతోంది... | Loading...' : 'Loading...'}</div>
              ) : grouped.size === 0 ? (
                <div className="no-results">
                  {activeCategory
                    ? `"${activeCategory.name}" కేటగిరీలో ఇంకా కటింగ్‌లు లేవు. | No clippings tagged with "${activeCategory.name}" yet.`
                    : 'No clippings found.'}
                </div>
              ) : (
                Array.from(grouped.entries()).map(([key, items]) => (
                  <div key={key}>
                    <h2 className="section-title">
                      {groupLabel(key)}
                      <span className="count">{items.length}</span>
                    </h2>
                    <div className="clippings-grid">
                      {items.map((c) => (
                        <div
                          key={c.id}
                          className="clipping-card"
                          style={brokenImages.has(c.id) ? { display: 'none' } : {
                            borderTop: `3px solid ${NEWSPAPER_ACCENT[c.newspaper] || '#5c6bc0'}`
                          }}
                          onClick={() => setSelectedClipping(c)}
                        >
                          <img
                            src={c.url}
                            alt={`${c.newspaper} ${c.edition} - Page ${c.page}`}
                            loading="lazy"
                            onError={() => setBrokenImages(prev => new Set(prev).add(c.id))}
                          />
                          <div className="card-footer">
                            <div className="card-footer-top">
                              <span className="card-newspaper-pill" style={{ background: NEWSPAPER_ACCENT[c.newspaper] || '#5c6bc0' }}>
                                {NEWSPAPER_LABELS[c.newspaper] ? lbl(NEWSPAPER_LABELS[c.newspaper]) : c.newspaper}
                              </span>
                              <span className="card-date">{c.date}</span>
                            </div>
                            {c.headline && (
                              <span className="card-headline">{t(c.headline)}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </main>
        </>
      )}

      {/* ── Upload Modal ── */}
      {uploadOpen && (
        <div className="modal-overlay" onClick={() => setUploadOpen(false)}>
          <div className="modal-content" style={{ maxWidth: 480, height: 'auto' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-info">
                <h3 style={{ fontSize: '1.1rem' }}>📤 {lang === 'te' ? 'PDF అప్‌లోడ్ చేయండి' : 'Upload PDF'}</h3>
              </div>
              <button className="modal-close" onClick={() => setUploadOpen(false)}>×</button>
            </div>

            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                className={`upload-dropzone${uploadDragging ? ' dragging' : ''}${uploadFile ? ' has-file' : ''}`}
                onDragOver={e => { e.preventDefault(); setUploadDragging(true) }}
                onDragLeave={() => setUploadDragging(false)}
                onDrop={e => {
                  e.preventDefault()
                  setUploadDragging(false)
                  const f = e.dataTransfer.files[0]
                  if (f) { setUploadFile(f); setUploadStatus('idle'); setUploadResult(null); setUploadError('') }
                }}
                onClick={() => (document.getElementById('upload-file-input') as HTMLInputElement)?.click()}
              >
                <input
                  id="upload-file-input"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  style={{ display: 'none' }}
                  onChange={e => {
                    const f = e.target.files?.[0]
                    if (f) { setUploadFile(f); setUploadStatus('idle'); setUploadResult(null); setUploadError('') }
                  }}
                />
                {uploadFile ? (
                  <span className="upload-file-name">📄 {uploadFile.name}</span>
                ) : (
                  <span className="upload-drop-hint">
                    {lang === 'te' ? 'PDF ఇక్కడ వదలండి లేదా క్లిక్ చేయండి' : 'Drop PDF here or click to browse'}
                  </span>
                )}
              </div>

              {uploadStatus === 'uploading' && (
                <div className="upload-status uploading">
                  ⏳ {lang === 'te' ? 'ప్రాసెస్ అవుతోంది, దయచేసి వేచి ఉండండి...' : 'Processing, please wait...'}
                </div>
              )}
              {uploadStatus === 'done' && uploadResult && (
                <div className="upload-status done">
                  ✅ {uploadResult.count} {lang === 'te' ? 'కటింగ్‌లు సేవ్ చేయబడ్డాయి!' : `clipping${uploadResult.count !== 1 ? 's' : ''} saved!`}
                </div>
              )}
              {uploadStatus === 'error' && (
                <div className="upload-status error">⚠️ {uploadError}</div>
              )}

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button className="upload-cancel-btn" onClick={() => setUploadOpen(false)}>
                  {lang === 'te' ? 'రద్దు' : 'Cancel'}
                </button>
                <button
                  className="upload-submit-btn"
                  disabled={!uploadFile || uploadStatus === 'uploading'}
                  onClick={handleUploadSubmit}
                >
                  {uploadStatus === 'uploading'
                    ? (lang === 'te' ? 'అప్‌లోడ్...' : 'Uploading...')
                    : (lang === 'te' ? 'అప్‌లోడ్' : 'Upload')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {selectedClipping && (
        <div className="modal-overlay" onClick={() => setSelectedClipping(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-info">
                <div className="modal-meta-row">
                  <span className="modal-newspaper-pill" style={{ background: NEWSPAPER_ACCENT[selectedClipping.newspaper] || '#5c6bc0' }}>
                    {NEWSPAPER_LABELS[selectedClipping.newspaper] ? lbl(NEWSPAPER_LABELS[selectedClipping.newspaper]) : selectedClipping.newspaper}
                  </span>
                  <span className="modal-badge edition">
                    {EDITION_LABELS[selectedClipping.edition] ? lbl(EDITION_LABELS[selectedClipping.edition]) : selectedClipping.edition}
                  </span>
                  <span className="modal-badge date">{selectedClipping.date}</span>
                  <span className="modal-badge page">Pg {selectedClipping.page}</span>
                  {selectedClipping.categoryDocs?.map((cat) => (
                    <span key={cat.slug} className="cat-tag">{cat.icon} {lang === 'te' ? cat.nameInTelugu : cat.name}</span>
                  ))}
                </div>
                {selectedClipping.headline && (
                  <div className="modal-headline">{t(selectedClipping.headline)}</div>
                )}
              </div>
              <button className="modal-close" onClick={() => setSelectedClipping(null)}>×</button>
            </div>
            <div className="modal-body">
              <img src={selectedClipping.url} alt={selectedClipping.id} className="modal-img" />
              {lang === 'en' && (
                <div className="modal-article">
                  {ocrLoading ? (
                    <div className="modal-article-loading">🔍 Extracting &amp; translating article content...</div>
                  ) : articleTranslation ? (
                    <>
                      <div className="modal-article-toolbar">
                        <span className="modal-article-label">📄 Article Content</span>
                        <button className="modal-article-edit-btn" onClick={() => setEditingArticle(e => !e)}>
                          {editingArticle ? '✓ Done' : '✏️ Correct'}
                        </button>
                      </div>
                      {editingArticle ? (
                        <textarea
                          className="modal-article-editor"
                          value={articleTranslation}
                          onChange={e => setArticleTranslation(e.target.value)}
                        />
                      ) : (
                        <p className="modal-article-text">{articleTranslation}</p>
                      )}
                    </>
                  ) : null}
                </div>
              )}
            </div>
            <div className="modal-thankyou">
              {lang === 'te' ? 'వార్తాపత్రిక చదివినందుకు ధన్యవాదాలు 🙏 | Thank you for reading!' : 'Thank you for reading! 🙏'}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
