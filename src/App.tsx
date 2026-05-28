import { useState, useEffect } from 'react'

interface NewsItem {
  id: number
  title: string
  excerpt: string
  content: string
  category: string
  author: string
  image_url: string
  views: number
  is_breaking: number
  is_featured: number
  created_at: string
}

const CATEGORIES = ['Барлығы', 'Саясат', 'Экономика', 'Қоғам', 'Спорт', 'Технология', 'Мәдениет', 'Дүниежүзі']

const CATEGORY_COLORS: Record<string, string> = {
  'Саясат': 'bg-red-100 text-red-700',
  'Экономика': 'bg-amber-100 text-amber-700',
  'Қоғам': 'bg-emerald-100 text-emerald-700',
  'Спорт': 'bg-purple-100 text-purple-700',
  'Технология': 'bg-cyan-100 text-cyan-700',
  'Мәдениет': 'bg-pink-100 text-pink-700',
  'Дүниежүзі': 'bg-indigo-100 text-indigo-700',
}

function formatViews(n: number) {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return String(n)
}

function timeAgo(dateStr: string) {
  const hours = Math.floor((Date.now() - new Date(dateStr).getTime()) / 3600000)
  if (hours < 1) return 'Жаңа ғана'
  if (hours < 24) return `${hours} сағат бұрын`
  return 'Бүгін'
}

export default function App() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [activeCategory, setActiveCategory] = useState('Барлығы')
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [breaking, setBreaking] = useState<NewsItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetch('/api/news')
      .then(r => r.json())
      .then(data => {
        setNews(data)
        setBreaking(data.filter((n: NewsItem) => n.is_breaking))
        setLoading(false)
      })
  }, [])

  const filtered = news.filter(n => {
    const matchCat = activeCategory === 'Барлығы' || n.category === activeCategory
    const matchSearch = searchQuery === '' ||
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
    return matchCat && matchSearch
  })

  const featured = filtered.filter(n => n.is_featured)
  const regular = filtered.filter(n => !n.is_featured)

  const today = new Date().toLocaleDateString('kk-KZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  if (selectedNews) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
            <button onClick={() => setSelectedNews(null)} className="flex items-center gap-2 text-sky-600 hover:text-sky-700 font-medium text-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              Артқа
            </button>
            <div className="h-5 w-px bg-gray-300" />
            <span className="text-sky-600 font-bold text-lg tracking-tight">ҚазНьюс</span>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-4 ${CATEGORY_COLORS[selectedNews.category] || 'bg-gray-100 text-gray-600'}`}>
            {selectedNews.category}
          </span>
          <h1 className="text-3xl font-bold text-gray-900 leading-tight mb-4">{selectedNews.title}</h1>
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              {selectedNews.author}
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              {formatViews(selectedNews.views)} қаралым
            </span>
            <span>Бүгін</span>
          </div>
          {selectedNews.image_url && (
            <img src={selectedNews.image_url} alt={selectedNews.title} className="w-full h-72 object-cover rounded-2xl mb-6" />
          )}
          <p className="text-gray-600 text-lg leading-relaxed mb-6 font-medium">{selectedNews.excerpt}</p>
          <p className="text-gray-700 text-base leading-relaxed">{selectedNews.content}</p>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-sky-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z"/></svg>
              </div>
              <div>
                <span className="text-sky-600 font-bold text-xl tracking-tight">ҚазНьюс</span>
                <p className="text-xs text-gray-400 leading-none">Қазақстан жаңалықтары</p>
              </div>
            </div>
            <div className="relative hidden sm:block">
              <input
                type="text"
                placeholder="Іздеу..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-sky-300 w-52"
              />
              <svg className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <div className="text-right hidden md:block">
              <p className="text-xs text-gray-400">Бүгін</p>
              <p className="text-xs font-semibold text-gray-600 capitalize">{today}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Breaking news ticker */}
      {breaking.length > 0 && (
        <div className="bg-red-600 text-white py-2 overflow-hidden">
          <div className="flex items-center gap-0">
            <span className="bg-white text-red-600 font-bold text-xs px-3 py-0.5 shrink-0 ml-4 rounded-sm uppercase tracking-wide">Шұғыл</span>
            <div className="overflow-hidden flex-1 ml-3">
              <div className="breaking-ticker whitespace-nowrap text-sm font-medium">
                {breaking.map((n, i) => (
                  <span key={n.id}>
                    {i > 0 && <span className="mx-6 opacity-50">•</span>}
                    {n.title}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Category tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto py-2 scrollbar-hide">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  activeCategory === cat
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Date + count */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Бүгінгі жаңалықтар</h2>
            <p className="text-sm text-gray-500 capitalize">{today}</p>
          </div>
          {!loading && (
            <span className="text-sm text-gray-500">{filtered.length} жаңалық</span>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm">
                <div className="skeleton h-44 w-full" />
                <div className="p-4 space-y-2">
                  <div className="skeleton h-3 w-20 rounded" />
                  <div className="skeleton h-4 w-full rounded" />
                  <div className="skeleton h-4 w-4/5 rounded" />
                  <div className="skeleton h-3 w-1/2 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <p className="font-medium">Жаңалық табылмады</p>
          </div>
        ) : (
          <>
            {/* Featured grid */}
            {featured.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
                {featured.slice(0, 1).map(item => (
                  <div key={item.id} className="md:col-span-2 news-card bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedNews(item)}>
                    <div className="relative">
                      <img src={item.image_url} alt={item.title} className="w-full h-64 object-cover" />
                      {item.is_breaking ? (
                        <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">🔴 Шұғыл</span>
                      ) : (
                        <span className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${CATEGORY_COLORS[item.category] || 'bg-gray-100 text-gray-600'}`}>{item.category}</span>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="news-title text-lg font-bold text-gray-900 leading-snug mb-2 transition-colors">{item.title}</h3>
                      <p className="text-gray-500 text-sm leading-relaxed mb-3 line-clamp-2">{item.excerpt}</p>
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span>{item.author}</span>
                        <span>{formatViews(item.views)} қаралым</span>
                      </div>
                    </div>
                  </div>
                ))}
                {featured.slice(1, 3).map(item => (
                  <NewsCard key={item.id} item={item} onClick={() => setSelectedNews(item)} />
                ))}
              </div>
            )}

            {/* Regular grid */}
            {regular.length > 0 && (
              <>
                {featured.length > 0 && (
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-semibold text-gray-700">Басқа жаңалықтар</span>
                    <div className="flex-1 h-px bg-gray-200" />
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {regular.map(item => (
                    <NewsCard key={item.id} item={item} onClick={() => setSelectedNews(item)} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-12 py-6">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-gray-400">
          © 2025 ҚазНьюс — Қазақстанның жетекші жаңалықтар порталы
        </div>
      </footer>
    </div>
  )
}

function NewsCard({ item, onClick }: { item: NewsItem; onClick: () => void }) {
  return (
    <div className="news-card bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
      <div className="relative">
        <img src={item.image_url} alt={item.title} className="w-full h-44 object-cover" />
        {item.is_breaking ? (
          <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase">🔴 Шұғыл</span>
        ) : (
          <span className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${CATEGORY_COLORS[item.category] || 'bg-gray-100 text-gray-600'}`}>{item.category}</span>
        )}
      </div>
      <div className="p-4">
        <h3 className="news-title text-sm font-bold text-gray-900 leading-snug mb-2 line-clamp-2 transition-colors">{item.title}</h3>
        <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2">{item.excerpt}</p>
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{item.author}</span>
          <span>{formatViews(item.views)} қаралым</span>
        </div>
      </div>
    </div>
  )
}
