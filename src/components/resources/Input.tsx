// src/components/ResourcesManagement/Input.tsx
import React from "react"

interface InputProps {
  label: string
  value: string | number
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  required?: boolean
}

export default function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = true,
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
        className="w-full border-2 border-slate-100 p-4 rounded-2xl bg-white font-bold outline-none focus:border-indigo-500 transition-all placeholder:text-slate-300"
      />
    </div>
  )
}
