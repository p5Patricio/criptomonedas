import type { Lang } from './lang';

export interface Source {
  /** Stable key that the copy uses to cite it. */
  id: string;
  title: string;
  href: string;
  /** What this source backs on the page. */
  backs: Record<Lang, string>;
}

/** Order gives each source its number. Every one was opened or found in a search on 2026-12-27 or earlier that month. */
export const SOURCES: Source[] = [
  { id: 'whitepaper', title: 'Satoshi Nakamoto, Bitcoin: A Peer-to-Peer Electronic Cash System, 2008', href: 'https://bitcoin.org/bitcoin.pdf', backs: { es: 'Cómo funciona la cadena y qué trabajos anteriores cita.', en: 'How the chain works, and which earlier work it cites.' } },
  { id: 'announcement', title: 'Satoshi Nakamoto, Bitcoin P2P e-cash paper, Cryptography Mailing List, 2008', href: 'https://satoshi.nakamotoinstitute.org/emails/cryptography/1/', backs: { es: 'El anuncio del 31 de octubre de 2008.', en: 'The announcement of October 31, 2008.' } },
  { id: 'genesis', title: 'Genesis block, Bitcoin Wiki', href: 'https://en.bitcoin.it/wiki/Genesis_block', backs: { es: 'Los valores del primer bloque y el titular de The Times.', en: 'The values in the first block and the headline from The Times.' } },
  { id: 'chaum', title: 'David Chaum, Blind Signatures for Untraceable Payments, 1983', href: 'https://doi.org/10.1007/978-1-4757-0602-4_18', backs: { es: 'Las firmas ciegas.', en: 'Blind signatures.' } },
  { id: 'digicash', title: 'DigiCash, Wikipedia', href: 'https://en.wikipedia.org/wiki/DigiCash', backs: { es: 'La empresa de Chaum y su quiebra en 1998.', en: 'Chaum’s company and its bankruptcy in 1998.' } },
  { id: 'haber', title: 'Stuart Haber and W. Scott Stornetta, How to Time-Stamp a Digital Document, 1991', href: 'https://doi.org/10.1007/BF00196791', backs: { es: 'Los sellos de tiempo encadenados.', en: 'Linked time stamps.' } },
  { id: 'hashcash', title: 'Hashcash, Wikipedia', href: 'https://en.wikipedia.org/wiki/Hashcash', backs: { es: 'La propuesta de Adam Back en 1997 contra el correo basura.', en: 'Adam Back’s 1997 proposal against spam.' } },
  { id: 'bmoney', title: 'Wei Dai, b-money', href: 'http://www.weidai.com/bmoney.txt', backs: { es: 'La copia de cuentas que lleva cada participante.', en: 'The copy of the accounts that every participant keeps.' } },
  { id: 'bitgold', title: 'Aaron van Wirdum, Bit Gold: Szabo Was Inches Away From Inventing Bitcoin, Bitcoin Magazine', href: 'https://bitcoinmagazine.com/articles/genesis-files-bit-gold-szabo-was-inches-away-inventing-bitcoin/', backs: { es: 'La idea de 1998, que Szabo describió por completo en 2005.', en: 'The 1998 idea, which Szabo described in full in 2005.' } },
  { id: 'smartcontract', title: 'Smart contract, Wikipedia', href: 'https://en.wikipedia.org/wiki/Smart_contract', backs: { es: 'El uso del término por Nick Szabo en los años noventa.', en: 'Nick Szabo’s use of the term in the 1990s.' } },
  { id: 'rpow', title: 'Hal Finney, RPOW: Reusable Proofs of Work, 2004', href: 'https://nakamotoinstitute.org/library/rpow/', backs: { es: 'Las fichas de trabajo reutilizable y su servidor.', en: 'Reusable work tokens and their server.' } },
  { id: 'finney', title: 'Hal Finney, Bitcoin and me, Bitcointalk, 2013', href: 'https://bitcointalk.org/index.php?topic=155054.0', backs: { es: 'El primer pago y su trabajo con Satoshi, contados por él.', en: 'The first payment and his work with Satoshi, in his own words.' } },
  { id: 'firstpayment', title: 'First Bitcoin transaction, Guinness World Records', href: 'https://guinnessworldrecords.com/world-records/696243-first-bitcoin-transaction', backs: { es: 'La fecha y el monto del primer pago.', en: 'The date and amount of the first payment.' } },
  { id: 'pizza', title: 'Laszlo Hanyecz, Pizza for bitcoins?, Bitcointalk, 2010', href: 'https://bitcointalk.org/index.php?topic=137.0', backs: { es: 'Las dos pizzas, en el hilo original.', en: 'The two pizzas, in the original thread.' } },
  { id: 'lastpost', title: 'Satoshi Nakamoto, Added some DoS limits, removed safe mode, Bitcointalk, 2010', href: 'https://bitcointalk.org/index.php?topic=2228.0', backs: { es: 'El mensaje del 12 de diciembre de 2010.', en: 'The post of December 12, 2010.' } },
  { id: 'mtgox', title: 'Mt. Gox Files For Bankruptcy Protection, TechCrunch, 2014', href: 'https://techcrunch.com/2014/02/28/mt-gox-files-for-bankruptcy/', backs: { es: 'La quiebra y los bitcoins perdidos.', en: 'The bankruptcy and the missing bitcoins.' } },
  { id: 'ethereum', title: 'History of Ethereum: founder, launch and ownership, ethereum.org', href: 'https://ethereum.org/ethereum-history-founder-and-ownership/', backs: { es: 'La propuesta de 2013 y el lanzamiento de 2015.', en: 'The 2013 proposal and the 2015 launch.' } },
  { id: 'buterin', title: 'Vitalik Buterin, Wikipedia', href: 'https://en.wikipedia.org/wiki/Vitalik_Buterin', backs: { es: 'Su edad cuando propuso Ethereum.', en: 'His age when he proposed Ethereum.' } },
  { id: 'elsalvador', title: 'Bitcoin in El Salvador, Wikipedia', href: 'https://en.wikipedia.org/wiki/Bitcoin_in_El_Salvador', backs: { es: 'La ley de 2021.', en: 'The 2021 law.' } },
  { id: 'elsalvador2025', title: 'El Salvador Rushes to Approve Bitcoin Law Amendment, Decrypt, 2025', href: 'https://decrypt.co/303626/el-salvador-bitcoin-law-amendment-imf-loan', backs: { es: 'La reforma de enero de 2025.', en: 'The January 2025 reform.' } },
  { id: 'merge', title: 'The Merge, ethereum.org', href: 'https://ethereum.org/roadmap/merge/', backs: { es: 'El fin de la minería en Ethereum y su ahorro de energía.', en: 'The end of mining on Ethereum and the energy it saved.' } },
  { id: 'ftx', title: 'Samuel Bankman-Fried Sentenced To 25 Years In Prison, U.S. Department of Justice, 2024', href: 'https://www.justice.gov/usao-sdny/pr/samuel-bankman-fried-sentenced-25-years-prison', backs: { es: 'La condena del fundador de FTX.', en: 'The sentence given to the founder of FTX.' } },
  { id: 'etf', title: 'Gary Gensler, Statement on the Approval of Spot Bitcoin Exchange-Traded Products, SEC, 2024', href: 'https://www.sec.gov/news/statement/gensler-statement-spot-bitcoin-011023', backs: { es: 'La aprobación del 10 de enero de 2024.', en: 'The approval of January 10, 2024.' } },
  { id: 'halving', title: 'Bitcoin network completes fourth-ever “halving”, CNBC, 2024', href: 'https://www.cnbc.com/2024/04/19/bitcoin-network-completes-fourth-ever-halving-of-rewards-to-miners.html', backs: { es: 'El premio actual por bloque.', en: 'The current block reward.' } },
  { id: 'supply', title: 'Controlled supply, Bitcoin Wiki', href: 'https://en.bitcoin.it/wiki/Controlled_supply', backs: { es: 'El premio inicial y el límite de 21 millones.', en: 'The initial reward and the 21 million limit.' } },
  { id: 'energy', title: 'Cambridge Digital Mining Industry Report, University of Cambridge, 2025', href: 'https://www.jbs.cam.ac.uk/faculty-research/centres/alternative-finance/publications/cambridge-digital-mining-industry-report/', backs: { es: 'El consumo eléctrico de la minería.', en: 'The electricity that mining uses.' } },
  { id: 'confirmations', title: 'Confirmation, Bitcoin Wiki', href: 'https://en.bitcoin.it/wiki/Confirmation', backs: { es: 'La costumbre de esperar seis bloques.', en: 'The custom of waiting for six blocks.' } },
  { id: 'taproot', title: 'Taproot, Bitcoin Wiki', href: 'https://en.bitcoin.it/wiki/Taproot', backs: { es: 'El cambio de reglas de 2021.', en: 'The 2021 rule change.' } },
  { id: 'bitcoincash', title: 'Bitcoin Cash, Wikipedia', href: 'https://en.wikipedia.org/wiki/Bitcoin_Cash', backs: { es: 'La división del 1 de agosto de 2017.', en: 'The split of August 1, 2017.' } },
  { id: 'segwit2x', title: 'SegWit2x, Bitcoin Wiki', href: 'https://en.bitcoin.it/wiki/SegWit2x', backs: { es: 'La propuesta cancelada en 2017.', en: 'The proposal cancelled in 2017.' } },
  { id: 'core', title: 'About, Bitcoin Core', href: 'https://bitcoincore.org/en/about/', backs: { es: 'Quién colabora y quién publica los cambios.', en: 'Who contributes and who merges changes.' } },
  { id: 'contributors', title: 'bitcoin/bitcoin, GitHub', href: 'https://github.com/bitcoin/bitcoin/graphs/contributors', backs: { es: 'El número de colaboradores.', en: 'The number of contributors.' } },
  { id: 'bips', title: 'Bitcoin Improvement Proposals, GitHub', href: 'https://github.com/bitcoin/bips', backs: { es: 'Las propuestas de cambio en Bitcoin.', en: 'Proposed changes to Bitcoin.' } },
  { id: 'eips', title: 'Ethereum Improvement Proposals', href: 'https://eips.ethereum.org/', backs: { es: 'Las propuestas de cambio en Ethereum.', en: 'Proposed changes to Ethereum.' } },
  { id: 'lightning', title: 'Lightning Network', href: 'https://lightning.network/', backs: { es: 'Los pagos fuera de la cadena.', en: 'Payments outside the chain.' } },
  { id: 'fabric', title: 'What is Hyperledger Fabric?', href: 'https://hyperledger-fabric.readthedocs.io/en/latest/whatis.html', backs: { es: 'Una blockchain que no necesita moneda.', en: 'A blockchain that needs no coin.' } },
  { id: 'walmart', title: 'Walmart case study, LF Decentralized Trust', href: 'https://lfdecentralizedtrust.org/case-studies/walmart-case-study', backs: { es: 'El rastreo de alimentos.', en: 'Food tracing.' } },
  { id: 'andresen', title: 'The Man Who Really Built Bitcoin, MIT Technology Review, 2014', href: 'https://www.technologyreview.com/2014/08/15/12784/the-man-who-really-built-bitcoin/', backs: { es: 'El relevo de Satoshi a Gavin Andresen.', en: 'The handover from Satoshi to Gavin Andresen.' } },
  { id: 'satoshi', title: 'Satoshi Nakamoto, Wikipedia', href: 'https://en.wikipedia.org/wiki/Satoshi_Nakamoto', backs: { es: 'La edad que decía tener, sus horarios, su ortografía y los candidatos.', en: 'The age he claimed, his hours, his spelling and the candidates.' } },
  { id: 'patoshi', title: 'Satoshi Nakamoto net worth, Bitquery, 2026', href: 'https://bitquery.io/investigations/satoshi-nakamoto-net-worth', backs: { es: 'El patrón de minado de los primeros bloques.', en: 'The mining pattern in the first blocks.' } },
  { id: 'halfinney', title: 'Hal Finney, Wikipedia', href: 'https://en.wikipedia.org/wiki/Hal_Finney_(computer_scientist)', backs: { es: 'Su vecindad con Dorian Nakamoto, su negativa y su muerte.', en: 'Living near Dorian Nakamoto, his denial and his death.' } },
  { id: 'dorian', title: '“Real” Satoshi Claims He Is Not Dorian Nakamoto, TechCrunch, 2014', href: 'https://techcrunch.com/2014/03/06/satoshi-dorian/', backs: { es: 'El mensaje desde la cuenta de Satoshi.', en: 'The message from Satoshi’s account.' } },
  { id: 'wright', title: 'COPA v Wright, High Court of England and Wales, 2024', href: 'https://www.judiciary.uk/wp-content/uploads/2024/05/COPA-v-Wright-Judgment.pdf', backs: { es: 'La sentencia contra Craig Wright.', en: 'The judgment against Craig Wright.' } },
  { id: 'todd', title: 'HBO documentary suggests Peter Todd is Satoshi, who denies it, The Block, 2024', href: 'https://www.theblock.co/post/320144/hbo-documentary-suggests-peter-todd-is-bitcoin-creator-satoshi-nakamoto-who-denies-it-online', backs: { es: 'El documental y la respuesta de Todd.', en: 'The documentary and Todd’s answer.' } },
  { id: 'back', title: 'Adam Back denies he’s Satoshi Nakamoto, CoinDesk, 2026', href: 'https://www.coindesk.com/markets/2026/04/08/adam-back-denies-he-s-satoshi-nakamoto-after-nyt-report-claims-he-s-bitcoin-s-creator', backs: { es: 'El artículo de The New York Times y su negativa.', en: 'The New York Times article and his denial.' } },
  { id: 'schwartz', title: 'David Schwartz again denies being Satoshi Nakamoto, Digital Today, 2026', href: 'https://www.digitaltoday.co.kr/en/view/138402/ripple-ex-cto-david-schwartz-again-denies-being-satoshi-nakamoto', backs: { es: 'El rumor de diciembre de 2026.', en: 'The rumor of December 2026.' } },
  { id: 'price', title: 'History of bitcoin, Wikipedia', href: 'https://en.wikipedia.org/wiki/History_of_bitcoin', backs: { es: 'Las caídas del precio.', en: 'The price falls.' } },
  { id: 'unbounded', title: 'Unbounded, Google Fonts', href: 'https://fonts.google.com/specimen/Unbounded/about', backs: { es: 'La letra de los títulos, pagada desde una blockchain.', en: 'The headline typeface, paid for from a blockchain.' } },
];

/** Position in the list at the end of the page, starting at 1. Throws on a key that does not exist. */
export function sourceNumber(id: string): number {
  const at = SOURCES.findIndex((s) => s.id === id);
  if (at < 0) throw new Error(`Unknown source: ${id}`);
  return at + 1;
}
