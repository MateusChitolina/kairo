import { ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ColorSwatches } from '@/components/color-swatches';
import { Field } from '@/components/field';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { EVENT_COLORS } from '@/constants/palette';
import { Spacing } from '@/constants/theme';

const COLOR_LABELS = Object.fromEntries(EVENT_COLORS.map((color) => [color.value, color.label]));

export function CalendarForm({
  initial,
  submitLabel,
  onSubmit,
  footer,
}: {
  initial: { nome: string; cor: string };
  submitLabel: string;
  onSubmit: (values: { nome: string; cor: string }) => Promise<void>;
  footer?: ReactNode;
}) {
  const [nome, setNome] = useState(initial.nome);
  const [cor, setCor] = useState(initial.cor);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit() {
    if (!nome.trim()) {
      setError('Dê um nome à agenda.');
      return;
    }
    setError('');
    setSubmitError('');
    setSaving(true);
    try {
      await onSubmit({ nome: nome.trim(), cor });
    } catch (caught) {
      setSubmitError(caught instanceof Error ? caught.message : 'Não foi possível salvar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.form}>
      <TextField
        label="Nome"
        value={nome}
        onChangeText={setNome}
        error={error}
        placeholder="Ex.: Trabalho"
        autoFocus={!initial.nome}
        maxLength={60}
      />
      <Field label="Cor">
        <ColorSwatches
          colors={EVENT_COLORS.map((color) => color.value)}
          labels={COLOR_LABELS}
          value={cor}
          onChange={setCor}
          customTitle="Cor da agenda"
        />
      </Field>
      {!!submitError && <ThemedText themeColor="negative">{submitError}</ThemedText>}
      <Button title={submitLabel} onPress={handleSubmit} loading={saving} />
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.three,
  },
});
