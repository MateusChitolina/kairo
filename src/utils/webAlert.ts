import { Alert, AlertButton, Platform } from 'react-native';

// No react-native-web o Alert.alert não faz nada, então confirmações nunca chegariam
// ao usuário. Os usos do app com Alert são informativos ou "Cancelar + uma ação", que
// cabem em window.alert/confirm; escolhas com mais opções usam o ChoiceSheet.
export function installWebAlert() {
  if (Platform.OS !== 'web') return;

  Alert.alert = (title: string, message?: string, buttons?: AlertButton[]) => {
    const text = message ? `${title}\n\n${message}` : title;
    const actions = (buttons ?? []).filter((button) => button.style !== 'cancel');
    const cancel = (buttons ?? []).find((button) => button.style === 'cancel');

    if (actions.length === 0 || !cancel) {
      window.alert(text);
      actions[0]?.onPress?.();
      return;
    }
    if (window.confirm(text)) actions[0].onPress?.();
    else cancel.onPress?.();
  };
}
