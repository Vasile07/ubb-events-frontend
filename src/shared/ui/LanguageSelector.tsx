import { useEffect, useRef, useState } from "react";
import {
  LANGUAGES,
  useLanguagePreference,
  type LanguageCode,
} from "../i18n/LanguagePreference";

export function LanguageSelector() {
  const { language, setLanguage } = useLanguagePreference();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const options = useRef<Array<HTMLButtonElement | null>>([]);
  const current =
    LANGUAGES.find((item) => item.code === language) ?? LANGUAGES[0];
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  function openMenu(
    index = Math.max(
      0,
      LANGUAGES.findIndex((item) => item.code === language),
    ),
  ) {
    setActive(index);
    setOpen(true);
    requestAnimationFrame(() => options.current[index]?.focus());
  }
  function move(delta: number) {
    const next = (active + delta + LANGUAGES.length) % LANGUAGES.length;
    setActive(next);
    options.current[next]?.focus();
  }
  function choose(code: LanguageCode) {
    setLanguage(code);
    setOpen(false);
  }
  return (
    <div
      className="language-selector"
      ref={root}
      data-testid="language-selector"
    >
      <button
        type="button"
        className="language-selector-trigger"
        aria-label={`Language: ${current.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(event) => {
          if (["ArrowDown", "Enter", " "].includes(event.key)) {
            event.preventDefault();
            openMenu();
          }
        }}
      >
        {current.flag} {current.shortCode} <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div
          className="language-selector-menu"
          role="menu"
          aria-label="Choose language"
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              move(1);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              move(-1);
            } else if (event.key === "Home") {
              event.preventDefault();
              setActive(0);
              options.current[0]?.focus();
            } else if (event.key === "End") {
              event.preventDefault();
              setActive(3);
              options.current[3]?.focus();
            } else if (event.key === "Escape") {
              event.preventDefault();
              setOpen(false);
              root.current
                ?.querySelector<HTMLButtonElement>(".language-selector-trigger")
                ?.focus();
            }
          }}
        >
          {LANGUAGES.map((item, index) => (
            <button
              key={item.code}
              ref={(element) => {
                options.current[index] = element;
              }}
              type="button"
              role="menuitem"
              aria-label={item.name}
              className={item.code === language ? "is-selected" : undefined}
              onClick={() => choose(item.code)}
              onKeyDown={(event) => {
                if (["Enter", " "].includes(event.key)) {
                  event.preventDefault();
                  choose(item.code);
                }
              }}
            >
              {item.flag} <span>{item.name}</span>{" "}
              <strong>{item.shortCode}</strong>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
