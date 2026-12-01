import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { capitulos } from '../data/capitulos';
import type { TamanhoLetra } from '../theme/tipografia';
import { tamanhosLetra } from '../theme/tipografia';

const CHAVE = 'aja-em-silencio:estado:v1';
const DATA_LEITOR_PADRAO = '14/11/2026';
const LIMITE_CONCLUSAO = 90;

type EstadoGuardado = {
  tema: 'escuro' | 'claro';
  tamanhoLetra: TamanhoLetra;
  marcadores: string[];
  progresso: Record<string, number>;
  ultimoId: string;
  dataLeitor: string;
};

type AppEstado = {
  pronto: boolean;
  tema: 'escuro' | 'claro';
  alternarTema: () => void;
  tamanhoLetra: TamanhoLetra;
  tamanhoNumerico: number;
  definirTamanhoLetra: (t: TamanhoLetra) => void;
  marcarProximoTamanho: () => void;
  marcadores: string[];
  alternarMarcador: (id: string) => void;
  estaMarcado: (id: string) => boolean;
  progresso: Record<string, number>;
  definirProgresso: (id: string, percentagem: number) => void;
  ultimoId: string;
  definirUltimoId: (id: string) => void;
  percentagemGlobal: number;
  capitulosConcluidos: number;
  dataLeitor: string;
};

const padrao: EstadoGuardado = {
  tema: 'escuro',
  tamanhoLetra: 'medio',
  marcadores: [],
  progresso: {},
  ultimoId: 'cap01',
  dataLeitor: DATA_LEITOR_PADRAO,
};

const Contexto = createContext<AppEstado | null>(null);

export function AppEstadoProvider({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<EstadoGuardado>(padrao);
  const [pronto, setPronto] = useState(false);
  const primeiraCarga = useRef(true);

  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const bruto = await AsyncStorage.getItem(CHAVE);
        if (activo && bruto) {
          const guardado = JSON.parse(bruto) as Partial<EstadoGuardado>;
          setEstado({ ...padrao, ...guardado });
        }
      } catch {
        // estado corrupto: mantém o padrão
      } finally {
        if (activo) setPronto(true);
      }
    })();
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (primeiraCarga.current) {
      primeiraCarga.current = false;
      return;
    }
    AsyncStorage.setItem(CHAVE, JSON.stringify(estado)).catch(() => {});
  }, [estado]);

  const alternarTema = useCallback(() => {
    setEstado((e) => ({
      ...e,
      tema: e.tema === 'escuro' ? 'claro' : 'escuro',
    }));
  }, []);

  const definirTamanhoLetra = useCallback((t: TamanhoLetra) => {
    setEstado((e) => ({ ...e, tamanhoLetra: t }));
  }, []);

  const marcarProximoTamanho = useCallback(() => {
    setEstado((e) => {
      const ordem: TamanhoLetra[] = ['pequeno', 'medio', 'grande'];
      const i = ordem.indexOf(e.tamanhoLetra);
      return { ...e, tamanhoLetra: ordem[(i + 1) % ordem.length] };
    });
  }, []);

  const alternarMarcador = useCallback((id: string) => {
    setEstado((e) => ({
      ...e,
      marcadores: e.marcadores.includes(id)
        ? e.marcadores.filter((m) => m !== id)
        : [id, ...e.marcadores],
    }));
  }, []);

  const definirProgresso = useCallback((id: string, percentagem: number) => {
    setEstado((e) => {
      const anterior = e.progresso[id] ?? 0;
      const novo = Math.max(anterior, Math.min(100, Math.round(percentagem)));
      if (anterior === novo && e.ultimoId === id) return e;
      return { ...e, progresso: { ...e.progresso, [id]: novo }, ultimoId: id };
    });
  }, []);

  const definirUltimoId = useCallback((id: string) => {
    setEstado((e) => (e.ultimoId === id ? e : { ...e, ultimoId: id }));
  }, []);

  const valor = useMemo<AppEstado>(() => {
    const idsCapitulos = capitulos.map((c) => c.id);
    const soma = idsCapitulos.reduce(
      (total, id) => total + (estado.progresso[id] ?? 0),
      0,
    );
    const percentagemGlobal = Math.round(soma / idsCapitulos.length);
    const capitulosConcluidos = idsCapitulos.filter(
      (id) => (estado.progresso[id] ?? 0) >= LIMITE_CONCLUSAO,
    ).length;
    return {
      pronto,
      tema: estado.tema,
      alternarTema,
      tamanhoLetra: estado.tamanhoLetra,
      tamanhoNumerico: tamanhosLetra[estado.tamanhoLetra],
      definirTamanhoLetra,
      marcarProximoTamanho,
      marcadores: estado.marcadores,
      alternarMarcador,
      estaMarcado: (id: string) => estado.marcadores.includes(id),
      progresso: estado.progresso,
      definirProgresso,
      ultimoId: estado.ultimoId,
      definirUltimoId,
      percentagemGlobal,
      capitulosConcluidos,
      dataLeitor: estado.dataLeitor,
    };
  }, [
    estado,
    pronto,
    alternarTema,
    definirTamanhoLetra,
    marcarProximoTamanho,
    alternarMarcador,
    definirProgresso,
    definirUltimoId,
  ]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAppEstado(): AppEstado {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useAppEstado fora do AppEstadoProvider');
  return ctx;
}
