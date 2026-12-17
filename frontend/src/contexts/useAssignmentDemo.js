import { useContext } from 'react'
import { AssignmentDemoContext } from './AssignmentDemoContext.js'

export function useAssignmentDemo() {
  const context = useContext(AssignmentDemoContext)
  if (!context) {
    throw new Error('useAssignmentDemo must be used within an AssignmentDemoProvider.')
  }
  return context
}
