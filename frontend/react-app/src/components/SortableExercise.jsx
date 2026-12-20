import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

export default function SortableExercise({ id, label, children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id })

  const style = { transform: CSS.Transform.toString(transform), transition }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-gray-50 border rounded p-4 flex gap-3 ${
        isDragging ? 'border-orange-500 shadow-lg relative z-10 opacity-90' : 'border-gray-200'
      }`}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        aria-label={`Reorder ${label}`}
        className="touch-none cursor-grab active:cursor-grabbing self-start text-2xl leading-none text-gray-500 hover:text-orange-500 px-2 py-1 rounded focus-visible:outline-2 focus-visible:outline-orange-500"
        {...attributes}
        {...listeners}
      >
        ⠿
      </button>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  )
}
