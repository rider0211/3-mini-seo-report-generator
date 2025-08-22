import { useEffect, useRef, useState } from "react";

type Option = { value: string | number; label: string };

export default function SimpleSelect({
    value,
    onChange,
    placeholder,
    options,
}: {
    value?: string | number;
    onChange: (v: string | number) => void;
    placeholder: string;
    options: Option[];
}) {
    const [open, setOpen] = useState(false);
    const btnRef = useRef<HTMLButtonElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onDoc = (e: MouseEvent) => {
            if (!listRef.current || !btnRef.current) return;
            const el = e.target as Node;
            if (!listRef.current.contains(el) && !btnRef.current.contains(el)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onDoc);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDoc);
            document.removeEventListener("keydown", onKey);
        };
    }, []);

    const selected = options.find((o) => o.value === value);

    return (
        <div className="relative">
            <button
                ref={btnRef}
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="w-full rounded-xl px-3 py-2 bg-white/5 border border-white/10 text-white flex items-center justify-between"
            >
                <span className={selected ? "" : "text-white/50"}>
                    {selected?.label ?? placeholder}
                </span>
                <svg className="w-4 h-4 opacity-70" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M5 7l5 6 5-6H5z" />
                </svg>
            </button>

            {open && (
                <div
                    ref={listRef}
                    className="absolute mt-1 w-full max-h-60 overflow-auto rounded-xl border border-white/10 bg-zinc-900 text-white shadow-xl z-50"
                    role="listbox"
                >
                    {options.length === 0 && (
                        <div className="px-3 py-2 text-white/50">No options</div>
                    )}
                    {options.map((o) => (
                        <button
                            key={String(o.value)}
                            type="button"
                            role="option"
                            aria-selected={o.value === value}
                            onClick={() => {
                                onChange(o.value);
                                setOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 hover:bg-white/10 ${o.value === value ? "bg-white/10" : ""
                                }`}
                        >
                            {o.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
