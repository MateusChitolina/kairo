import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface PickerFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

// No navegador o DateTimePicker nativo não existe; os inputs de data e hora abrem o
// seletor do próprio sistema e já trabalham em AAAA-MM-DD e HH:mm.
function WebInput({ label, value, onChange, type }: PickerFieldProps & { type: 'date' | 'time' }) {
  const theme = useTheme();
  return (
    <input
      type={type}
      aria-label={label}
      value={value}
      onChange={(event) => {
        if (event.target.value) onChange(event.target.value);
      }}
      style={{
        height: 50,
        borderRadius: Radius.md,
        border: `1px solid ${theme.border}`,
        backgroundColor: theme.surface,
        color: theme.text,
        padding: '0 14px',
        fontSize: 16,
        fontFamily: theme.body(400),
        colorScheme: theme.isDark ? 'dark' : 'light',
        boxSizing: 'border-box',
        width: '100%',
        // O Safari do iPhone dá aos campos de data uma largura mínima própria e
        // centraliza o texto; sem a aparência nativa eles respeitam o layout.
        display: 'block',
        minWidth: 0,
        maxWidth: '100%',
        appearance: 'none',
        WebkitAppearance: 'none',
        textAlign: 'left',
      }}
    />
  );
}

export function DateField(props: PickerFieldProps) {
  return <WebInput {...props} type="date" />;
}

export function TimeField(props: PickerFieldProps) {
  return <WebInput {...props} type="time" />;
}
