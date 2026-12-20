export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  className = '',
  onClick,
  disabled = false,
  ...rest // aria-label, title, etc.
}) {
  const variants = {
    primary: 'bg-orange-500 text-white hover:bg-orange-600',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    danger: 'text-red-500 hover:underline bg-transparent p-0',
    dashed:
      'w-full border-2 border-gray-300 border-dashed text-gray-600 py-3 hover:border-orange-500 hover:text-orange-500 transition-colors',
  }

  const baseStyle =
    variant === 'danger'
      ? 'font-bold cursor-pointer'
      : 'font-bold py-3 px-6 rounded transition-colors cursor-pointer'

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyle} ${variants[variant] || variants.primary} ${className} disabled:opacity-50 disabled:cursor-not-allowed`}
      {...rest}
    >
      {children}
    </button>
  )
}
