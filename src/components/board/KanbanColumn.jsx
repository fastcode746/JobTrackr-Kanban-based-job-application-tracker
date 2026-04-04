import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import useAppStore from '../../store/useAppStore'
import ApplicationCard from './ApplicationCard'
import AddCardButton from './AddCardButton'
import EmptyColumn from '../shared/EmptyColumn'

const DENSITY_GAP = { compact: 'gap-1', comfortable: 'gap-2', spacious: 'gap-3' }

export default function KanbanColumn({ column, apps }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id })
  const filterStatus = useAppStore((s) => s.filterStatus)
  const boardDensity = useAppStore((s) => s.boardDensity)
  const isFiltered = filterStatus !== 'all' && filterStatus !== column.id
  const cardGap = DENSITY_GAP[boardDensity] || 'gap-2'

  const appIds = apps.map((a) => a.id)

  return (
    <div className={`flex flex-col min-w-[280px] max-w-[320px] w-72 shrink-0 transition-opacity duration-200 ${isFiltered ? 'opacity-40' : 'opacity-100'}`}>
      {/* Column header */}
      <div
        className="flex items-center justify-between px-3 py-2 rounded-xl mb-2"
        style={{ backgroundColor: column.bg }}
      >
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: column.color }}
          />
          <span className="text-sm font-semibold" style={{ color: column.color }}>
            {column.label}
          </span>
        </div>
        <span
          className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
          style={{ backgroundColor: column.color }}
        >
          {apps.length}
        </span>
      </div>

      {/* Card list */}
      <div
        ref={setNodeRef}
        className={`flex-1 flex flex-col ${cardGap} p-2 rounded-xl min-h-[120px] transition-colors ${
          isOver ? 'bg-teal-50 dark:bg-teal-900/20 ring-2 ring-teal-300 dark:ring-teal-700' : 'bg-gray-50 dark:bg-gray-800/50'
        }`}
        style={{ maxHeight: 'calc(100vh - 220px)', overflowY: 'auto' }}
      >
        <SortableContext items={appIds} strategy={verticalListSortingStrategy}>
          {apps.length === 0 ? (
            <EmptyColumn status={column.id} />
          ) : (
            apps.map((app) => <ApplicationCard key={app.id} app={app} />)
          )}
        </SortableContext>
      </div>

      {/* Add button */}
      <AddCardButton status={column.id} />
    </div>
  )
}
