import type { CampaignId, Chapter, Mission, PlannedChapter } from '../game/types';
import { applyBriefs } from './briefs';
import { CH01 } from './ch01-terminale';
import { CH02 } from './ch02-reti';
import { CH03 } from './ch03-linux';
import { CH04 } from './ch04-soc';
import { CHAM } from './chAM-amministrare';
import { CHSOC } from './chSOC-turno';
import { CHSJ } from './chSJ-settimana';
import { CHEH } from './chEH-ethical';
import { CHH0, PLANNED_EH } from './chH0-ghostline';
import { CHH1 } from './chH1-terminale';
import { CHH2 } from './chH2-porte';
import { CHH3 } from './chH3-web';
import { CHH4 } from './chH4-attrezzi';
import { CHH5 } from './chH5-ia';
import { CHIA } from './chIA-agenti';
import { CHWL } from './chWL-onde';
import { CHDS } from './chDS-codice';
import { CHGV } from './chGV-regole';
import { CHW1, PLANNED_IT } from './chW1-banco';
import { CHW2 } from './chW2-powershell';
import { CHW3 } from './chW3-utenti';
import { CHW4 } from './chW4-rete';
import { CHW5 } from './chW5-guasti';
import { CHW6 } from './chW6-manutenzione';
import { CHW7 } from './chW7-dominio';
import { CHW8 } from './chW8-server';
import { CHW9 } from './chW9-supporto';
import { CH05 } from './ch05-script';
import { CH06 } from './ch06-cripto';
import { CH07 } from './ch07-web';
import { CH08 } from './ch08-blue';
import { CH09 } from './ch09-reti';
import { CH10 } from './ch10-osint';
import { CH11 } from './ch11-hardening';
import { CH12 } from './ch12-windows';
import { CH13 } from './ch13-carriera';
import { CHF } from './chF-fondamenti';
import { OWASP_MISSIONS, PHISHING_MISSION } from './ch07-owasp';
import { CHDF, IR_MISSION } from './ch-ir-forense';
import { CHPY } from './chPY-python';
import { CHPT } from './chPT-pentest';
import { RECON_MISSION } from './chPT-recon';
import { PSIR_MISSION, PWSH_MISSION } from './ch12-pwsh';
import { NETDEF_MISSION } from './ch09-difese';
import { addExtra } from './ex-extra';
import { NETDIAG_MISSION, TEXTTOOLS_MISSION } from './ch-pratica';
import { addSchede } from './schede';
import { segmentLessons } from './segment';
import { addConceptAnalogies } from './concetti';
import { addExtraQuizzes, shuffleQuizOptions } from './quiz-extra';
import { rebalanceQuizzes } from './quiz-fix';
import { addMoreQuizzes } from './quiz-more';

/** Le campagne del gioco. */
export const CAMPAIGNS: Record<CampaignId, { id: CampaignId; name: string; short: string; tagline: string; who: string; topics: string }> = {
  cyber: {
    id: 'cyber',
    name: 'Cyber security',
    short: 'Cyber security',
    tagline: 'Difendere, indagare, mettere in sicurezza. E il pentest visto da chi lavora in azienda.',
    who: 'Con Nyx, Rook e Mama, dal bar Lo Scantinato fino al SOC di Militech.',
    topics: 'Linux, reti, log, SOC, crittografia, web, Windows, analisi forense, pentest guidato, cloud',
  },
  eh: {
    id: 'eh',
    name: 'Ethical hacking',
    short: 'Ethical hacking',
    tagline: 'Contro chi abusa del potere: portare alla luce gli inganni di corporazioni e governi, con prove che reggono.',
    who: 'Con il Collettivo Ghostline: Vex, Juno e l\'avvocata Sato, contro MedNet, la banda di Ghiaccio Nero e chi la paga.',
    topics: 'CTF, OSINT d\'inchiesta, smontare i prodotti delle corporazioni, web hacking, privilege escalation, spyware, divulgazione',
  },
  it: {
    id: 'it',
    name: 'Supporto IT Windows',
    short: 'Supporto IT',
    tagline: 'Far funzionare i PC degli altri: dal primo ticket dell\'help desk alla gestione di un dominio aziendale.',
    who: 'Con Teo e Ilse, all\'Officina Lumen, l\'assistenza tecnica di un quartiere che non può permettersi di restare spento.',
    topics: 'Windows, prompt dei comandi, PowerShell, utenti e permessi, rete, risoluzione dei problemi, manutenzione, Active Directory, Windows Server',
  },
};

const CYBER: Chapter[] = [CH01, CHF, CH02, CH03, CH04, CHAM, CH05, CH06, CHPY, CH07, CH08, CHSOC, CH09, CH10, CH11, CHEH, CHPT, CH12, CHDF, CHIA, CHWL, CHDS, CHGV, CHSJ, CH13];
const ETHICAL: Chapter[] = [CHH0, CHH1, CHH2, CHH3, CHH4, CHH5];
for (const c of ETHICAL) c.campaign = 'eh';
const SUPPORT: Chapter[] = [CHW1, CHW2, CHW3, CHW4, CHW5, CHW6, CHW7, CHW8, CHW9];
for (const c of SUPPORT) c.campaign = 'it';

/** Tutti i capitoli, di tutte le campagne (per cercare missioni e capitoli per id). */
export const CHAPTERS: Chapter[] = [...CYBER, ...ETHICAL, ...SUPPORT];

/** I capitoli di una campagna, nell'ordine in cui si giocano. */
export function chaptersOf(c: CampaignId): Chapter[] {
  return c === 'eh' ? ETHICAL : c === 'it' ? SUPPORT : CYBER;
}

/** Tutte le campagne, nell'ordine in cui compaiono. */
export const CAMPAIGN_IDS: CampaignId[] = ['cyber', 'eh', 'it'];

export function missionsOf(c: CampaignId): Mission[] {
  return chaptersOf(c).flatMap((ch) => ch.missions);
}

export function campaignOf(chapterId: string): CampaignId {
  return CHAPTERS.find((c) => c.id === chapterId)?.campaign ?? 'cyber';
}

CH07.missions.push(...OWASP_MISSIONS);
CH08.missions.push(PHISHING_MISSION, IR_MISSION);
CH09.missions.push(NETDEF_MISSION);
CH02.missions.push(NETDIAG_MISSION);
CH05.missions.push(TEXTTOOLS_MISSION);
CHPT.missions.push(RECON_MISSION);
CH12.missions.push(PWSH_MISSION, PSIR_MISSION);

addExtra(CHAPTERS);
addExtraQuizzes(CHAPTERS);
addMoreQuizzes(CHAPTERS);
// le schede dei comandi si contano per campagna: chi comincia dall'ethical hacking le trova lì
addSchede(CYBER);
addSchede(ETHICAL);
// nella campagna di ethical hacking le schede dei comandi le racconta Vex
for (const ch of ETHICAL)
  for (const m of ch.missions)
    for (const s of m.steps)
      if (s.kind === 'lesson' && s.scheda) {
        s.title = s.title.replace(/^Nyx spiega/, 'Vex spiega');
        s.body = s.body.replace(/^@nyx:/gm, '@vex:');
      }
applyBriefs(CHAPTERS);
rebalanceQuizzes(CHAPTERS);
shuffleQuizOptions(CHAPTERS);
segmentLessons(CHAPTERS);
// dopo la divisione delle lezioni: aggiunge solo testo, i passi restano gli stessi
addConceptAnalogies(CYBER);
addConceptAnalogies(ETHICAL);
addConceptAnalogies(SUPPORT);

/** Capitoli futuri di ogni campagna, mostrati nella mappa come "in arrivo". */
export const PLANNED_BY: Record<CampaignId, PlannedChapter[]> = { cyber: [], eh: PLANNED_EH, it: PLANNED_IT };
export const PLANNED: PlannedChapter[] = [];

export function allMissions(): Mission[] {
  return CHAPTERS.flatMap((c) => c.missions);
}

export function findMission(id: string): { chapter: Chapter; mission: Mission; index: number } | null {
  for (const chapter of CHAPTERS) {
    const index = chapter.missions.findIndex((m) => m.id === id);
    if (index >= 0) return { chapter, mission: chapter.missions[index], index };
  }
  return null;
}

/** Percorso consigliato fuori dal gioco: laboratori legali gratuiti e certificazioni. */
export const CAREER = {
  intro: `Questo gioco ti dà le basi e il metodo. Per diventare un professionista servono anche **ore di pratica su sistemi veri**, in laboratori legali costruiti apposta per essere attaccati. Ecco un percorso realistico, con risorse **gratuite** o quasi.`,
  phases: [
    {
      title: 'Fase 1 · Fondamenta (0-6 mesi)',
      items: [
        ['OverTheWire: Bandit', 'gratis · il miglior allenamento di Linux da terminale, livello per livello'],
        ['TryHackMe (stanze gratuite)', 'gratis per molte stanze · percorsi "Pre Security" e "Intro to Cyber"'],
        ['Professor Messer: Network+ e Security+', 'gratis · video corsi completi su reti e sicurezza'],
        ['Installa Linux', 'gratis · usa Ubuntu o Kali in una macchina virtuale (VirtualBox)'],
      ],
    },
    {
      title: 'Fase 2 · Attacco e difesa (6-12 mesi)',
      items: [
        ['PortSwigger Web Security Academy', 'gratis · il miglior corso di web hacking esistente'],
        ['picoCTF', 'gratis · CTF per principianti, sempre disponibile'],
        ['HackTheBox (macchine gratuite)', 'gratis per le macchine attive · Starting Point per iniziare'],
        ['Blue Team Labs Online / LetsDefend / CyberDefenders', 'livelli gratuiti · analisi di log e incidenti'],
        ['VulnHub', 'gratis · macchine vulnerabili da scaricare e attaccare in locale'],
      ],
    },
    {
      title: 'Fase 3 · Certificazioni (12-24 mesi)',
      items: [
        ['CompTIA Security+', 'la più richiesta per entrare nel settore, molto utile per i ruoli SOC'],
        ['eJPT (INE)', 'certificazione pratica di penetration testing per junior'],
        ['BTL1 (Security Blue Team)', 'certificazione pratica per il ruolo di analista SOC'],
        ['OSCP (OffSec)', 'più avanti: lo standard per i pentester'],
      ],
    },
  ] as { title: string; items: [string, string][] }[],
  roles: [
    ['Analista SOC (Blue Team)', 'monitora gli allarmi e rileva le intrusioni. È il punto di ingresso più comune nel settore.'],
    ['Penetration Tester (Red Team)', 'attacca i sistemi dei clienti, su autorizzazione, e scrive report.'],
    ['Incident Responder', 'interviene durante un attacco, contiene i danni e ricostruisce cosa è successo.'],
    ['Security Engineer', 'progetta e configura le difese.'],
  ] as [string, string][],
  advice: `Consiglio da Nyx: il primo lavoro in sicurezza spesso è da **analista SOC** o in un ruolo IT (helpdesk, sistemista) che poi si sposta verso la sicurezza. Tieni un **portfolio**: scrivi brevi report delle macchine e delle CTF che risolvi, su GitHub o su un blog. Ai colloqui conta tantissimo far vedere che sai spiegare quello che hai fatto.`,
};
