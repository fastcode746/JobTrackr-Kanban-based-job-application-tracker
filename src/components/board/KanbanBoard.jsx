import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { useState } from 'react'
import { COLUMNS } from '../../lib/columns'
import useAppStore from '../../store/useAppStore'
import { useMoveApplication } from '../../hooks/useApplications'
import KanbanColumn from './KanbanColumn'
import ApplicationCard from './ApplicationCard'

export default function KanbanBoard() {
  const getGroupedByStatus = useAppStore((s) => s.getGroupedByStatus)
  const applications = useAppStore((s) => s.applications)
  const setApplications = useAppStore((s) => s.setApplications)
  const moveCard = useAppStore((s) => s.moveCard)
  const moveApplication = useMoveApplication()

  const [activeApp, setActiveApp] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  )

  const grouped = getGroupedByStatus()

  const findStatus = (id) => {
    for (const col of COLUMNS) {
      if (grouped[col.id]?.some((a) => a.id === id)) return col.id
    }
    return null
  }

  const handleDragStart = ({ active }) => {
    const app = applications.find((a) => a.id === active.id)
    setActiveApp(app || null)
  }

  const handleDragEnd = ({ active, over }) => {
    setActiveApp(null)
    if (!over) return

    const activeId = active.id
    const overId = over.id

    if (activeId === overId) return

    const sourceStatus = findStatus(activeId)
    // over could be a column id or a card id
    const destStatus = COLUMNS.some((c) => c.id === overId)
      ? overId
      : findStatus(overId)

    if (!sourceStatus || !destStatus) return

    const sourceApps = [...(grouped[sourceStatus] || [])]
    const destApps =
      sourceStatus === destStatus
        ? sourceApps
        : [...(grouped[destStatus] || [])]

    const activeIndex = sourceApps.findIndex((a) => a.id === activeId)

    if (sourceStatus === destStatus) {
      // Reorder within same column
      const overIndex = sourceApps.findIndex((a) => a.id === overId)
      if (activeIndex === overIndex) return

      const reordered = arrayMove(sourceApps, activeIndex, overIndex)

      // Assign new positions
      const updates = reordered.map((app, i) => ({ ...app, position: (i + 1) * 1000 }))

      // Optimistic update for all reordered apps
      const newApplications = applications.map((app) => {
        const updated = updates.find((u) => u.id === app.id)
        return updated || app
      })
      setApplications(newApplications)

      // Persist the moved card's new position
      const movedApp = updates.find((u) => u.id === activeId)
      if (movedApp) {
        moveApplication.mutate({
          id: activeId,
          newStatus: sourceStatus,
          newPosition: movedApp.position,
          prevStatus: sourceStatus,
          prevApplications: applications,
        })
      }
    } else {
      // Move to different column
      const overIndex = destApps.findIndex((a) => a.id === overId)
      const insertAt = overIndex >= 0 ? overIndex : destApps.length

      // Calculate new position
      const before = destApps[insertAt - 1]?.position ?? 0
      const after = destApps[insertAt]?.position ?? (before + 2000)
      const newPosition = (before + after) / 2

      moveCard(activeId, destStatus, newPosition)

      moveApplication.mutate({
        id: activeId,
        newStatus: destStatus,
        newPosition,
        prevStatus: sourceStatus,
        prevApplications: applications,
      })
    }
  }

  const handleDragOver = ({ active, over }) => {
    if (!over) return
    const activeId = active.id
    const overId = over.id

    const sourceStatus = findStatus(activeId)
    const destStatus = COLUMNS.some((c) => c.id === overId)
      ? overId
      : findStatus(overId)

    if (!sourceStatus || !destStatus || sourceStatus === destStatus) return

    // Move card to new column instantly for visual feedback
    const destApps = grouped[destStatus] || []
    const overIndex = destApps.findIndex((a) => a.id === overId)
    const insertAt = overIndex >= 0 ? overIndex : destApps.length

    const before = destApps[insertAt - 1]?.position ?? 0
    const after = destApps[insertAt]?.position ?? (before + 2000)
    const newPosition = (before + after) / 2

    moveCard(activeId, destStatus, newPosition)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 pb-6 overflow-x-auto px-6 pt-2">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            apps={grouped[col.id] || []}
          />
        ))}
      </div>

      <DragOverlay>
        {activeApp ? (
          <div className="rotate-1 scale-105 shadow-2xl">
            <ApplicationCard app={activeApp} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
