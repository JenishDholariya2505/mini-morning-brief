interface DateFormProps {
  date?: string;
  min?: string;
  max?: string;
}

/** A plain GET form: the chosen date lives in the URL and can be shared. */
export function DateForm({ date, min, max }: DateFormProps) {
  return (
    <form className="flex items-end gap-2">
      <label className="text-sm text-muted">
        Brief date
        <input
          key={date}
          type="date"
          name="date"
          defaultValue={date}
          min={min}
          max={max}
          required
          className="mt-1 block h-10 rounded border border-line bg-card px-2 text-base text-ink"
        />
      </label>
      <button className="h-10 rounded bg-ink px-4 font-medium text-page">
        Show
      </button>
    </form>
  );
}
