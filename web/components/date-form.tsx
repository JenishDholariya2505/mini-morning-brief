import Form from "next/form";
import { SubmitDateButton } from "./submit-date-button";

interface DateFormProps {
  date?: string;
  min?: string;
  max?: string;
}

/** The chosen date lives in the URL, so a brief can be bookmarked or shared. */
export function DateForm({ date, min, max }: DateFormProps) {
  return (
    <Form action="/" className="flex items-end gap-2">
      <label className="text-sm text-header-muted">
        Brief date
        <input
          key={date}
          type="date"
          name="date"
          defaultValue={date}
          min={min}
          max={max}
          required
          className="mt-1 block h-11 rounded-lg border border-line bg-card px-3 text-base text-ink"
        />
      </label>
      <SubmitDateButton />
    </Form>
  );
}
