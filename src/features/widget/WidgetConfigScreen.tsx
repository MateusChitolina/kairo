import { ReactNode, useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { WidgetConfigurationScreenProps, WidgetPreview } from 'react-native-android-widget';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ACCENT_SWATCHES, BACKGROUND_SWATCHES } from '@/constants/palette';
import { device } from '@/data';
import { WidgetConfig, WidgetSnapshot } from '@/data/device';
import { CalendarWidget } from '@/features/widget/CalendarWidget';
import { DEFAULT_WIDGET_CONFIG, PERIOD_LABELS } from '@/features/widget/config';
import { currentSnapshot } from '@/features/widget/sync';
import { readableOn } from '@/utils/color';

type Palette = {
  background: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  primary: string;
};

const FALLBACK: Palette = {
  background: '#121214',
  surface: '#1E1E22',
  border: '#33333A',
  text: '#FFFFFF',
  muted: '#9A9AA2',
  primary: '#D4AF7A',
};

// Esta tela abre numa atividade própria do Android, fora da navegação e do tema do
// app: as cores vêm do snapshot e o texto usa a fonte do sistema.
// A atividade de configuração fica fora do app: precisa do próprio provider de área segura.
export function WidgetConfigScreen(props: WidgetConfigurationScreenProps) {
  return (
    <SafeAreaProvider>
      <ConfigScreen {...props} />
    </SafeAreaProvider>
  );
}

function ConfigScreen({ widgetInfo, renderWidget, setResult }: WidgetConfigurationScreenProps) {
  const window = useWindowDimensions();
  const [snapshot, setSnapshot] = useState<WidgetSnapshot | null>(null);
  const [config, setConfig] = useState<WidgetConfig | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([currentSnapshot(), device.getWidgetConfig(widgetInfo.widgetId)])
      .then(([loaded, stored]) => {
        setSnapshot(loaded);
        setConfig(
          stored ?? {
            ...DEFAULT_WIDGET_CONFIG,
            background_color: loaded.theme.background,
            accent_color: loaded.theme.primary,
            day_number_weight: loaded.theme.day_number_weight,
          },
        );
      })
      .catch(() => {
        setConfig(DEFAULT_WIDGET_CONFIG);
        setError('Não foi possível ler os dados do app.');
      });
  }, [widgetInfo.widgetId]);

  const palette: Palette = snapshot
    ? {
        background: snapshot.theme.background,
        surface: snapshot.theme.surface,
        border: snapshot.theme.border,
        text: snapshot.theme.text,
        muted: snapshot.theme.text_muted,
        primary: snapshot.theme.primary,
      }
    : FALLBACK;

  if (!config) return <View style={[styles.flex, { backgroundColor: palette.background }]} />;

  const patch = (changes: Partial<WidgetConfig>) => setConfig({ ...config, ...changes });
  const widget = (size: { width: number; height: number }) => (
    <CalendarWidget snapshot={snapshot} config={config} width={size.width} height={size.height} />
  );

  async function save() {
    if (!config) return;
    await device.saveWidgetConfig(widgetInfo.widgetId, config);
    renderWidget(widget(widgetInfo));
    setResult('ok');
  }

  const weeks = config.period === 'week1' || config.period === 'week2' || config.period === 'week3';
  const calendars = snapshot?.calendars ?? [];
  const selectedCalendars =
    config.calendar_ids ?? calendars.filter((item) => item.visible).map((item) => item.id);

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: palette.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: palette.text }]}>Widget do Kairo</Text>
        <View style={styles.preview}>
          <WidgetPreview
            renderWidget={widget}
            width={Math.min(widgetInfo.width, window.width - 24)}
            height={widgetInfo.height}
          />
        </View>
        {!!error && <Text style={{ color: palette.muted }}>{error}</Text>}

        <Section title="Período" palette={palette}>
          <Chips
            palette={palette}
            options={Object.entries(PERIOD_LABELS).map(([value, label]) => ({ value, label }))}
            selected={[config.period]}
            onToggle={(period) => patch({ period: period as WidgetConfig['period'] })}
          />
        </Section>
        {weeks && (
          <Section title="Começa" palette={palette}>
            <Chips
              palette={palette}
              options={[
                { value: 'week', label: 'Na semana atual' },
                { value: 'today', label: 'Em hoje' },
              ]}
              selected={[config.start]}
              onToggle={(start) => patch({ start: start as WidgetConfig['start'] })}
            />
          </Section>
        )}
        {config.period === 'month2' && (
          <Section title="Os dois meses" palette={palette}>
            <Chips
              palette={palette}
              options={[
                { value: 'stacked', label: 'Um embaixo do outro' },
                { value: 'side', label: 'Lado a lado' },
              ]}
              selected={[config.two_month_layout]}
              onToggle={(value) =>
                patch({ two_month_layout: value as WidgetConfig['two_month_layout'] })
              }
            />
          </Section>
        )}
        <Section title="Compromissos" palette={palette}>
          <Chips
            palette={palette}
            options={[
              { value: 'auto', label: 'Automático' },
              { value: 'titles', label: 'Títulos' },
              { value: 'dots', label: 'Bolinhas' },
              { value: 'none', label: 'Nenhum' },
            ]}
            selected={[config.detail]}
            onToggle={(detail) => patch({ detail: detail as WidgetConfig['detail'] })}
          />
        </Section>
        <Section title="Agendas" palette={palette}>
          <Chips
            palette={palette}
            options={[{ value: 'app', label: 'As visíveis no app' }]}
            selected={config.calendar_ids === null ? ['app'] : []}
            onToggle={() =>
              patch({ calendar_ids: config.calendar_ids === null ? selectedCalendars : null })
            }
          />
          {config.calendar_ids !== null && (
            <Chips
              palette={palette}
              options={calendars.map((item) => ({
                value: item.id,
                label: item.nome,
                color: item.cor,
              }))}
              selected={config.calendar_ids}
              onToggle={(id) =>
                patch({
                  calendar_ids: config.calendar_ids?.includes(id)
                    ? config.calendar_ids.filter((item) => item !== id)
                    : [...(config.calendar_ids ?? []), id],
                })
              }
            />
          )}
        </Section>
        <Section title="Aparência" palette={palette}>
          <Chips
            palette={palette}
            options={[
              { value: 'app', label: 'Igual ao app' },
              { value: 'custom', label: 'Própria' },
            ]}
            selected={[config.appearance]}
            onToggle={(value) => patch({ appearance: value as WidgetConfig['appearance'] })}
          />
          {config.appearance === 'custom' && (
            <>
              <Swatches
                colors={BACKGROUND_SWATCHES}
                value={config.background_color}
                onChange={(background_color) => patch({ background_color })}
                palette={palette}
              />
              <Chips
                palette={palette}
                options={[1, 0.85, 0.7, 0.5].map((value) => ({
                  value: String(value),
                  label: `${Math.round(value * 100)}%`,
                }))}
                selected={[String(config.background_opacity)]}
                onToggle={(value) => patch({ background_opacity: Number(value) })}
              />
              <Swatches
                colors={ACCENT_SWATCHES}
                value={config.accent_color}
                onChange={(accent_color) => patch({ accent_color })}
                palette={palette}
              />
              <Chips
                palette={palette}
                options={[
                  { value: '400', label: 'Normal' },
                  { value: '500', label: 'Médio' },
                  { value: '700', label: 'Negrito' },
                  { value: '800', label: 'Extra' },
                ]}
                selected={[String(config.day_number_weight)]}
                onToggle={(value) =>
                  patch({ day_number_weight: Number(value) as WidgetConfig['day_number_weight'] })
                }
              />
            </>
          )}
        </Section>
        <Row label="Cabeçalho com o mês e o botão +" palette={palette}>
          <Switch
            {...switchColors(palette)}
            value={config.show_header}
            onValueChange={(show_header) => patch({ show_header })}
          />
        </Row>
        <Row label="Feriados como no app" palette={palette}>
          <Switch
            {...switchColors(palette)}
            value={config.holidays === 'app'}
            onValueChange={(on) => patch({ holidays: on ? 'app' : 'hide' })}
          />
        </Row>
      </ScrollView>
      <View style={[styles.footer, { borderColor: palette.border }]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setResult('cancel')}
          style={[styles.button, { backgroundColor: palette.surface }]}
        >
          <Text style={[styles.buttonText, { color: palette.text }]}>Cancelar</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={save}
          style={[styles.button, { backgroundColor: palette.primary }]}
        >
          <Text style={[styles.buttonText, { color: readableOn(palette.primary) }]}>Salvar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function switchColors(palette: Palette) {
  return {
    trackColor: { false: palette.border, true: palette.primary },
    thumbColor: palette.text,
  };
}

function Section({
  title,
  palette,
  children,
}: {
  title: string;
  palette: Palette;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={[styles.label, { color: palette.muted }]}>{title.toUpperCase()}</Text>
      {children}
    </View>
  );
}

function Row({
  label,
  palette,
  children,
}: {
  label: string;
  palette: Palette;
  children: ReactNode;
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: palette.text }]}>{label}</Text>
      {children}
    </View>
  );
}

function Chips({
  options,
  selected,
  onToggle,
  palette,
}: {
  options: { value: string; label: string; color?: string }[];
  selected: string[];
  onToggle: (value: string) => void;
  palette: Palette;
}) {
  return (
    <View style={styles.chips}>
      {options.map((option) => {
        const active = selected.includes(option.value);
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            aria-selected={active}
            onPress={() => onToggle(option.value)}
            style={[
              styles.chip,
              {
                borderColor: active ? palette.primary : palette.border,
                backgroundColor: palette.surface,
              },
            ]}
          >
            {!!option.color && <View style={[styles.dot, { backgroundColor: option.color }]} />}
            <Text style={{ color: palette.text, fontWeight: active ? '700' : '400' }}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Swatches({
  colors,
  value,
  onChange,
  palette,
}: {
  colors: string[];
  value: string;
  onChange: (color: string) => void;
  palette: Palette;
}) {
  return (
    <View style={styles.chips}>
      {colors.map((color) => (
        <Pressable
          key={color}
          accessibilityRole="button"
          accessibilityLabel={`Cor ${color}`}
          aria-selected={color === value}
          onPress={() => onChange(color)}
          style={[
            styles.swatch,
            {
              backgroundColor: color,
              borderColor: color === value ? palette.text : palette.border,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 18,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  preview: {
    alignItems: 'center',
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 12,
    letterSpacing: 0.6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: {
    fontSize: 15,
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 999,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
