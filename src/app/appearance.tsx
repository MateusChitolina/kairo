import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CalendarGrid, WeekdayHeader } from '@/components/calendar-grid';
import { Card } from '@/components/card';
import { ColorSwatches } from '@/components/color-swatches';
import { Field } from '@/components/field';
import { OptionPicker } from '@/components/option-picker';
import { Screen } from '@/components/screen';
import { SectionTitle } from '@/components/section-title';
import { ThemedText } from '@/components/themed-text';
import { FONT_FAMILIES, FontKind } from '@/constants/fonts';
import { ACCENT_SWATCHES, BACKGROUND_SWATCHES, EVENT_COLORS } from '@/constants/palette';
import { Radius, Spacing } from '@/constants/theme';
import { CalendarEvent, DayNumberWeight } from '@/data/types';
import { useAppearance } from '@/features/appearance/AppearanceProvider';
import { DEFAULT_APPEARANCE } from '@/features/appearance/defaults';
import { fontName, loadFontFamilies } from '@/features/appearance/fonts';
import { expandEvent } from '@/features/events/expand';
import { DisplayOccurrence, holidayOccurrences } from '@/features/events/occurrences';
import { chunkWeeks } from '@/features/navigation/period';
import { useTheme } from '@/hooks/use-theme';
import { addDays, combineDateAndTime, startOfWeek, todayKey, weekDays } from '@/utils/date';

function sampleEvent(
  id: string,
  title: string,
  start: string,
  end: string,
  allDay: boolean,
): CalendarEvent {
  return {
    id,
    calendar_id: 'preview',
    title,
    cor: null,
    all_day: allDay,
    start_date: allDay ? start : null,
    end_date: allDay ? end : null,
    starts_at: allDay ? null : combineDateAndTime(start, '19:30').toISOString(),
    ends_at: allDay ? null : combineDateAndTime(end, '20:30').toISOString(),
    location: null,
    note: null,
    recurrence_freq: null,
    recurrence_interval: 1,
    recurrence_until: null,
    import_uid: null,
    created_at: '',
    updated_at: '',
  };
}

// Duas semanas de exemplo para ver as mudanças na hora.
function previewOccurrences(days: string[], holidayColor: string): DisplayOccurrence[] {
  const samples: [CalendarEvent, string][] = [
    [sampleEvent('p1', 'Viagem', days[1], days[3], true), EVENT_COLORS[6].value],
    [sampleEvent('p2', 'Pilates', days[2], days[2], false), EVENT_COLORS[8].value],
    [sampleEvent('p3', 'Jantar', days[5], days[5], false), EVENT_COLORS[2].value],
    [sampleEvent('p4', 'Aniversário', days[9], days[9], true), EVENT_COLORS[4].value],
    [sampleEvent('p5', 'Dentista', days[11], days[11], false), EVENT_COLORS[0].value],
  ];
  const occurrences = samples.flatMap(([event, color]) =>
    expandEvent(event, [], days[0], days[13]).map((occurrence) => ({
      ...occurrence,
      color,
      calendarName: '',
    })),
  );
  return [...occurrences, ...holidayOccurrences(days[0], days[13], holidayColor)];
}

const PREVIEW_HEIGHT = 180;

const WEIGHTS: { value: DayNumberWeight; label: string }[] = [
  { value: 400, label: 'Normal' },
  { value: 500, label: 'Médio' },
  { value: 700, label: 'Negrito' },
  { value: 800, label: 'Extra' },
];

function FontList({
  kind,
  value,
  onChange,
  weight,
}: {
  kind: FontKind | 'all';
  value: string;
  onChange: (id: string) => void;
  weight: number;
}) {
  const theme = useTheme();
  const families = FONT_FAMILIES.filter((family) => kind === 'all' || family.kind === kind);
  return (
    <View style={styles.fontGrid}>
      {families.map((family) => {
        const active = family.id === value;
        return (
          <Pressable
            key={family.id}
            accessibilityRole="radio"
            accessibilityLabel={family.label}
            aria-checked={active}
            onPress={() => onChange(family.id)}
            style={[
              styles.fontOption,
              {
                borderColor: active ? theme.primary : theme.border,
                backgroundColor: active ? theme.primarySoft : theme.surface,
              },
            ]}
          >
            <Text
              style={{ color: theme.text, fontFamily: fontName(family.id, weight), fontSize: 22 }}
            >
              Aa 12
            </Text>
            <Text
              numberOfLines={1}
              style={{
                color: theme.textSecondary,
                fontFamily: fontName(family.id, 400),
                fontSize: 12,
              }}
            >
              {family.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function AppearanceScreen() {
  const theme = useTheme();
  const { settings, update } = useAppearance();
  const [fontsReady, setFontsReady] = useState(false);
  const days = weekDays(startOfWeek(todayKey(), settings.week_starts_on), 14);

  useEffect(() => {
    loadFontFamilies(
      FONT_FAMILIES.map((family) => family.id),
      [400, 700],
    )
      .catch(() => undefined)
      .finally(() => setFontsReady(true));
  }, []);

  return (
    <Screen>
      <Card style={styles.preview}>
        <ThemedText type="title">Pré-visualização</ThemedText>
        <View>
          <WeekdayHeader variant="mobile" />
          <CalendarGrid
            weeks={chunkWeeks(days)}
            occurrences={previewOccurrences(days, settings.holiday_color)}
            height={PREVIEW_HEIGHT}
            variant="mobile"
            selectedDate={addDays(days[0], 3)}
            onPressDay={() => undefined}
          />
        </View>
      </Card>

      <SectionTitle>Cores</SectionTitle>
      <Card>
        <Field label="Fundo">
          <ColorSwatches
            colors={BACKGROUND_SWATCHES}
            value={settings.background_color}
            onChange={(background_color) => update({ background_color })}
            customTitle="Cor de fundo"
          />
        </Field>
        <Field label="Destaque" hint="Botões, dia de hoje e seleção.">
          <ColorSwatches
            colors={ACCENT_SWATCHES}
            value={settings.accent_color}
            onChange={(accent_color) => update({ accent_color })}
            customTitle="Cor de destaque"
          />
        </Field>
        <Field label="Feriados">
          <ColorSwatches
            colors={EVENT_COLORS.map((color) => color.value)}
            value={settings.holiday_color}
            onChange={(holiday_color) => update({ holiday_color })}
            customTitle="Cor dos feriados"
          />
        </Field>
        <OptionPicker
          label="Cor do texto"
          options={[
            { value: 'auto', label: 'Automática' },
            { value: 'light', label: 'Clara' },
            { value: 'dark', label: 'Escura' },
          ]}
          value={settings.text_mode}
          onChange={(text_mode) => update({ text_mode })}
          hint="Automática escolhe a que tem mais contraste com o fundo."
        />
      </Card>

      <SectionTitle>Fontes</SectionTitle>
      <Card>
        <Field label="Títulos e números dos dias">
          {fontsReady && (
            <FontList
              kind="all"
              value={settings.heading_font}
              weight={settings.day_number_weight}
              onChange={(heading_font) => update({ heading_font })}
            />
          )}
        </Field>
        <OptionPicker
          label="Peso dos números dos dias"
          options={WEIGHTS}
          value={settings.day_number_weight}
          onChange={(day_number_weight) => update({ day_number_weight })}
        />
        <Field label="Textos">
          {fontsReady && (
            <FontList
              kind="sans"
              value={settings.body_font}
              weight={400}
              onChange={(body_font) => update({ body_font })}
            />
          )}
        </Field>
        <OptionPicker
          label="Tamanho do texto"
          options={[
            { value: 'sm', label: 'Pequeno' },
            { value: 'md', label: 'Médio' },
            { value: 'lg', label: 'Grande' },
          ]}
          value={settings.text_scale}
          onChange={(text_scale) => update({ text_scale })}
        />
      </Card>

      <Pressable
        accessibilityRole="button"
        onPress={() =>
          update({
            background_color: DEFAULT_APPEARANCE.background_color,
            accent_color: DEFAULT_APPEARANCE.accent_color,
            holiday_color: DEFAULT_APPEARANCE.holiday_color,
            text_mode: DEFAULT_APPEARANCE.text_mode,
            heading_font: DEFAULT_APPEARANCE.heading_font,
            body_font: DEFAULT_APPEARANCE.body_font,
            day_number_weight: DEFAULT_APPEARANCE.day_number_weight,
            text_scale: DEFAULT_APPEARANCE.text_scale,
          })
        }
        style={[styles.reset, { borderColor: theme.border }]}
      >
        <ThemedText type="smallBold" themeColor="textSecondary">
          Voltar ao visual original
        </ThemedText>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: {
    gap: Spacing.two,
  },
  fontGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  fontOption: {
    width: 140,
    flexGrow: 1,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 2,
  },
  reset: {
    alignItems: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: Radius.pill,
  },
});
