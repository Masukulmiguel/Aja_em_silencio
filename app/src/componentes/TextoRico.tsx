import React, { useMemo } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

type Props = {
  texto: string;
  estilo?: StyleProp<TextStyle>;
  estiloFortes?: StyleProp<TextStyle>;
};

export function TextoRico({ texto, estilo, estiloFortes }: Props) {
  const partes = useMemo(
    () => texto.split(/(\*\*[^*]+\*\*)/g).filter((p) => p !== ''),
    [texto],
  );
  return (
    <Text style={estilo}>
      {partes.map((parte, i) =>
        parte.startsWith('**') && parte.endsWith('**') ? (
          <Text key={i} style={estiloFortes}>
            {parte.slice(2, -2)}
          </Text>
        ) : (
          <Text key={i}>{parte}</Text>
        ),
      )}
    </Text>
  );
}
