export interface HistoryEvent { year: string; title: string; text: string }

/** Order matters: every entry is sealed on top of the one before it. */
export const HISTORY: HistoryEvent[] = [
  { year: '1983', title: 'Efectivo digital', text: 'David Chaum publica las firmas ciegas: un banco puede validar una moneda digital sin saber quién la gasta. Años después funda DigiCash para venderla.' },
  { year: '1991', title: 'Sellos encadenados', text: 'Stuart Haber y Scott Stornetta quieren probar la fecha de un documento. Su solución es que cada sello incluya el anterior. Es la cadena, 17 años antes de Bitcoin.' },
  { year: '1997', title: 'Trabajo como peaje', text: 'Adam Back propone Hashcash contra el correo basura: antes de enviar un mensaje, tu computadora debe resolver un cálculo pequeño. Uno no cuesta nada; un millón, sí.' },
  { year: '1998', title: 'Dos planos sin construir', text: 'Wei Dai describe b-money y Nick Szabo idea bit gold. Las dos propuestas imaginan dinero digital sin banco. Ninguna llega a funcionar.' },
  { year: '2004', title: 'Trabajo que se reutiliza', text: 'Hal Finney presenta RPOW, un sistema que convierte ese cálculo en fichas que pasan de mano en mano. Todavía necesita un servidor central.' },
  { year: '2008', title: 'Nueve páginas', text: 'El 31 de octubre, en plena crisis financiera, alguien que firma como Satoshi Nakamoto envía a una lista de correo el documento de Bitcoin. Une todas las piezas anteriores y quita el servidor.' },
  { year: '2009', title: 'El primer bloque', text: 'El 3 de enero nace la red. El 12, Satoshi envía 10 bitcoins a Hal Finney: el primer pago entre dos personas.' },
  { year: '2010', title: 'Dos pizzas', text: 'El 22 de mayo, Laszlo Hanyecz consigue dos pizzas a cambio de 10 000 bitcoins. Es la primera compra conocida de algo físico. En diciembre, Satoshi publica su último mensaje en el foro.' },
  { year: '2014', title: 'Cae Mt. Gox', text: 'La casa de cambio más grande del momento quiebra tras perder cientos de miles de bitcoins. La cadena siguió funcionando. Lo que falló fue la empresa que guardaba las llaves de sus clientes.' },
  { year: '2015', title: 'Programas en la cadena', text: 'Arranca Ethereum, ideada por Vitalik Buterin. Sus bloques guardan pagos y también programas que se ejecutan cuando se cumplen sus condiciones: los contratos inteligentes. De ahí salen miles de tokens.' },
  { year: '2021', title: 'Moneda de un país', text: 'El Salvador adopta bitcoin como moneda de curso legal. En enero de 2025, por un acuerdo con el FMI, reforma la ley y aceptarlo pasa a ser voluntario.' },
  { year: '2022', title: 'Menos energía, menos confianza', text: 'En septiembre, Ethereum deja la minería y reduce cerca de 99.95 % su consumo eléctrico, según su fundación. En noviembre quiebra FTX y su fundador termina en prisión por fraude.' },
  { year: '2024', title: 'Entra Wall Street', text: 'En enero, Estados Unidos aprueba fondos de bitcoin que cotizan en bolsa. En abril, el premio por bloque baja a la mitad por cuarta vez: 3.125 bitcoins.' },
];
