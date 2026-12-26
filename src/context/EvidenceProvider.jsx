import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EvidenceContext } from './EvidenceContext.js'
import { calculateSha256 } from '../lib/evidenceIntegrity.js'

export function EvidenceProvider({ children }) {
  const [uploads, setUploads] = useState([])
  const previewUrlsRef = useRef(new Map())
  const hashJobsRef = useRef(new Map())
  const uploadSequenceRef = useRef(0)
  const mountedRef = useRef(false)

  useEffect(() => {
    mountedRef.current = true
    const previewUrls = previewUrlsRef.current
    const hashJobs = hashJobsRef.current

    return () => {
      mountedRef.current = false
      for (const previewUrl of previewUrls.values()) URL.revokeObjectURL(previewUrl)
      previewUrls.clear()
      hashJobs.clear()
    }
  }, [])

  const addUpload = useCallback((file, type) => {
    uploadSequenceRef.current += 1
    const id = `upload-${Date.now()}-${uploadSequenceRef.current}`
    const uploadedAt = new Date().toISOString()
    const previewUrl = URL.createObjectURL(file)
    previewUrlsRef.current.set(id, previewUrl)

    const record = {
      id,
      name: file.name,
      type,
      sizeBytes: file.size,
      uploadedAt,
      status: 'Pending Review',
      source: 'upload',
      file,
      previewUrl,
      hash: null,
      hashState: 'Calculating SHA-256 locally…',
      processing: true,
      history: [{ id: `${id}-added`, label: 'Added to this browser session', date: uploadedAt }],
    }

    setUploads((current) => [record, ...current])
    return record
  }, [])

  const removeUpload = useCallback((id) => {
    const previewUrl = previewUrlsRef.current.get(id)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      previewUrlsRef.current.delete(id)
    }
    hashJobsRef.current.delete(id)
    setUploads((current) => current.filter((record) => record.id !== id))
  }, [])

  const calculateHashForUpload = useCallback((id, file) => {
    const pendingJob = hashJobsRef.current.get(id)
    if (pendingJob) return pendingJob

    const job = calculateSha256(file).then((hash) => {
      const calculatedAt = new Date().toISOString()
      if (mountedRef.current) {
        setUploads((current) => current.map((record) => record.id === id
          ? {
            ...record,
            hash,
            hashState: '',
            processing: false,
            hashCalculatedAt: calculatedAt,
            history: [
              ...(record.history || []),
              { id: `${id}-hash-${calculatedAt}`, label: 'SHA-256 calculated locally', date: calculatedAt },
            ],
          }
          : record))
      }
      return { hash, calculatedAt }
    }).catch((error) => {
      if (mountedRef.current) {
        setUploads((current) => current.map((record) => record.id === id
          ? { ...record, hashState: 'SHA-256 could not be calculated in this browser.', processing: false }
          : record))
      }
      throw error
    }).finally(() => {
      hashJobsRef.current.delete(id)
    })

    hashJobsRef.current.set(id, job)
    return job
  }, [])

  const contextValue = useMemo(() => ({ uploads, addUpload, removeUpload, calculateHashForUpload }), [uploads, addUpload, removeUpload, calculateHashForUpload])

  return <EvidenceContext.Provider value={contextValue}>{children}</EvidenceContext.Provider>
}
