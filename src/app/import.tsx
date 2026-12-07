import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { DateField } from '@/components/date-field';
import { Field } from '@/components/field';
import { ChipGroup } from '@/components/option-picker';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { EVENT_COLORS } from '@/constants/palette';
import { Spacing } from '@/constants/theme';
import { repositories } from '@/data';
import { useCalendars } from '@/features/calendars/useCalendars';
import {
  applyImport,
  ImportPreview,
  ImportSummary,
  previewImport,
} from '@/features/import/importService';
import { addMonthsClamped, todayKey } from '@/utils/date';
import { pickTextFile } from '@/utils/files';

const STEPS = [
  'No computador, abra calendar.google.com.',
  'Configurações (engrenagem) > Importar e exportar > Exportar.',
  'Abra o .zip baixado: há um arquivo .ics por agenda.',
  'Aqui, escolha o arquivo .ics, confira a prévia e importe.',
];

const NEW_CALENDAR = 'new';

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export default function ImportScreen() {
  const { calendars } = useCalendars();
  const [since, setSince] = useState(addMonthsClamped(todayKey(), -12));
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ImportSummary | null>(null);
  const [error, setError] = useState('');

  async function handlePick() {
    setError('');
    setResult(null);
    try {
      const file = await pickTextFile(['text/calendar', 'application/octet-stream', '*/*']);
      if (!file) return;
      const next = previewImport(file.name, file.text, since);
      const sameName = calendars.find((item) => item.nome === next.calendarName);
      setPreview(next);
      setTarget(sameName ? sameName.id : next.calendarName ? NEW_CALENDAR : null);
    } catch (caught) {
      setPreview(null);
      setError(caught instanceof Error ? caught.message : 'Não foi possível ler o arquivo.');
    }
  }

  async function handleImport() {
    if (!preview) return;
    setBusy(true);
    setError('');
    try {
      let calendarId = target ?? calendars.find((item) => item.is_default)?.id;
      if (target === NEW_CALENDAR) {
        const color = EVENT_COLORS[(calendars.length + 6) % EVENT_COLORS.length].value;
        calendarId = (
          await repositories.calendars.create({ nome: preview.calendarName, cor: color })
        ).id;
      }
      if (!calendarId) throw new Error('Escolha uma agenda.');
      setResult(await applyImport(preview.plan, calendarId));
      setPreview(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível importar.');
    } finally {
      setBusy(false);
    }
  }

  const options = [
    ...(preview?.calendarName && !calendars.some((item) => item.nome === preview.calendarName)
      ? [{ value: NEW_CALENDAR, label: `Nova agenda "${preview.calendarName}"` }]
      : []),
    ...calendars.map((item) => ({ value: item.id, label: item.nome, color: item.cor })),
  ];
  const selected = target ?? calendars.find((item) => item.is_default)?.id ?? null;
  const plan = preview?.plan;

  return (
    <Screen>
      <Card>
        <ThemedText type="bold">Como exportar do Google Agenda</ThemedText>
        {STEPS.map((step, index) => (
          <View key={step} style={styles.step}>
            <ThemedText type="smallBold" themeColor="primary">{`${index + 1}.`}</ThemedText>
            <ThemedText type="small" style={styles.flex}>
              {step}
            </ThemedText>
          </View>
        ))}
      </Card>
      <Field
        label="Trazer compromissos a partir de"
        hint="Os anteriores ficam de fora. Repetições que continuam até hoje entram."
      >
        <DateField label="Importar a partir de" value={since} onChange={setSince} />
      </Field>
      <Button
        title={preview ? 'Escolher outro arquivo' : 'Escolher arquivo .ics'}
        variant={preview ? 'secondary' : 'primary'}
        onPress={handlePick}
      />

      {plan && preview && (
        <Card>
          <ThemedText type="bold">{preview.fileName}</ThemedText>
          <ThemedText>{plural(plan.events.length, 'compromisso', 'compromissos')}</ThemedText>
          {plan.recurring > 0 && (
            <ThemedText themeColor="textSecondary">
              {`${plural(plan.recurring, 'repetição mantida', 'repetições mantidas')} como no Google.`}
            </ThemedText>
          )}
          {plan.expanded > 0 && (
            <ThemedText themeColor="textSecondary">
              {`${plural(plan.expanded, 'repetição ajustada', 'repetições ajustadas')}: o app não repete desse jeito, então ${plan.expanded === 1 ? 'ela vira' : 'elas viram'} compromissos avulsos até daqui a 1 ano.`}
            </ThemedText>
          )}
          {plan.ignoredOld > 0 && (
            <ThemedText themeColor="textSecondary">
              {`${plural(plan.ignoredOld, 'anterior', 'anteriores')} à data escolhida ${plan.ignoredOld === 1 ? 'fica' : 'ficam'} de fora.`}
            </ThemedText>
          )}
          <Field label="Importar para">
            <ChipGroup
              options={options}
              selected={selected ? [selected] : []}
              onToggle={setTarget}
            />
          </Field>
          <Button title="Importar" onPress={handleImport} loading={busy} disabled={!selected} />
        </Card>
      )}

      {!!error && <ThemedText themeColor="negative">{error}</ThemedText>}
      {result && (
        <Card>
          <ThemedText type="bold">Importação concluída</ThemedText>
          <ThemedText>{`${plural(result.created, 'compromisso novo', 'compromissos novos')}.`}</ThemedText>
          {result.updated > 0 && (
            <ThemedText themeColor="textSecondary">
              {`${plural(result.updated, 'atualizado', 'atualizados')} com as mudanças do Google.`}
            </ThemedText>
          )}
          {result.unchanged > 0 && (
            <ThemedText themeColor="textSecondary">
              {`${plural(result.unchanged, 'já estava', 'já estavam')} no app sem mudanças.`}
            </ThemedText>
          )}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  step: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  flex: {
    flex: 1,
  },
});
