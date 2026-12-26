import { Button, Icon } from "@techbridge/ui";

export interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  /** True while a reply is in flight: the input stays readable, sending stops. */
  busy: boolean;
  labels: { placeholder: string; hint: string; send: string; sending: string };
}

/**
 * The input. Sending is disabled while the field is empty or a reply is still
 * being written, and Enter sends while Shift+Enter keeps the line break.
 */
export function Composer({ value, onChange, onSend, busy, labels }: ComposerProps) {
  const empty = value.trim().length === 0;

  return (
    <div className="chat-composer">
      <textarea
        id="chat-input"
        className="tb-textarea chat-composer__input"
        rows={2}
        aria-label={labels.placeholder}
        placeholder={labels.placeholder}
        value={value}
        disabled={busy}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (!empty && !busy) onSend();
          }
        }}
      />
      <div className="chat-composer__foot">
        <p className="tb-field__hint chat-composer__hint">{labels.hint}</p>
        <Button
          onClick={onSend}
          disabled={empty || busy}
          iconRight={<Icon name="arrowRight" size={14} />}
        >
          {busy ? labels.sending : labels.send}
        </Button>
      </div>
    </div>
  );
}
