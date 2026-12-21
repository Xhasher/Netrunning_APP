// Collezione: oggetti di Night City che si guadagnano finendo capitoli e giochi.
// Non si comprano. Ognuno ha una piccola storia che lega il mondo del gioco a un'idea vera del mestiere.

import { CHAPTERS } from '../content';
import type { SaveData } from './state';

export interface Collectible {
  id: string;
  icon: string;
  name: string;
  story: string;
  /** come si ottiene (mostrato quando è ancora chiuso) */
  how: string;
  got: (s: SaveData) => boolean;
}

const chapterDone = (id: string) => (s: SaveData) => {
  const ch = CHAPTERS.find((c) => c.id === id);
  return !!ch && ch.missions.every((m) => s.completed.includes(m.id));
};
const chapterName = (id: string) => {
  const ch = CHAPTERS.find((c) => c.id === id);
  return ch ? `${ch.code} · ${ch.title}` : id;
};
const byChapter = (id: string, icon: string, name: string, story: string): Collectible => ({
  id: `c-${id}`,
  icon,
  name,
  story,
  how: `Completa il capitolo ${chapterName(id)}.`,
  got: chapterDone(id),
});

export const COLLECTION: Collectible[] = [
  byChapter('ch01', '☕', 'La tazza di synth-caffè di Nyx', 'Sbeccata da un lato, sempre mezza piena. Nyx dice che il primo comando si scrive con le mani fredde: per questo tiene il caffè vicino al deck. La prima notte non si dimentica.'),
  byChapter('chF', '📜', 'Il contratto firmato', 'Un foglio con tre firme e una frase sottolineata due volte: "solo i sistemi elencati". La differenza tra un netrunner e un criminale, a volte, è tutta in quel foglio.'),
  byChapter('ch02', '📡', 'Il ripetitore del quartiere', 'Un\'antenna arrugginita sul tetto dello Scantinato. Ha visto passare più pacchetti di quanti clienti abbia visto il bar. Ping, DNS, porte: tutto passa di lì.'),
  byChapter('ch03', '🗝', 'Il mazzo di chiavi di root', 'Un portachiavi con una sola chiave e un\'etichetta: "usare con sudo". Chi ha tutti i poteri deve usarli il meno possibile.'),
  byChapter('ch04', '🎧', 'Le cuffie del primo turno', 'Imbottitura consumata, un adesivo "NON È UN FALSO POSITIVO (forse)". Al SOC si impara presto che quasi tutti gli allarmi sono rumore, e che quello vero non avvisa prima.'),
  byChapter('chAM', '🧰', 'La cassetta degli attrezzi del sistemista', 'Dentro: un cacciavite, un cavo seriale, un foglio con "systemctl status" scritto a penna. I server non si rompono di giorno.'),
  byChapter('ch05', '🔁', 'Il nastro del ciclo infinito', 'Un vecchio nastro magnetico su cui qualcuno ha scritto "while true". Uno script fa in un secondo quello che a mano richiede una notte. Anche gli errori.'),
  byChapter('ch06', '🔐', 'Il lucchetto senza chiave', 'Un lucchetto chiuso, senza buco della serratura. Un hash funziona così: si verifica, non si apre. Chi ti dice di "decifrare un hash" non ha capito il lucchetto.'),
  byChapter('chPY', '🐍', 'Lo script di Luca', 'Quaranta righe di Python stampate su carta termica, piene di commenti a margine. Il primo strumento fatto in casa: brutto, lento, e tuo.'),
  byChapter('ch07', '🍪', 'Il biscotto avvelenato', 'Un cookie di sessione incorniciato come un trofeo, con la scritta "HttpOnly mancante". Un solo attributo dimenticato e il login di qualcun altro diventa il tuo.'),
  byChapter('ch08', '🛡', 'Lo scudo ammaccato del Blue Team', 'Ogni ammaccatura è un attacco fermato. Nessuno ne parla al telegiornale: la difesa che funziona non fa notizia.'),
  byChapter('chSOC', '📋', 'Il registro delle consegne', 'Un quaderno con le consegne di fine turno, firmate. "Allarme 4471: in corso, vedi ticket." Chi arriva dopo deve poter ripartire da dove hai lasciato.'),
  byChapter('ch09', '🔌', 'Il cavo incrociato', 'Un cavo di rete con i fili rosso e verde scambiati. Gli strati del modello sono sette, ma quasi tutti i guasti stanno nel primo: il cavo.'),
  byChapter('ch10', '🔎', 'La lente dell\'OSINT', 'Una lente d\'ingrandimento con il manico avvolto nel nastro. Le informazioni pubbliche dicono più di quanto chi le ha pubblicate immagini.'),
  byChapter('ch11', '🧱', 'Il mattone della configurazione', 'Un mattone con incise tre parole: "chiudi, aggiorna, registra". Rinforzare un sistema è noioso come costruire un muro, e serve allo stesso modo.'),
  byChapter('chEH', '🎭', 'La maschera con il cartellino', 'Una maschera da hacker con appeso un cartellino da visitatore autorizzato. Attaccare per proteggere, ma con il permesso scritto.'),
  byChapter('chPT', '🗺', 'La mappa del pentest', 'Una piantina della rete piena di frecce e punti di domanda. Il rapporto finale conta più dell\'accesso: un buco non spiegato non viene chiuso.'),
  byChapter('ch12', '🪟', 'La finestra blindata', 'Un vetro con le iniziali di un dominio Active Directory incise in un angolo. Chi controlla il dominio controlla tutte le finestre dell\'azienda.'),
  byChapter('chDF', '🧪', 'La busta delle prove sigillata', 'Una busta di plastica con un sigillo numerato e una catena di firme sul retro. Se manca un anello, la prova non vale.'),
  byChapter('chIA', '🤖', 'Il chip dell\'agente spento', 'Un chip con la serigrafia grattata, recuperato da un server della clinica. Gli agenti automatici attaccano veloci, ma lasciano un ritmo nei log che nessun umano ha.'),
  byChapter('chWL', '📡', 'L\'antenna del gemello', 'Una piccola antenna con un adesivo "Kessler-Ospiti", trovata dietro una pianta della hall. Il nome di una rete lo può copiare chiunque: l\'elenco degli access point autorizzati no.'),
  byChapter('chDS', '🧾', 'La distinta dei componenti', 'Un foglio lungo come un braccio, con dodici righe e una cerchiata in rosso. Il codice che non hai scelto gira lo stesso, con tutti i tuoi permessi.'),
  byChapter('chGV', '⚖', 'Il timbro del consiglio', 'Un timbro d\'ottone con scritto "APPROVATO". Senza un nome accanto, un rischio non è di nessuno; con un nome, qualcuno deve rispondere.'),
  byChapter('chSJ', '📅', 'Il badge della prima settimana', 'Un badge plastificato con la foto venuta male. Lunedì le procedure, venerdì il primo ticket chiuso da solo.'),
  byChapter('ch13', '☁', 'La nuvola in bottiglia', 'Una piccola nuvola chiusa in un barattolo. Il cloud è il computer di qualcun altro: la sicurezza resta in parte tua, e il contratto dice quale parte.'),
  byChapter('chH0', '👻', 'Il gettone della Ghostline', 'Un gettone telefonico con un fantasma inciso. Apre la linea di chi attacca per mestiere, con regole più severe di chi attacca per soldi.'),
  byChapter('chH1', '🕯', 'La lanterna di chi indaga', 'Una lanterna a led che fa luce solo verso il basso. Prima di bussare a una porta, si guarda bene dove si mettono i piedi.'),
  byChapter('chH2', '🚪', 'Il batacchio delle porte', 'Un batacchio d\'ottone smontato da una porta della zona industriale. Ogni porta aperta su un server racconta un servizio, una versione, un errore possibile.'),
  byChapter('chH3', '🕸', 'La ragnatela rovesciata', 'Una ragnatela vista dal lato del ragno. Il web dall\'altra parte: ogni campo di un modulo è un posto dove provare a entrare.'),
  byChapter('chH4', '🔧', 'La chiave inglese su misura', 'Una chiave forgiata per un solo bullone. Gli strumenti fatti da sé servono quando quelli famosi non bastano, e si usano solo dove hai il permesso.'),
  byChapter('chH5', '🧠', 'Il secondo cervello con la spina', 'Un cervello di plastica collegato a una spina staccata. L\'IA aiuta, ma la firma sul rapporto è la tua: quello che non hai verificato non lo sai.'),
  byChapter('chW1', '🪛', 'Il cacciavite di Teo', 'Manico consumato, punta magnetica, un\'etichetta scritta a mano: "prima winver". Teo dice che metà dei guasti si aggiusta con le domande giuste, e l\'altra metà con questo. Il primo attrezzo del banco.'),
  byChapter('chW2', '📓', 'Il quaderno di Ilse', 'Una pagina sola scritta, in stampatello: "Non sai il comando? Indovina il verbo, indovina il nome, chiedi a Get-Command." Sotto, più piccolo: "E prima di ogni asterisco, -WhatIf."'),
  byChapter('chW3', '🗝', 'Il mazzo di chiavi etichettate', 'Un mazzo di chiavi vecchie, ognuna con un cartellino: "segreteria", "pazienti", "ospite (NON DARE)". Teo lo tiene in officina per spiegare i permessi ai clienti: una chiave per porta, e si sa sempre chi ce l\'ha.'),
  byChapter('chW5', '💿', 'La chiavetta di ripristino', 'Una chiavetta USB gialla con un\'etichetta scritta a pennarello: "WIN11 · NON CANCELLARE". Teo la porta in tasca da anni. "Il giorno che Windows non parte, sei contento di averla".'),
  byChapter('chW6', '🧯', 'Il disco nella cassaforte', 'Un disco esterno nero con un adesivo: "BACKUP · LUNEDÌ". Ce ne sono tre uguali, a rotazione: uno attaccato, uno in cassaforte, uno a casa di Ilse. "Il backup che non hai mai provato a ripristinare è solo una speranza".'),
  byChapter('chW7', '🪪', 'Il badge di Orsa', 'Un badge aziendale scaduto, con una foto sbiadita e il logo dell\'orso. Ilse lo tiene in tasca e lo tira fuori a ogni corso: "Un badge apre quaranta porte. Per questo, se qualcuno ti chiede il suo per telefono, richiami tu".'),
  byChapter('chW8', '🗄', 'Il cassetto del server', 'Un cassetto di rack con un adesivo scritto da Ilse: "Prima leggi, poi -WhatIf, poi davvero". Dentro, un post-it del titolare della Dama: "script 100% sicuro". Ilse non l\'ha mai buttato via.'),
  byChapter('chW9', '🎧', 'La cuffia del turno', 'La cuffia dell\'help desk della Officina Lumen, con un adesivo sul microfono: "Nome, cosa hai capito, cosa succede, quando". Sul quaderno accanto, Teo ha scritto una riga sola: "Si capisce tutto. Bravo."'),
  byChapter('chW4', '🔌', 'Il tester di Teo', 'Un tester per cavi di rete con otto lucine verdi, ammaccato in un angolo. Teo lo usa ancora prima di qualunque comando: "Il ping non ti dice se il cavo è morso dal gatto".'),
  // giochi
  { id: 'g-ctf', icon: '🚩', name: 'La bandiera bucata', story: 'Una bandiera da CTF con un buco di proiettile in mezzo. Le gare di cattura della bandiera sono il posto dove si sbaglia gratis e si impara a velocità doppia.', how: 'Fai almeno 1000 punti nella Caccia alle flag a tempo.', got: (s) => (s.best.ctf ?? 0) >= 1000 },
  { id: 'g-inc', icon: '🚨', name: 'La sirena di emergenza', story: 'Una sirena rossa smontata da un rack della clinica. Suona una volta sola per notte, quella che conta. Chi la sente per primo non spegne niente: isola.', how: 'Chiudi un Incidente in diretta con voto A.', got: (s) => Object.keys(s.best).some((k) => k.startsWith('inc:') && s.best[k] >= 80) },
  { id: 'g-rb', icon: '🎲', name: 'Il dado a due facce', story: 'Rosso da una parte, blu dall\'altra. Chi ha giocato entrambi i lati sa dove guardare: ogni tecnica silenziosa lascia comunque un segno.', how: 'In Red contro Blue, trova tutte e tre le tracce dopo un attacco silenzioso.', got: (s) => (s.best.redblue ?? 0) >= 9 },
  { id: 'g-lab', icon: '🔬', name: 'Il vetrino del laboratorio', story: 'Un vetrino con un pacchetto di rete al posto del campione. Guardare il traffico vero è come guardare le cellule: sembra caos, finché non impari i filtri.', how: 'Risolvi tutti i laboratori visivi di base (catture, SIEM, reti).', got: (s) => ['pcap:scan', 'pcap:clear', 'pcap:beacon', 'siem:brute', 'siem:scan', 'siem:exfil', 'net:dmz', 'net:order', 'net:ransom'].every((k) => s.best[`lab:${k}`] !== undefined) },
  { id: 'g-week', icon: '🗓', name: 'Il calendario strappato', story: 'Un calendario con una pagina strappata per ogni settimana di sfide. La costanza batte il talento quando il talento non si allena.', how: 'Completa la Sfida della settimana in tre settimane diverse.', got: (s) => Object.keys(s.best).filter((k) => k.startsWith('week:')).length >= 3 },
  { id: 'g-exam', icon: '🎓', name: 'Il tocco di laurea al neon', story: 'Un tocco accademico con il nastro al neon. Un esame simulato superato non è una certificazione, ma ti dice che puoi provarci.', how: 'Supera un esame simulato in stile certificazione.', got: (s) => (s.exams ?? []).some((e) => e.passed) },
];

/** oggetti posseduti, nell'ordine della collezione */
export const collected = (s: SaveData) => COLLECTION.filter((c) => c.got(s));

/** oggetti appena ottenuti e non ancora mostrati; li segna come visti */
export function newlyCollected(s: SaveData): Collectible[] {
  const seen = new Set(s.collSeen ?? []);
  const fresh = collected(s).filter((c) => !seen.has(c.id));
  if (fresh.length) s.collSeen = [...seen, ...fresh.map((c) => c.id)];
  return fresh;
}
