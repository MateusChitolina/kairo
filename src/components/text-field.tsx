import { TextInput, TextInputProps } from 'react-native';

import { Field, inputStyle } from '@/components/field';
import { useTheme } from '@/hooks/use-theme';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
}

export function TextField({ label, error, style, ...rest }: TextFieldProps) {
  const theme = useTheme();
  return (
    <Field label={label} error={error}>
      <TextInput
        accessibilityLabel={label}
        style={[inputStyle(theme, !!error), rest.multiline && { paddingVertical: 12 }, style]}
        placeholderTextColor={theme.textMuted}
        {...rest}
      />
    </Field>
  );
}
