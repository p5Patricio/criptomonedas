export interface Person { name: string; piece: string; text: string }

export const PEOPLE: Person[] = [
  { name: 'David Chaum', piece: 'La privacidad', text: 'Demostró en 1983 que el dinero digital podía ser tan discreto como un billete.' },
  { name: 'Haber y Stornetta', piece: 'La cadena', text: 'Tres de las ocho referencias del documento de Bitcoin son trabajos suyos.' },
  { name: 'Adam Back', piece: 'El trabajo', text: 'Su Hashcash es la base de la minería. El documento de Bitcoin lo cita por nombre.' },
  { name: 'Wei Dai', piece: 'La cuenta compartida', text: 'En b-money, cada participante lleva su propia copia de quién tiene cuánto.' },
  { name: 'Nick Szabo', piece: 'La escasez', text: 'Imaginó bit gold, un bien digital difícil de producir. También acuñó el término contrato inteligente.' },
  { name: 'Hal Finney', piece: 'El primer pago', text: 'Descargó Bitcoin al salir, recibió la primera transferencia y ayudó a corregir errores.' },
  { name: 'Gavin Andresen', piece: 'El relevo', text: 'Tomó la coordinación del código cuando Satoshi se fue.' },
  { name: 'Vitalik Buterin', piece: 'Los programas', text: 'Propuso Ethereum en 2013, con 19 años, para guardar en la cadena algo más que pagos.' },
];
