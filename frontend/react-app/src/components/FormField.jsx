import { useId } from 'react'

export default function FormField({
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  compact = false,
  ...inputProps
}) {
  const id = useId()
  const inputPadding = compact ? 'p-2' : 'p-3'
  const labelStyle = compact
    ? 'block text-sm font-bold text-gray-600 mb-1'
    : 'block font-bold text-gray-700 mb-2'

  return (
    <div className="flex-1">
      <label htmlFor={id} className={labelStyle}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full border border-gray-300 ${inputPadding} rounded bg-white text-gray-900`}
        {...inputProps}
      />
    </div>
  )
}
