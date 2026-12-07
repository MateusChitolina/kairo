import { ReactNode, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { ColorSwatches } from '@/components/color-swatches';
import { DateField, TimeField } from '@/components/date-field';
import { Field, inputStyle } from '@/components/field';
import { ChipGroup, OptionPicker } from '@/components/option-picker';
import { SwitchRow } from '@/components/switch-row';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { EVENT_COLORS } from '@/constants/palette';
import { Radius, Spacing } from '@/constants/theme';
import { Calendar, RecurrenceFreq } from '@/data/types';
import { useAppearance } from '@/features/appearance/AppearanceProvider';
import { DraftErrors, EventDraft, validateDraft } from '@/features/events/eventService';
import { reminderOptions } from '@/features/events/reminderOptions';
import { useTheme } from '@/hooks/use-theme';
import { addDays, combineDateAndTime, daysBetween, timeOfDay, toDateKey } from '@/utils/date';

const REPEAT_OPTIONS: { value: RecurrenceFreq | 'none'; label: string }[] = [
  { value: 'none', label: 'Não repete' },
  { value: 'daily', label: 'Todo dia' },
  { value: 'weekly', label: 'Toda semana' },
  { value: 'monthly', label: 'Todo mês' },
  { value: 'yearly', label: 'Todo ano' },
];

const INTERVAL_UNIT: Record<RecurrenceFreq, [string, string]> = {
  daily: ['dia', 'dias'],
  weekly: ['semana', 'semanas'],
  monthly: ['mês', 'meses'],
  yearly: ['ano', 'anos'],
};

const COLOR_LABELS = Object.fromEntries(EVENT_COLORS.map((color) => [color.value, color.label]));

interface EventFormProps {
  initial: EventDraft;
  calendars: Calendar[];
  submitLabel: string;
  onSubmit: (draft: EventDraft) => Promise<void>;
  footer?: ReactNode;
}

export function EventForm({ initial, calendars, submitLabel, onSubmit, footer }: EventFormProps) {
  const theme = useTheme();
  const { settings } = useAppearance();
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [intervalText, setIntervalText] = useState(String(initial.recurrence_interval));
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const calendar = calendars.find((item) => item.id === draft.calendar_id);

  function patch(changes: Partial<EventDraft>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  function changeStartDate(value: string) {
    const length = daysBetween(draft.startDate, draft.endDate);
    patch({ startDate: value, endDate: addDays(value, length) });
  }

  // Mudar o início mantém a duração, como no Google Agenda.
  function changeStartTime(value: string) {
    const start = combineDateAndTime(draft.startDate, draft.startTime);
    const end = combineDateAndTime(draft.endDate, draft.endTime);
    const duration = end.getTime() - start.getTime();
    const newEnd = new Date(combineDateAndTime(draft.startDate, value).getTime() + duration);
    patch({ startTime: value, endDate: toDateKey(newEnd), endTime: timeOfDay(newEnd) });
  }

  function toggleAllDay(allDay: boolean) {
    patch({
      all_day: allDay,
      reminders: allDay ? settings.default_all_day_reminders : settings.default_reminders,
    });
  }

  function toggleReminder(minutes: number) {
    patch({
      reminders: draft.reminders.includes(minutes)
        ? draft.reminders.filter((item) => item !== minutes)
        : [...draft.reminders, minutes],
    });
  }

  async function handleSubmit() {
    const found = validateDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSubmitError('');
    setSaving(true);
    try {
      await onSubmit(draft);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Não foi possível salvar.');
    } finally {
      setSaving(false);
    }
  }

  const units = draft.recurrence_freq ? INTERVAL_UNIT[draft.recurrence_freq] : null;

  return (
    <View style={styles.form}>
      <TextField
        label="Título"
        value={draft.title}
        onChangeText={(title) => patch({ title })}
        error={errors.title}
        placeholder="Adicionar título"
        autoFocus={!initial.title}
        maxLength={120}
        style={{ fontFamily: theme.heading(700), fontSize: 22 * theme.scale, minHeight: 58 }}
      />

      <Field label="Agenda">
        <ChipGroup
          options={calendars.map((item) => ({ value: item.id, label: item.nome, color: item.cor }))}
          selected={[draft.calendar_id]}
          onToggle={(calendar_id) => patch({ calendar_id })}
        />
      </Field>

      <Field label="Cor">
        <View style={styles.colorRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cor da agenda"
            aria-selected={draft.cor === null}
            onPress={() => patch({ cor: null })}
            style={[
              styles.calendarColor,
              {
                borderColor: draft.cor === null ? theme.primary : theme.border,
                backgroundColor: draft.cor === null ? theme.primarySoft : theme.surface,
              },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: calendar?.cor ?? theme.textMuted }]} />
            <ThemedText type="small">Cor da agenda</ThemedText>
          </Pressable>
        </View>
        <ColorSwatches
          colors={EVENT_COLORS.map((color) => color.value)}
          labels={COLOR_LABELS}
          value={draft.cor}
          onChange={(cor) => patch({ cor })}
          customTitle="Cor do compromisso"
        />
      </Field>

      <SwitchRow label="Dia inteiro" value={draft.all_day} onChange={toggleAllDay} />

      <View style={styles.pair}>
        <View style={styles.flex}>
          <Field label="Início">
            <DateField label="Data de início" value={draft.startDate} onChange={changeStartDate} />
          </Field>
        </View>
        {!draft.all_day && (
          <View style={styles.time}>
            <Field label="Hora">
              <TimeField
                label="Hora de início"
                value={draft.startTime}
                onChange={changeStartTime}
              />
            </Field>
          </View>
        )}
      </View>
      <View style={styles.pair}>
        <View style={styles.flex}>
          <Field label="Fim" error={errors.end}>
            <DateField
              label="Data de fim"
              value={draft.endDate}
              onChange={(endDate) => patch({ endDate })}
            />
          </Field>
        </View>
        {!draft.all_day && (
          <View style={styles.time}>
            <Field label="Hora">
              <TimeField
                label="Hora de fim"
                value={draft.endTime}
                onChange={(endTime) => patch({ endTime })}
              />
            </Field>
          </View>
        )}
      </View>

      <OptionPicker
        label="Repetir"
        options={REPEAT_OPTIONS}
        value={draft.recurrence_freq ?? 'none'}
        onChange={(value) => patch({ recurrence_freq: value === 'none' ? null : value })}
      />
      {units && (
        <View style={[styles.repeatBox, { borderColor: theme.border }]}>
          <Field label="Repetir a cada" error={errors.interval}>
            <View style={styles.intervalRow}>
              <TextInput
                accessibilityLabel="Intervalo da repetição"
                keyboardType="number-pad"
                value={intervalText}
                maxLength={3}
                onChangeText={(text) => {
                  setIntervalText(text);
                  patch({ recurrence_interval: Number(text) });
                }}
                style={[inputStyle(theme, !!errors.interval), styles.intervalInput]}
              />
              <ThemedText>{draft.recurrence_interval === 1 ? units[0] : units[1]}</ThemedText>
            </View>
          </Field>
          <SwitchRow
            label="Termina em uma data"
            value={draft.recurrence_until !== null}
            onChange={(on) => patch({ recurrence_until: on ? addDays(draft.startDate, 30) : null })}
          />
          {draft.recurrence_until !== null && (
            <Field label="Última repetição" error={errors.until}>
              <DateField
                label="Data da última repetição"
                value={draft.recurrence_until}
                onChange={(recurrence_until) => patch({ recurrence_until })}
              />
            </Field>
          )}
        </View>
      )}

      <Field
        label="Lembretes"
        hint={Platform.OS === 'web' ? 'Lembretes tocam só no app Android.' : undefined}
      >
        <ChipGroup
          options={reminderOptions(draft.all_day, draft.reminders)}
          selected={draft.reminders}
          onToggle={toggleReminder}
        />
      </Field>

      <TextField
        label="Local"
        value={draft.location}
        onChangeText={(location) => patch({ location })}
        placeholder="Opcional"
        maxLength={200}
      />
      <TextField
        label="Observação"
        value={draft.note}
        onChangeText={(note) => patch({ note })}
        placeholder="Opcional"
        multiline
        maxLength={2000}
        style={styles.note}
      />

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
  flex: {
    flex: 1,
  },
  pair: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  time: {
    width: 150,
  },
  colorRow: {
    flexDirection: 'row',
  },
  calendarColor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  repeatBox: {
    gap: Spacing.three,
    padding: Spacing.three,
    borderWidth: 1,
    borderRadius: Radius.md,
  },
  intervalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  intervalInput: {
    width: 80,
    textAlign: 'center',
  },
  note: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
});
