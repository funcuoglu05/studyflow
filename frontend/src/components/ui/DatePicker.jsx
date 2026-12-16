import { useId } from 'react'
import { CalendarDays } from 'lucide-react'
import { useDatePicker } from '../../hooks/useDatePicker'
import DatePickerPopup from './DatePickerPopup'
import TextInput from './TextInput'

const DATE_PLACEHOLDER = 'tt.mm.jjjj'
const GERMAN_DATE_LENGTH = 10

/**
 * Datumsfeld mit eigenem Kalender – in allen Browsern gleich (statt des Browser-Kalenders).
 * Klick ins Feld oder aufs Icon öffnet den Kalender; das Datum kann auch eingetippt werden (tt.mm.jjjj).
 * `value` und onChange arbeiten mit "YYYY-MM-DD" (siehe useDatePicker).
 */
export default function DatePicker({ name, value, onChange, label, required, error, ...inputProps }) {
  const {
    text,
    selectedDate,
    isOpen,
    focusCalendar,
    containerRef,
    inputRef,
    popupRef,
    open,
    close,
    toggle,
    selectDate,
    clear,
    handleTextChange,
    handleInputKeyDown,
    handleBlur,
  } = useDatePicker({ name, value, onChange })
  const popupId = useId()

  const calendarButton = (
    <button
      type="button"
      onClick={toggle}
      aria-label="Kalender öffnen"
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-controls={isOpen ? popupId : undefined}
      className="-mr-1 flex size-9 shrink-0 items-center justify-center rounded-full text-accent transition hover:bg-icon-bg/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30"
    >
      <CalendarDays aria-hidden="true" className="size-6" strokeWidth={1.75} />
    </button>
  )

  return (
    <div ref={containerRef} onBlur={handleBlur}>
      <TextInput
        {...inputProps}
        ref={inputRef}
        variant="boxed"
        name={name}
        label={label}
        required={required}
        error={error}
        value={text}
        onChange={handleTextChange}
        onClick={() => open()}
        onKeyDown={handleInputKeyDown}
        placeholder={DATE_PLACEHOLDER}
        maxLength={GERMAN_DATE_LENGTH}
        autoComplete="off"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? popupId : undefined}
        endAdornment={calendarButton}
      />
      {isOpen && (
        <DatePickerPopup
          // Getipptes vollständiges Datum: Kalender springt dorthin
          key={selectedDate ?? 'empty'}
          id={popupId}
          popupRef={popupRef}
          selectedDate={selectedDate}
          autoFocus={focusCalendar}
          onSelect={selectDate}
          onClear={clear}
          onClose={() => close({ returnFocus: true })}
        />
      )}
    </div>
  )
}
