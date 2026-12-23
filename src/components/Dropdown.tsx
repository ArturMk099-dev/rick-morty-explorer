import type { DropdownOption } from "../types";
import type { KeyboardEvent } from "react";
import { useEffect, useRef, useId, useState } from "react";

interface DropdownProps {
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
}

function Dropdown(props: DropdownProps) {
  const dropdownId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const selectedOption = props.options.find(
    (option) => option.value === props.value,
  );
  const selectedIndex = props.options.findIndex(
    (option) => option.value === props.value,
  );
  const activeOption = props.options[activeIndex];

  useEffect(() => {
    if (!isOpen) return;
    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (dropdownRef.current && !dropdownRef.current.contains(target))
        setIsOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);
  useEffect(() => {
    if (isOpen === false || activeIndex < 0) return;
    const optionElement = document.getElementById(
      dropdownId + "-option-" + activeIndex,
    );
    optionElement?.scrollIntoView({ block: "nearest" });
  }, [isOpen, activeIndex, dropdownId]);
  function openDropdown() {
    if (props.options.length === 0) return;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setIsOpen(true);
  }
  function selectOption(value: string) {
    props.onChange(value);
    setIsOpen(false);
    buttonRef.current?.focus();
  }
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" || event.key === "Tab") {
      setIsOpen(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) {
        openDropdown();
        return;
      }
      setActiveIndex((prev) => Math.min(prev + 1, props.options.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        openDropdown();
        return;
      }
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (event.repeat === true) return;
      if (!isOpen) {
        openDropdown();
        return;
      }

      if (activeOption) {
        selectOption(activeOption.value);
      }
    }
  }
  return (
    <div className="dropdown" ref={dropdownRef}>
      <span id={dropdownId + "-label"}>{props.label}</span>
      <button
        type="button"
        className="dropdown-trigger"
        onClick={() => (isOpen ? setIsOpen(false) : openDropdown())}
        onKeyDown={handleKeyDown}
        aria-labelledby={dropdownId + "-label"}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dropdownId + "-listbox" : undefined}
        role="combobox"
        aria-activedescendant={
          isOpen && activeIndex >= 0 && activeIndex < props.options.length
            ? dropdownId + "-option-" + activeIndex
            : undefined
        }
        ref={buttonRef}
      >
        {selectedOption?.label ?? "Select..."}
      </button>
      {isOpen && (
        <ul
          className="dropdown-options"
          id={dropdownId + "-listbox"}
          role="listbox"
          aria-labelledby={dropdownId + "-label"}
        >
          {props.options.map((option, index) => (
            <li
              key={option.value}
              onClick={() => selectOption(option.value)}
              role="option"
              aria-selected={option.value === props.value}
              id={dropdownId + "-option-" + index}
              className={
                index === activeIndex
                  ? "dropdown-option is-active"
                  : "dropdown-option"
              }
              onMouseMove={() => setActiveIndex(index)}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Dropdown;
