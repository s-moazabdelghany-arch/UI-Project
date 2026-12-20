import { memo } from 'react'
import Card from './Card'
import Button from './Button'

function ExerciseCard({ exercise, isAdded, onAdd, onDetails }) {
  return (
    <Card className="flex flex-col justify-between gap-4">
      <div>
        <img
          src={exercise.image}
          alt={`${exercise.muscle} exercise`}
          loading="lazy"
          className="w-full h-28 object-cover rounded mb-3"
        />
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-bold uppercase tracking-wide text-orange-600 bg-orange-50 px-2.5 py-1 rounded">
            {exercise.muscle}
          </span>
          <span className="text-xs text-gray-500 font-medium">{exercise.difficulty}</span>
        </div>
        <h3 className="text-lg font-bold text-gray-900">{exercise.name}</h3>
        <p className="text-sm text-gray-600 mt-1">Equipment: {exercise.equipment}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <Button
          type="button"
          variant={isAdded ? 'secondary' : 'primary'}
          className="py-2 px-4 text-sm flex-1"
          onClick={() => onAdd(exercise)}
        >
          {isAdded ? 'Added to Routine' : '+ Add to Routine'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="py-2 px-4 text-sm"
          onClick={() => onDetails(exercise)}
        >
          Details
        </Button>
      </div>
    </Card>
  )
}

export default memo(ExerciseCard)
