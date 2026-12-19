import { useMemo, useState } from 'react'
import { AssignmentDemoContext } from './AssignmentDemoContext.js'
import { generateSecretSantaAssignments } from '../utils/secretSantaAssignment.js'

const DEMO_VIEWER_ID = 'demo-holiday-guest'

export function AssignmentDemoProvider({ children }) {
  const [assignmentPreview, setAssignmentPreview] = useState(null)

  function generateDemoDraw(participants, restrictions, group) {
    if (typeof group?.id !== 'string' || !group.id.trim()) {
      throw new Error('A group identifier is required before generating a demo draw.')
    }

    const assignments = generateSecretSantaAssignments(participants, restrictions)
    const viewerAssignment = assignments.find(
      (assignment) => assignment.giverId === DEMO_VIEWER_ID,
    )
    const recipient = participants.find(
      (participant) => participant.id === viewerAssignment?.recipientId,
    )

    if (!viewerAssignment || !recipient) {
      throw new Error('The sample participant did not receive an assignment. No preview was created.')
    }

    const participantView = {
      groupId: group.id,
      viewerName: 'Holiday Guest',
      recipientName: recipient.name,
      recipientWishlist: [...recipient.wishlist],
      groupName: group.name,
      participantCount: participants.length,
      giftBudget: group.giftBudget,
      exchangeDate: group.exchangeDate,
    }

    setAssignmentPreview(participantView)
    return {
      groupName: group.name,
      participantCount: participants.length,
    }
  }

  function clearDemoDraw() {
    setAssignmentPreview(null)
  }

  const value = useMemo(
    () => ({ assignmentPreview, generateDemoDraw, clearDemoDraw }),
    [assignmentPreview],
  )

  return (
    <AssignmentDemoContext.Provider value={value}>
      {children}
    </AssignmentDemoContext.Provider>
  )
}

