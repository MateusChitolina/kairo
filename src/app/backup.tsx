import { useState } from 'react';
import { Alert } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Choice, ChoiceSheet } from '@/components/choice-sheet';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { repositories } from '@/data';
import { BackupData } from '@/data/types';
import { mergeBackups, parseBackup, serializeBackup } from '@/features/backup/backup';
import { todayKey } from '@/utils/date';
import { pickTextFile, saveTextFile } from '@/utils/files';

type Mode = 'merge' | 'replace';

const CHOICES: Choice<Mode>[] = [
  { value: 'merge', label: 'Juntar com o que já está aqui' },
  { value: 'replace', label: 'Substituir tudo', destructive: true },
];

export default function BackupScreen() {
  const [busy, setBusy] = useState<'export' | 'import' | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState<BackupData | null>(null);

  async function handleExport() {
    setError('');
    setMessage('');
    setBusy('export');
    try {
      const data = await repositories.backup.exportAll();
      const status = await saveTextFile(
        serializeBackup(data),
        `kairo-backup-${todayKey()}.json`,
        'application/json',
      );
      if (status === 'unavailable') setError('Este aparelho não permite compartilhar arquivos.');
      else setMessage(`Backup gerado com ${data.events.length} compromissos.`);
    } catch {
      setError('Não foi possível gerar o backup.');
    } finally {
      setBusy(null);
    }
  }

  async function handlePick() {
    setError('');
    setMessage('');
    try {
      const file = await pickTextFile(['application/json', '*/*']);
      if (!file) return;
      setPending(parseBackup(file.text));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível ler o arquivo.');
    }
  }

  async function restore(mode: Mode) {
    const incoming = pending;
    setPending(null);
    if (!incoming) return;
    setBusy('import');
    try {
      const data =
        mode === 'replace'
          ? incoming
          : mergeBackups(await repositories.backup.exportAll(), incoming);
      await repositories.backup.replaceAll(data);
      setMessage(`Backup restaurado: ${incoming.events.length} compromissos no arquivo.`);
    } catch {
      Alert.alert('Não foi possível restaurar', 'Seus dados não foram alterados.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <Screen>
      <Card>
        <ThemedText type="bold">Exportar</ThemedText>
        <ThemedText themeColor="textSecondary">
          Gera um arquivo .json com agendas, compromissos, lembretes e aparência. Guarde-o ou abra-o
          em outro aparelho para levar seus dados.
        </ThemedText>
        <Button title="Exportar backup" onPress={handleExport} loading={busy === 'export'} />
      </Card>
      <Card>
        <ThemedText type="bold">Restaurar</ThemedText>
        <ThemedText themeColor="textSecondary">
          Abra um backup do Kairo. Você escolhe se junta com o que já está aqui ou substitui tudo.
        </ThemedText>
        <Button
          title="Abrir backup"
          variant="secondary"
          onPress={handlePick}
          loading={busy === 'import'}
        />
      </Card>
      {!!message && <ThemedText themeColor="primary">{message}</ThemedText>}
      {!!error && <ThemedText themeColor="negative">{error}</ThemedText>}
      <ChoiceSheet
        visible={pending !== null}
        title="Restaurar backup"
        message={
          pending
            ? `${pending.calendars.length} agendas e ${pending.events.length} compromissos no arquivo.`
            : undefined
        }
        choices={CHOICES}
        onChoose={restore}
        onCancel={() => setPending(null)}
      />
    </Screen>
  );
}
