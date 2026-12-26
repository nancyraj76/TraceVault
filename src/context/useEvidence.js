import { useContext } from 'react'
import { EvidenceContext } from './EvidenceContext.js'

export function useEvidence() {
  const context = useContext(EvidenceContext)
  if (!context) throw new Error('useEvidence must be used inside EvidenceProvider')
  return context
}
