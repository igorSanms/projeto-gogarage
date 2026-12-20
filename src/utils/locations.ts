export interface StateMeta {
  name: string;
  region: 'Norte' | 'Nordeste' | 'Centro-Oeste' | 'Sudeste' | 'Sul';
}

export const BRAZILIAN_STATES: Record<string, StateMeta> = {
  AC: { name: 'Acre', region: 'Norte' },
  AL: { name: 'Alagoas', region: 'Nordeste' },
  AP: { name: 'Amapá', region: 'Norte' },
  AM: { name: 'Amazonas', region: 'Norte' },
  BA: { name: 'Bahia', region: 'Nordeste' },
  CE: { name: 'Ceará', region: 'Nordeste' },
  DF: { name: 'Distrito Federal', region: 'Centro-Oeste' },
  ES: { name: 'Espírito Santo', region: 'Sudeste' },
  GO: { name: 'Goiás', region: 'Centro-Oeste' },
  MA: { name: 'Maranhão', region: 'Nordeste' },
  MT: { name: 'Mato Grosso', region: 'Centro-Oeste' },
  MS: { name: 'Mato Grosso do Sul', region: 'Centro-Oeste' },
  MG: { name: 'Minas Gerais', region: 'Sudeste' },
  PA: { name: 'Pará', region: 'Norte' },
  PB: { name: 'Paraíba', region: 'Nordeste' },
  PR: { name: 'Paraná', region: 'Sul' },
  PE: { name: 'Pernambuco', region: 'Nordeste' },
  PI: { name: 'Piauí', region: 'Nordeste' },
  RJ: { name: 'Rio de Janeiro', region: 'Sudeste' },
  RN: { name: 'Rio Grande do Norte', region: 'Nordeste' },
  RS: { name: 'Rio Grande do Sul', region: 'Sul' },
  RO: { name: 'Rondônia', region: 'Norte' },
  RR: { name: 'Roraima', region: 'Norte' },
  SC: { name: 'Santa Catarina', region: 'Sul' },
  SP: { name: 'São Paulo', region: 'Sudeste' },
  SE: { name: 'Sergipe', region: 'Nordeste' },
  TO: { name: 'Tocantins', region: 'Norte' },
};

export function getRegionByUF(uf?: string): string {
  if (!uf) return 'Brasil';
  return BRAZILIAN_STATES[uf.toUpperCase()]?.region ?? 'Brasil';
}

export function getStateFullName(uf?: string): string {
  if (!uf) return 'Brasil';
  return BRAZILIAN_STATES[uf.toUpperCase()]?.name ?? 'Brasil';
}