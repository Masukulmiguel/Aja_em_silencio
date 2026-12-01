import { useAppEstado } from './AppEstado';
import { temaClaro, temaEscuro, type Tema } from '../theme/paleta';

export function useTema(): Tema {
  const { tema } = useAppEstado();
  return tema === 'claro' ? temaClaro : temaEscuro;
}
