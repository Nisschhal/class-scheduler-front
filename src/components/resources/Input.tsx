interface InputProps {
  label: string
  value: string | number
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  required?: boolean
  min?: number | string // Added: min value (for type="number")
  max?: number | string // Added: optional max value
  step?: number | string // Added: step increment (e.g. "1")
}

export default function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = true,
  min,
  max,
  step,
}: InputProps) {
  return (
    <div>
      <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block">
        {label}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        min={min} // Passed to HTML input (works for type="number")
        max={max}
        step={step}
        className="w-full border-2 border-slate-100 p-4 rounded-2xl bg-white font-bold outline-none focus:border-indigo-500 transition-all placeholder:text-slate-300"
      />
    </div>
  )
}
