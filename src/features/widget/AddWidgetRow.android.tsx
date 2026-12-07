import { useState } from 'react';
import { Alert } from 'react-native';

import { Choice, ChoiceSheet } from '@/components/choice-sheet';
import { IconBadge } from '@/components/icon-badge';
import { ListRow } from '@/components/list-row';
import { WidgetPeriod } from '@/data/device';
import { PERIOD_LABELS } from '@/features/widget/config';
import { widgetApi } from '@/features/widget/widgetApi';

const MANUAL =
  'Toque e segure num espaço vazio da tela inicial, escolha Widgets e procure por Kairo. Para mudar um widget depois, toque e segure nele.';

const CHOICES: Choice<WidgetPeriod>[] = (Object.keys(PERIOD_LABELS) as WidgetPeriod[]).map(
  (value) => ({ value, label: PERIOD_LABELS[value] }),
);

export function AddWidgetRow() {
  const [choosing, setChoosing] = useState(false);

  async function add(period: WidgetPeriod) {
    setChoosing(false);
    const accepted =
      (await widgetApi()
        ?.pinWidget(period)
        .catch(() => false)) ?? false;
    if (!accepted) Alert.alert('Adicionar widget', MANUAL);
  }

  return (
    <>
      <ListRow
        left={<IconBadge icon="grid-outline" />}
        title="Widget na tela inicial"
        subtitle="1 a 3 semanas, mês ou 2 meses"
        chevron
        onPress={() => setChoosing(true)}
      />
      <ChoiceSheet
        visible={choosing}
        title="Período do widget"
        message="Cores e o resto se ajustam depois: toque e segure no widget."
        choices={CHOICES}
        onChoose={add}
        onCancel={() => setChoosing(false)}
      />
    </>
  );
}
