import api from './api'

export const exportService = {
  getOrdersCsvUrl: (params = {}) => {
    const q = new URLSearchParams()
    if (params.status && params.status !== 'ALL') q.set('status', params.status)
    if (params.ref) q.set('search', params.ref)
    const base = import.meta.env.VITE_API_BASE_URL || 'https://orderflow-production-5fcadc42.up.railway.app/api'
    return `${base}/export/orders?${q.toString()}`
  },

  getInventoryCsvUrl: () => {
    const base = import.meta.env.VITE_API_BASE_URL || 'https://orderflow-production-5fcadc42.up.railway.app/api'
    return `${base}/export/inventory`
  },

  getAnalyticsCsvUrl: () => {
    const base = import.meta.env.VITE_API_BASE_URL || 'https://orderflow-production-5fcadc42.up.railway.app/api'
    return `${base}/export/analytics`
  },

  downloadFile: (url, defaultFilename) => {
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', defaultFilename || 'export.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  },

  // Client-side fallback exporter for maximum reliability
  exportToCsv: (filename, rows) => {
    if (!rows || !rows.length) return
    const keys = Object.keys(rows[0])
    const csvContent = [
      keys.join(','),
      ...rows.map(row =>
        keys.map(key => {
          let val = row[key] === null || row[key] === undefined ? '' : String(row[key])
          if (val.includes(',') || val.includes('"') || val.includes('\n')) {
            val = `"${val.replace(/"/g, '""')}"`
          }
          return val
        }).join(',')
      )
    ].join('\r\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}
