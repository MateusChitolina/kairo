import { router } from 'expo-router';

// Abrir o formulário direto pelo link (web) deixa a pilha vazia.
export function closeForm() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
