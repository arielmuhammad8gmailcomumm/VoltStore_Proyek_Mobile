import React from 'react';
import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { colors, fontWeights, typography } from '@/constants/theme';

export type TextVariant =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'title'
  | 'body'
  | 'bodySm'
  | 'label'
  | 'caption';

const variantStyles: Record<TextVariant, TextStyle> = {
  h1: { fontSize: typography['3xl'], fontWeight: fontWeights.bold, lineHeight: 36, color: colors.text },
  h2: { fontSize: typography['2xl'], fontWeight: fontWeights.bold, lineHeight: 30, color: colors.text },
  h3: { fontSize: typography.xl, fontWeight: fontWeights.semibold, lineHeight: 26, color: colors.text },
  title: { fontSize: typography.lg, fontWeight: fontWeights.semibold, lineHeight: 24, color: colors.text },
  body: { fontSize: typography.md, fontWeight: fontWeights.regular, lineHeight: 22, color: colors.text },
  bodySm: { fontSize: typography.sm, fontWeight: fontWeights.regular, lineHeight: 19, color: colors.textSecondary },
  label: { fontSize: typography.sm, fontWeight: fontWeights.medium, lineHeight: 18, color: colors.textSecondary },
  caption: { fontSize: typography.xs, fontWeight: fontWeights.regular, lineHeight: 16, color: colors.textMuted },
};

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: string;
  weight?: TextStyle['fontWeight'];
  align?: TextStyle['textAlign'];
}

export function Text({ variant = 'body', color, weight, align, style, ...rest }: TextProps) {
  return (
    <RNText
      style={[variantStyles[variant], color ? { color } : null, weight ? { fontWeight: weight } : null, align ? { textAlign: align } : null, style]}
      {...rest}
    />
  );
}
