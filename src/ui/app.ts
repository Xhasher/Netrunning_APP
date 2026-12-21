import { newlyCollected } from '../game/collection';
import { prepsHtml } from './brief';
import { issuedCert, renderCertificate, renderStats } from './certificate';
import { certProgress } from '../game/certificate';
import { track as statTrack } from '../game/stats';
import { cityMapHtml, type Stop } from './citymap';
import { bindDiagrams } from './diagrams';
import { play, setSound } from './sound';
import { mountIncident, mountRedBlue, mountWeekly } from './games8';
import { INCIDENTS } from '../game/incident';
import { weekKey, WEEKLY_MAX } from '../game/weekly';
import { LAB_LIST, LAB_KIND_LABEL, mountPcapLab, mountSiemLab, mountNetLab, type LabEntry, type LabResult } from './labs';
import { setReportSink } from './report';
import { REASON_LABEL, addReport, reportsText } from '../game/reports';
import { ERRATA } from '../content/errata';
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
import { CAMPAIGNS, CAREER, CHAPTERS, PLANNED_BY, allMissions, campaignOf, chaptersOf, findMission, missionsOf } from '../content';
import { GAMES, generatePhishingCard, generateTriageCard } from '../content/games';
import { GENERATORS, LEVELS, generateSession, makeRng, type Drill, type Level } from '../content/drills';
import { SYS_ROOTS } from '../content/world-admin';
import { expandLive } from '../content/live';
import { CHAPTER_TEST, buildChapterTest, chapterCleared, chapterComplete, hasPractical, practicalCount, practicalPlan, pratPassed, recordChapterTest, recordPractical, stars } from '../game/chaptertest';
import { makeAlternative, runItems, type RunItem } from './memory';
import { buildCards, review } from '../game/cards';
import { PALESTRA_SKILLS, exercisesFor, generatePalestra } from '../content/palestra';
import { TIPS, randomTip } from '../content/tips';
import { OPERATIONS, matchFinding, type Operation } from '../content/operations';
import { buildWorld } from '../content/world';
import type { Shell } from '../engine/shell';
import type { Vfs } from '../engine/vfs';
import type { ShellEvent } from '../engine/types';
import { answerMatches, evaluate, stateOk } from '../game/logic';
import {
  makeBackup,
  parseBackup,
  clearDeck,
  clearSave,
  loadDeck,
  saveDeck,
  isUnlocked,
  blockedByTest,
  loadSave,
  nextMissionId,
  rankFor,
  validHandle,
  writeSave,
  CONTENT_VER,
  type SaveData,
} from '../game/state';
import { migrateProgress } from '../game/migrate';
import { CONFIRM_TEXT, NO_HINTS_UNLOCK, POLICY_NOTE, hintGate, hintPolicy, type HintGate } from '../game/hints';
import type { CampaignId, Chapter, Mission, QuizStep, Step, TaskStep } from '../game/types';
import { MANPAGES } from '../engine/manpages';
import { openPcConsole, openWinConsole, resetConsole } from '../engine/pwsh';
import { PROSE_SKIP, cmdName, commandsInLine, commandsInMarkup, taughtBefore } from '../game/commands';
import { analyze, type Analysis, type LogEntry } from '../game/coach';
import { EXAMS } from '../game/exam';
import { today } from '../game/cards';
import { recordExam, renderExamsHome } from './exam';
import { MODULES, STATES, backfill, introduced, isWhyQuestion, moduleSummary, nextStep, recordSuccess, recordUnderstood, skillsInLine, skillsInQuiz, stateOf, type SkillContext } from '../game/skills';
import { DIFFICULTY_NAMES, DIMENSION_NAMES, ERROR_ADVICE, dueSkills, eligible, errorKind, isFragile, levelFor, overallDimensions, recordAttempt, recurringErrors, reviewWeight, snapshot, type ActivityKind, type Difficulty, type Dimensions } from '../game/engine';
import { genRequires, palRequires } from '../game/prereq';
import { INTEREST, TASTES, TRACKS, buildProfile, explainRow, type TrackId } from '../game/orientation';
import { FOCUS, MENTOR_NAMES, TOPICS, tutor, type Advice } from '../game/tutor';
import { ARCH_LEVELS, MASKS, checkL1, checkL2, checkL3, makeL1, makeL2, makeL3, usable } from '../game/netarch';
import { JOBS, JOBS_CHECKED, MARKET } from '../content/jobs';
import { SyncError, describe as describeSave, deviceName, loadCloud, saveCloud, syncOnce, type CloudConfig } from '../game/sync';
import { annotateGlossary, bindGlossarySearch, glossaryHtml, installGlossary } from './glossary';
import { openManual } from './manual';
import { THEORY } from '../content/theory';
import { CERTS } from '../content/objectives';
import { objectivesHtml } from './objectives';
import { theoryForStep } from '../game/theorylinks';
import { inlineTheoryHtml, linkCommands } from './theoryview';
import { dueCount, renderMemoryHome } from './memory';
import { inline, renderMarkup } from './markup';
import { TerminalView, termLook, type PromptStyle } from './terminal';
import { onAwards, setExtraDaily, setSwapsPerDay, track } from '../game/contracts';
import { badges, balance, itemById, lookOf, owns, type Dept } from '../game/shop';
import { contractsStrip, renderContracts, renderShop, type ShopHost } from './shop';
import { ICONS, hubItemHtml, isHub, navHtml, tabOf, type HubItem, type Tab } from './nav';
/** Titoli in ordine per i lettori di schermo: sotto l'h1 della barra, i titoli di sezione valgono come livello 2. */
function fixHeadings(root: HTMLElement): void {
  if (root.querySelector('.page-body h2, .page-body > h2')) return;
  root.querySelectorAll('h3').forEach((h) => h.setAttribute('aria-level', '2'));
  root.querySelectorAll('h4').forEach((h) => h.setAttribute('aria-level', '3'));
}
/** velocità dell'incidente in diretta (secondi per minuto di gioco), preferenza locale */
function incSpeed(): number {
  try {
    const v = Number(localStorage.getItem('nc-inc-speed') ?? '4');
    return [0, 2, 4, 6].includes(v) ? v : 4;
  } catch {
    return 4;
  }
}
const CTF_MIN = 20;
const CTF_POINTS = [0, 100, 200, 300];

interface MissionRun {
  chapter: Chapter;
  mission: Mission;
  index: number; // posizione della missione nel capitolo
  step: number; // passo mostrato
  reached: number; // passo più avanzato raggiunto
  done: boolean; // il passo mostrato è completato?
  hintLevel: number;
  /** comandi provati nel passo mostrato senza superarlo */
  tries: number;
  /** fase "su richiesta": il giocatore ha già visto l'avviso per questo passo */
  hintArmed: boolean;
  /** mostra il motivo per cui il suggerimento è bloccato */
  hintNote: boolean;
  quizPicked: number | null;
  minimized: boolean;
  /** termini del glossario già evidenziati, per passo */
  glByStep: Map<number, Set<string>>;
}

const html = String.raw;

function el<T extends HTMLElement = HTMLElement>(markup: string): T {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild as T;
}

/** Trasforma l'ultimo comando eseguito in una riga del diario (per il coach). */
function entryOf(sh: Shell, step: number, outcome: string | null, events: ShellEvent[]): LogEntry | null {
  const last = sh.lastRun;
  if (!last) return null;
  const e: LogEntry = { l: last.line, d: last.cwd, s: step };
  if (last.err) e.e = last.err.slice(0, 120);
  if (last.out) e.o = last.out;
  if (outcome === 'pass') e.k = 'p';
  else if (outcome === 'wrong-answer') e.k = 'w';
  else if (events.some((x) => x.type === 'scan' && x.outOfScope)) e.k = 'x';
  else if (/^hint\b/.test(last.line)) e.k = 'h';
  return e;
}

/** Tipo di attività dal contesto usato per le prove di competenza. */
function kindOfContext(ctx: string): ActivityKind {
  if (ctx === 'esame') return 'esame';
  if (ctx.startsWith('op:')) return 'operazione';
  if (ctx.startsWith('indagine:')) return 'indagine';
  if (ctx.startsWith('sim:')) return 'simulazione';
  if (ctx.startsWith('pal')) return 'palestra';
  return 'missione';
}

/** Competenze che una sfida chiede (dalla sua soluzione di riferimento). */
function drillSkills(d: Drill): string[] {
  return [...new Set([...(d.skill ? [d.skill] : []), ...d.solve.flatMap((l) => skillsInLine(l))])];
}

const finePointer = () => window.matchMedia?.('(pointer: fine)').matches ?? false;

export class App {
  private save: SaveData = loadSave();
  private shell: Shell | null = null;
  private pristine: Vfs | null = null;
  private pristineFor: string | null = null;
  private term: TerminalView | null = null;
  private run: MissionRun | null = null;
  private sim: {
    drills: Drill[];
    idx: number;
    /** inizio della sfida in corso (per i tempi del motore) */
    started: number;
    /** riparazioni o sfida finale di un capitolo */
    special?: { kind: 'repair' } | { kind: 'boss'; chapter: string } | { kind: 'ctf' };
    level: Level;
    chapters: string[];
    results: ('ok' | 'skip')[];
    hinted: boolean[];
    hintLevel: number;
    term: TerminalView;
    shell: Shell;
    minimized: boolean;
    solvedNow: boolean;
    log: LogEntry[];
    /** Palestra dei comandi: competenza scelta (null = allenamento misto) */
    pal?: { skill: string | null };
    /** parte pratica della verifica di questo capitolo */
    ctest?: string;
    /** prova pratica a tempo */
    exam: { started: number; deadline: number } | null;
    /** caccia alle flag: livello di ogni sfida (per i punti) */
    ctfLv?: Level[];
  } | null = null;
  /** timer da fermare quando si cambia schermata */
  private timers: number[] = [];
  /** rango prima dell'ultima missione completata (per festeggiare la promozione) */
  private rankBefore = '';
  /** ultimo passo mostrato: l'animazione parte solo quando si cambia passo */
  private lastStepKey = '';
  private op: {
    op: Operation;
    found: Set<string>;
    hints: Record<string, number>;
    term: TerminalView;
    minimized: boolean;
    log: LogEntry[];
    /** scena del crimine: fase, ipotesi iniziale, prove registrate, esiti finali */
    stage?: 'hyp' | 'investigate' | 'conclude' | 'timeline';
    hyp?: number;
    evidence?: { path: string; hash: string }[];
    concl?: { order: number[]; pick: number | null };
    tl?: { order: string[]; picked: string[]; ok: boolean | null };
  } | null = null;
  private screen = 'title';

  constructor(private root: HTMLElement) {
    this.applyFont();
    onAwards((list) => {
      const tot = list.reduce((a, x) => a + x.reward, 0);
      this.toast(list.length === 1 ? `✔ Incarico completato: ${list[0].title} · +${tot} cr` : `✔ ${list.length} incarichi completati · +${tot} cr`);
    });
    installGlossary();
    setSound(this.save.sound === true);
    bindDiagrams(document.body);
    // i titoli aggiunti dopo (laboratori, esami, memoria) seguono la stessa regola
    new MutationObserver(() => {
      const scr = this.root.querySelector<HTMLElement>('.screen.page');
      if (scr && scr.querySelector('h3:not([aria-level]), h4:not([aria-level])')) fixHeadings(scr);
    }).observe(this.root, { childList: true, subtree: true });
    // suono per le risposte: dopo ogni tocco, se il pulsante è stato segnato giusto o sbagliato
    this.root.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) return;
      window.setTimeout(() => {
        if (b.classList.contains('wrong')) play('err');
        else if (b.classList.contains('right')) play('ok');
      }, 0);
    });
    setReportSink((r) => {
      addReport((this.save.reports ??= []), r);
      this.persist();
    });
  }

  start(): void {
    if ((this.save.contentVer ?? 0) < CONTENT_VER) {
      this.save = migrateProgress(this.save);
      writeSave(this.save);
    }
    // chi giocava prima delle due campagne continua il corso di cyber security
    if (this.save.campaign === undefined && this.save.handle && this.save.completed.length) {
      this.save.campaign = 'cyber';
      writeSave(this.save);
    }
    if (!this.save.skillsBackfilled) {
      // chi ha già giocato non riparte da zero: le competenze si ricostruiscono dal diario delle missioni
      backfill(this.save.skills, this.save.logs ?? {}, today());
      this.save.skillsBackfilled = true;
      writeSave(this.save);
    }
    this.showTitle();
    // su PC, Esc fa da tasto "indietro" (ma non mentre scrivi nel terminale o in un campo)
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const t = e.target as HTMLElement;
      const sheet = document.querySelector<HTMLElement>('.manual-sheet [data-m="close"]');
      if (sheet) return sheet.click();
      if (t.closest('input, textarea, select, .editor, .gl-pop') || document.querySelector('.gl-pop, .editor')) return;
      this.back();
    });
    // sincronizzazione: quando lasci il gioco invia, quando ci torni riceve, e ogni minuto mentre giochi
    document.addEventListener('visibilitychange', () => void this.syncNow());
    window.addEventListener('focus', () => void this.syncNow());
    window.setInterval(() => {
      if (document.visibilityState === 'visible') void this.syncNow();
    }, 60_000);
    if (loadCloud()) void this.syncNow(true);
  }

  /** Chiamata dall'app Android quando va in background o torna in primo piano. */
  appLifecycle(): void {
    void this.syncNow();
  }

  // ------------------------------------------------------------- salvataggio nel cloud

  private syncTimer = 0;
  private syncing = false;

  private scheduleSync(): void {
    const cfg = loadCloud();
    if (!cfg || cfg.lastError === 'auth') return;
    window.clearTimeout(this.syncTimer);
    this.syncTimer = window.setTimeout(() => void this.syncNow(), 2500);
  }

  /** Legge il cloud, unisce, scrive. All'avvio applica anche i file del deck se nel cloud sono più recenti. */
  /** Ridisegna la schermata corrente se è una pagina "ferma" (mai durante una missione o un esame). */
  private refreshScreen(): void {
    const redraw: Record<string, () => void> = {
      title: () => this.showTitle(),
      map: () => this.showMap(),
      games: () => this.showGames(),
      memory: () => this.showMemory(),
      exams: () => this.showExams(),
      codex: () => this.showCodex(),
      ops: () => this.showOps(),
      career: () => this.showCareer(),
      contracts: () => this.showContracts(),
    };
    redraw[this.screen]?.();
  }

  private toast(text: string): void {
    document.querySelector('.toast')?.remove();
    const t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.textContent = text;
    document.body.appendChild(t);
    window.setTimeout(() => t.remove(), 4000);
  }

  private async syncNow(startup = false, cfgOverride?: CloudConfig): Promise<string> {
    const cfg = cfgOverride ?? loadCloud();
    if (!cfg || this.syncing || (!cfgOverride && cfg.lastError === 'auth')) return '';
    this.syncing = true;
    window.clearTimeout(this.syncTimer);
    const before = { xp: this.save.xp, done: this.save.completed.length };
    try {
      this.persistDeck();
      const localDeck = this.deckData() ?? loadDeck();
      const r = await syncOnce(cfg, { v: 1, save: this.save, deck: localDeck, device: deviceName() });
      Object.assign(this.save, r.save);
      writeSave(this.save);
      this.applyLook();
      const deckApplied = !!r.remoteDeck && (startup || !localDeck) && !this.shell;
      if (deckApplied && typeof r.remoteDeck === 'object') saveDeck(r.remoteDeck);
      saveCloud(r.cfg);
      const changed = this.save.xp !== before.xp || this.save.completed.length !== before.done;
      if (changed && !startup) {
        this.toast(`☁ Progressi aggiornati da ${r.remote?.device ?? 'un altro dispositivo'}`);
        this.refreshScreen();
      } else if (changed) this.refreshScreen();
      return r.created ? 'Salvataggio creato nel tuo GitHub.' : changed ? `Progressi uniti: ${describeSave(this.save)}.` : 'Tutto sincronizzato.';
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Errore sconosciuto.';
      saveCloud({ ...cfg, lastError: e instanceof SyncError && e.auth ? 'auth' : msg });
      return `Sincronizzazione non riuscita: ${msg}`;
    } finally {
      this.syncing = false;
    }
  }

  /** Tasto "indietro" di Android. */
  back(): boolean {
    switch (this.screen) {
      case 'title':
        return false;
      case 'map':
      case 'handle':
        this.showTitle();
        return true;
      case 'campaigns':
        if (this.save.campaign) this.showMap();
        else this.showTitle();
        return true;
      case 'operation':
      case 'op-done':
        this.showOps();
        return true;
      case 'train':
      case 'game':
      case 'sim-setup':
      case 'sim-done':
        this.showGames();
        return true;
      case 'sim':
        if (this.sim?.ctest) this.showChapterTest(this.sim.ctest);
        else if (this.sim?.pal) this.showPalestra();
        else this.showSimSetup();
        return true;
      case 'palestra':
        this.showGames();
        return true;
      case 'memory-run':
        this.showMemory();
        return true;
      case 'chtest-run':
        if (confirm('Uscire dalla verifica? Dovrai ricominciarla.')) this.showChapterTest(this.chTestId ?? CHAPTERS[0].id);
        return true;
      case 'exam-run':
        if (confirm('Uscire dall\'esame? Le risposte date finora andranno perse.')) this.showExams();
        return true;
      case 'exams':
        this.showGames();
        return true;
      case 'shop':
        this.showContracts();
        return true;
      case 'objectives':
        this.showExams();
        return true;
      default:
        this.showMap();
        return true;
    }
  }

  // ------------------------------------------------------------- util

  private persist(): void {
    writeSave(this.save);
    this.scheduleSync();
  }

  private applyFont(): void {
    document.documentElement.style.setProperty('--scale', String(this.save.fontScale));
    this.applyFx();
    this.applyLook();
  }

  /** Aspetto e attrezzatura comprati nel negozio. */
  private applyLook(): void {
    const s = this.save;
    const root = document.documentElement;
    for (const c of [...root.classList]) if (/^(term|caret|acc|frame|pcol)-/.test(c)) root.classList.remove(c);
    for (const slot of ['term', 'caret', 'accent', 'frame', 'pcolor'] as const) root.classList.add(lookOf(s, slot));
    termLook.prompt = lookOf(s, 'prompt').replace('prompt-', '') as PromptStyle;
    termLook.extraKeys = owns(s, 'tastiera');
    setExtraDaily(owns(s, 'agenda') ? 1 : 0);
    setSwapsPerDay(owns(s, 'rubrica') ? 2 : 1);
    if (this.shell && owns(s, 'bashrc')) this.addProAliases(this.shell);
    this.term?.refreshLook();
  }

  /** Gli alias del ".bashrc da professionista", se non ne hai già di tuoi con lo stesso nome. */
  private addProAliases(sh: Shell): void {
    const pro: Record<string, string> = { ll: 'ls -la', la: 'ls -a', l: 'ls -l' };
    for (const [k, v] of Object.entries(pro)) if (!(k in sh.userAliases)) sh.userAliases[k] = v;
  }

  private shopHost(): ShopHost {
    return {
      save: this.save,
      persist: () => this.persist(),
      toast: (t) => this.toast(t),
      applyLook: () => this.applyLook(),
      contracts: () => this.showContracts(),
      shop: (d) => this.showShop(d),
    };
  }

  private showContracts(): void {
    const node = this.page('contracts', 'Incarichi', '// giornalieri · settimanali · mensili', '<div class="contracts"></div>');
    renderContracts(node.querySelector<HTMLElement>('.contracts')!, this.shopHost());
  }

  private showShop(dept: Dept = 'aspetto'): void {
    const node = this.page('shop', 'Negozio', '// spendi i crediti degli incarichi', '<div class="shop"></div>');
    renderShop(node.querySelector<HTMLElement>('.shop')!, this.shopHost(), dept);
  }

  /** Effetti visivi: attivi se l'opzione è accesa e il sistema non chiede animazioni ridotte. */
  private applyFx(): void {
    const a = this.save.a11y ?? {};
    const reduced = (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false) || a.motion === true;
    const root = document.documentElement;
    root.classList.toggle('fx', this.save.effects !== false && !reduced);
    root.classList.toggle('reduce-motion', reduced);
    root.classList.toggle('hc', a.contrast === true);
    root.classList.toggle('readable', a.readable === true);
  }

  private fxOn(): boolean {
    return document.documentElement.classList.contains('fx');
  }

  /** Fa salire un numero da 0 al valore finale (solo con gli effetti attivi). */
  private countUp(el: Element | null, to: number, prefix = '', suffix = ''): void {
    if (!el) return;
    if (!this.fxOn() || to <= 0) {
      el.textContent = `${prefix}${to}${suffix}`;
      return;
    }
    const start = performance.now();
    const dur = 700;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      const eased = 1 - (1 - k) ** 3;
      el.textContent = `${prefix}${Math.round(to * eased)}${suffix}`;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  private mount(screen: string, node: HTMLElement): void {
    for (const t of this.timers) window.clearInterval(t);
    this.timers = [];
    this.screen = screen;
    if (this.fxOn()) node.classList.add('fx-enter');
    const tab = tabOf(screen);
    if (tab) {
      node.classList.add('with-nav');
      const due = dueCount(this.save);
      node.insertAdjacentHTML('beforeend', navHtml(tab, { studio: due }));
      node.querySelector('.appnav')!.addEventListener('click', (e) => {
        const t = (e.target as HTMLElement).closest<HTMLElement>('[data-tab]')?.dataset.tab as Tab | undefined;
        if (t) this.showTab(t);
      });
    }
    this.root.replaceChildren(node);
    this.root.scrollTop = 0;
  }

  /** Toglie la barra delle sezioni mentre si fa un esercizio a tutto schermo (ripasso, esame). */
  private hideNav(): void {
    this.root.querySelector('.appnav')?.remove();
    this.root.querySelector('.with-nav')?.classList.remove('with-nav');
  }

  private showTab(tab: Tab): void {
    if (tab === 'missioni') return this.showMap();
    if (tab === 'esami') return this.showExams();
    this.showHub(tab);
  }

  /** Pagina-indice di una sezione: ogni voce con una riga che dice cosa c'è dentro. */
  private showHub(tab: 'studio' | 'pratica' | 'profilo'): void {
    const s = this.save;
    const due = dueCount(s);
    const rank = rankFor(s.xp);
    const pct = rank.next ? Math.round(((s.xp - rank.floor) / (rank.next - rank.floor)) * 100) : 100;
    const groups: Record<typeof tab, { title: string; lead: string; items: HubItem[] }> = {
      studio: {
        title: 'Studio',
        lead: 'Teoria da consultare e ripasso per non dimenticare.',
        items: [
          { act: 'manual', icon: 'manual', name: 'Manuale', desc: 'Schede dei comandi, teoria di ogni capitolo, glossario.' },
          { act: 'memory', icon: 'memory', name: 'Memoria', desc: due ? `${due} carte da ripassare oggi. Pochi minuti al giorno, a intervalli che si allungano.` : 'Ripasso a intervalli che si allungano: oggi sei in pari.', badge: due ? String(due) : undefined },
          { act: 'skills', icon: 'skills', name: 'Competenze', desc: 'Cosa sai fare davvero, comando per comando, e cosa ripassare.' },
          { act: 'palestra', icon: 'palestra', name: 'Palestra dei comandi', desc: 'Esercizi senza aiuti sui comandi che hai già incontrato.' },
          { act: 'codex', icon: 'codex', name: 'Codex', desc: 'Il glossario completo e i riepiloghi delle missioni.' },
        ],
      },
      pratica: {
        title: 'Pratica',
        lead: 'Mettere le mani sul terminale, fuori dalle lezioni.',
        items: [
          { act: 'sandbox', icon: 'sandbox', name: 'Terminale libero', desc: 'Il deck tutto per te: prova i comandi senza obiettivi né tempo.' },
          { act: 'ops', icon: 'ops', name: 'Operazioni', desc: 'Contratti sul campo senza guida: entri nei server del cliente e segnali i problemi.' },
          { act: 'games', icon: 'games', name: 'Giochi e laboratori', desc: 'Minigiochi, laboratori visivi, incidenti in diretta, sfida della settimana.' },
          { act: 'contracts', icon: 'contracts', name: 'Incarichi di oggi', desc: 'Tre obiettivi al giorno che fanno guadagnare crediti.' },
        ],
      },
      profilo: {
        title: 'Profilo',
        lead: 'Il tuo percorso, il lavoro dopo il corso e le impostazioni.',
        items: [
          { act: 'campaigns', icon: 'campaigns', name: 'Percorso', desc: `Stai seguendo ${CAMPAIGNS[this.camp].name}. Qui lo cambi.` },
          { act: 'orient', icon: 'orient', name: 'Orientamento', desc: 'Quale ruolo della sicurezza fa per te, con un test e le prove pratiche.' },
          { act: 'career', icon: 'career', name: 'Carriera', desc: 'Dal gioco al lavoro: tappe, ruoli e trucchi del mestiere.' },
          { act: 'shop', icon: 'shop', name: 'Negozio', desc: 'Spendi i crediti: aspetto del deck, strumenti, collezione.' },
          { act: 'settings', icon: 'settings', name: 'Opzioni', desc: 'Testo, effetti, assistenza, backup e sincronizzazione.' },
        ],
      },
    };
    const g = groups[tab];
    const node = el(html`
      <div class="screen page hub">
        <header class="topbar"><div class="tb-title"><h1 class="tb-name">${g.title}</h1><p class="tb-sub">${g.lead}</p></div></header>
        <div class="page-body">
          ${tab === 'profilo'
            ? `<section class="id-card"><div class="id-name">${s.handle}${badges(s) ? ` <span class="badges">${badges(s)}</span>` : ''}</div><div class="id-rank">${rank.name} <span>${s.xp} XP</span></div><div class="xpbar" role="progressbar" aria-label="Avanzamento di grado" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div><div class="id-meta"><span>${s.completed.length} missioni completate</span><span>${balance(s)} crediti</span></div></section>`
            : ''}
          <div class="hub-list">${g.items.map(hubItemHtml).join('')}</div>
        </div>
      </div>`);
    node.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('.hub-item')?.dataset.act;
      if (!a) return;
      const go: Record<string, () => void> = {
        manual: () => openManual(),
        memory: () => this.showMemory(),
        skills: () => this.showSkills(),
        palestra: () => this.showPalestra(),
        codex: () => this.showCodex(),
        sandbox: () => this.showSandbox(),
        ops: () => this.showOps(),
        games: () => this.showGames(),
        contracts: () => this.showContracts(),
        campaigns: () => this.showCampaigns(),
        orient: () => this.showOrientation(),
        career: () => this.showCareer(),
        shop: () => this.showShop(),
        settings: () => this.showSettings(),
      };
      go[a]?.();
    });
    this.mount(`hub-${tab}`, node);
  }

  private ensureShell(): Shell {
    if (!this.shell) {
      this.shell = buildWorld(this.save.handle!, () => this.nextHint());
      // ripristina i file e gli alias della sessione precedente
      const saved = loadDeck();
      if (saved?.home) this.shell.fs.overlay(this.shell.home, saved.home);
      if (saved?.deleted?.length) this.shell.fs.removePaths(saved.deleted);
      if (saved?.aliases) this.shell.userAliases = { ...saved.aliases };
      if (owns(this.save, 'bashrc')) this.addProAliases(this.shell);
      // le modifiche ai file di sistema (configurazioni, servizi, diario)
      const sys = (saved as { sys?: Record<string, { tree: unknown; deleted: string[] }> } | null)?.sys;
      for (const [root, d] of Object.entries(sys ?? {})) {
        if (!SYS_ROOTS.includes(root)) continue;
        if (d.tree) this.shell.localFs.overlay(root, d.tree);
        if (d.deleted?.length) this.shell.localFs.removePaths(d.deleted);
      }
      this.term = new TerminalView(this.shell, (ev) => this.onShellEvents(ev));
      this.term.system('NightOS 2045 · deck di addestramento', 'banner');
      this.term.system('Tutto ciò che accade qui è simulato. Scrivi "help" per i comandi.', 'info');
    }
    return this.shell;
  }

  // ------------------------------------------------------------- title

  private showTitle(): void {
    const node = el(html`
      <div class="screen title">
        <video class="bg" autoplay muted loop playsinline preload="auto" src="nightcity-bg.webm"></video>
        <div class="bg-shade"></div>
        <div class="title-inner">
          <div class="kicker">Corso di ethical hacking e cyber defense</div>
          <h1 class="logo" aria-label="Night City Netrunning">
            <span class="l1" data-text="NIGHT CITY">NIGHT CITY</span>
            <span class="l2">NETRUNNING</span>
          </h1>
          <p class="tagline">Impara il penetration testing e la cyber defense partendo da zero, un comando alla volta.</p>
          <button class="cta" type="button">${this.save.handle ? 'Continua' : 'Jack in'}</button>
          ${this.save.handle ? `<div class="whoami">collegato come <b>${this.save.handle}</b></div>` : ''}
          <p class="disclaimer">Ogni sistema nel gioco è simulato. Usa ciò che impari solo dove hai un'autorizzazione esplicita.</p>
        </div>
      </div>`);
    node.querySelector('.cta')!.addEventListener('click', () => (!this.save.handle ? this.showHandle() : this.save.campaign ? this.showMap() : this.showCampaigns()));
    const video = node.querySelector('video')!;
    video.addEventListener('error', () => video.remove());
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) video.removeAttribute('autoplay');
    this.mount('title', node);
  }

  private showHandle(): void {
    const node = el(html`
      <div class="screen handle">
        <div class="panel">
          <div class="kicker">Registrazione</div>
          <h2>Scegli il tuo nome in codice</h2>
          <p>Ogni runner di Night City ha un <b>handle</b>, un soprannome. Sarà anche il tuo <b>nome utente</b> nel computer Linux del gioco.</p>
          <p class="small">Linux ha regole precise per i nomi utente: solo lettere <b>minuscole</b>, numeri, <code>-</code> e <code>_</code>, deve iniziare con una lettera, da 2 a 16 caratteri.</p>
          <form class="handle-form" autocomplete="off">
            <input name="h" maxlength="16" placeholder="es. edge" autocapitalize="off" autocorrect="off" spellcheck="false" />
            <div class="err" aria-live="polite"></div>
            <button class="cta" type="submit">Conferma</button>
          </form>
        </div>
      </div>`);
    const form = node.querySelector('form')!;
    const input = form.querySelector('input')!;
    const err = form.querySelector('.err')!;
    input.addEventListener('input', () => (err.textContent = ''));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = input.value.trim();
      const h = raw.toLowerCase();
      if (!validHandle(h)) {
        err.textContent = 'Nome non valido: usa 2-16 caratteri tra a-z, 0-9, - e _, iniziando con una lettera.';
        return;
      }
      this.save.handle = h;
      this.persist();
      if (this.save.campaign) this.showMap();
      else this.showCampaigns();
    });
    this.mount('handle', node);
    setTimeout(() => input.focus(), 50);
  }

  // ------------------------------------------------------------- campagne

  /** La campagna in corso (chi non l'ha ancora scelta è nel corso di cyber security). */
  private get camp(): CampaignId {
    return this.save.campaign ?? 'cyber';
  }

  /** Scelta del percorso: all'inizio del gioco e, in qualsiasi momento, dalla mappa. */
  private showCampaigns(): void {
    const s = this.save;
    const card = (id: CampaignId) => {
      const c = CAMPAIGNS[id];
      const ms = missionsOf(id);
      const done = ms.filter((m) => s.completed.includes(m.id)).length;
      const next = nextMissionId(s, id);
      const nextInfo = next ? findMission(next) : null;
      const state = !done ? 'Inizia da zero' : nextInfo ? `Riprendi da ${nextInfo.chapter.code}.${nextInfo.index + 1} · ${nextInfo.mission.title}` : 'Completata: rigioca quando vuoi';
      return html`
        <button class="camp-card camp-${id} ${s.campaign === id ? 'current' : ''}" data-camp="${id}">
          <span class="cc-k">${s.campaign === id ? 'In corso · ' : ''}${c.short}</span>
          <span class="cc-tag">${c.tagline}</span>
          <span class="cc-who">${c.who}</span>
          <span class="cc-topics">${c.topics}</span>
          <span class="cc-bar"><span style="width:${ms.length ? Math.round((done / ms.length) * 100) : 0}%"></span></span>
          <span class="cc-state">${done} di ${ms.length} missioni · ${state}</span>
        </button>`;
    };
    const node = el(html`
      <div class="screen campaigns">
        <div class="panel">
          ${s.campaign ? `<button class="iconbtn" data-act="back" aria-label="Torna alla mappa">${ICONS.back}</button>` : ''}
          <div class="kicker">Scegli il percorso</div>
          <h2>Che strada vuoi prendere?</h2>
          <p class="small">Puoi cambiare percorso quando vuoi, dalla mappa: ognuno riprende esattamente da dove l'avevi lasciato. Le competenze, la Memoria e i giochi sono in comune: ciò che impari in un percorso vale anche negli altri.</p>
          ${card('cyber')}
          ${card('eh')}
          ${card('it')}
          <p class="small">Non sai quale scegliere? La sezione <b>Orientamento</b> ti aiuta a capire quale lavoro della sicurezza fa per te.</p>
        </div>
      </div>`);
    node.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-camp],[data-act]');
      if (!t) return;
      if (t.dataset.act === 'back') return this.showMap();
      const id = t.dataset.camp as CampaignId | undefined;
      if (!id) return;
      this.save.campaign = id;
      this.persist();
      this.showMap();
    });
    this.mount('campaigns', node);
  }

  // ------------------------------------------------------------- mappa

  private showMap(): void {
    const fresh = newlyCollected(this.save);
    if (fresh.length) {
      this.persist();
      window.setTimeout(() => this.toast(fresh.length === 1 ? `${fresh[0].icon} Nuovo oggetto nella collezione: ${fresh[0].name}` : `${fresh.length} nuovi oggetti nella collezione (Negozio → Collezione)`), 300);
    }
    this.run = null;
    const s = this.save;
    const rank = rankFor(s.xp);
    const pct = rank.next ? Math.round(((s.xp - rank.floor) / (rank.next - rank.floor)) * 100) : 100;
    const camp = this.camp;
    const next = nextMissionId(s, camp);
    const nextInfo = next ? findMission(next) : null;
    const total = missionsOf(camp).length;
    const doneHere = missionsOf(camp).filter((m) => s.completed.includes(m.id)).length;
    const tip = randomTip();
    const due = dueCount(s);

    const daily = contractsStrip(s);
    const node = el(html`
      <div class="screen map">
        <h1 class="sr-only">Mappa delle missioni</h1>
        <header class="maphead">
          <div class="who">
            <div class="handle-name">${s.handle}${badges(s) ? ` <span class="badges">${badges(s)}</span>` : ''}</div>
            <div class="rank">${lookOf(s, 'title') !== 'title-nessuno' ? `${itemById(lookOf(s, 'title'))?.name ?? ''} · ` : ''}${rank.name}<span class="rank-xp">${s.xp} XP</span></div>
            <div class="xpbar" role="progressbar" aria-label="Avanzamento di grado" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
          </div>
        </header>
        <button class="camp-bar camp-${camp}" data-act="campaigns" aria-label="Percorso ${CAMPAIGNS[camp].name}, ${doneHere} missioni su ${total}. Cambia percorso">
          <span class="cb-name">${CAMPAIGNS[camp].name}</span>
          <span class="cb-count">${doneHere} di ${total} missioni</span>
          <span class="cb-bar"><span style="width:${Math.round((doneHere / Math.max(total, 1)) * 100)}%"></span></span>
          <span class="cb-switch">Cambia percorso</span>
        </button>
        ${nextInfo && blockedByTest(s, nextInfo.mission.id)
          ? (() => {
              const g = CHAPTERS.find((c) => c.id === blockedByTest(s, nextInfo.mission.id))!;
              return `<button class="continue chtest-go" data-chtest="${g.id}">
              <span class="c-kicker">Prima del capitolo ${nextInfo.chapter.code}</span>
              <span class="c-title">Verifica del capitolo ${g.code}</span>
              <span class="c-tag">${this.gateText(g.id)}</span>
              <span class="c-go">Fai la verifica</span>
            </button>`;
            })()
          : nextInfo
          ? `<button class="continue" data-mission="${nextInfo.mission.id}">
              <span class="c-kicker">Capitolo ${nextInfo.chapter.code} · ${nextInfo.chapter.title}</span>
              <span class="c-title">${nextInfo.mission.title}</span>
              <span class="c-tag">${inline(nextInfo.mission.tagline)}</span>
              <span class="c-go">${s.completed.length ? 'Continua' : 'Inizia'}</span>
            </button>`
          : `<div class="continue done"><span class="c-kicker">${doneHere} di ${total} missioni</span>
              <span class="c-title">Hai completato tutte le missioni disponibili</span>
              <span class="c-tag">Nuovi capitoli sono in arrivo. Intanto: Pratica → Operazioni, o un esame simulato.</span></div>`}
        <div class="today">
          <button class="today-t${due ? ' due' : ''}" data-act="memory">${ICONS.memory}<span><b>${due ? `${due} da ripassare` : 'Ripasso in pari'}</b><small>Memoria</small></span></button>
          ${s.completed.length || s.contracts ? daily.replace('class="cstrip"', 'class="cstrip today-t"') : `<button class="today-t" data-act="sandbox">${ICONS.sandbox}<span><b>Terminale libero</b><small>Prova i comandi</small></span></button>`}
        </div>
        ${this.save.orient?.choice ? this.mentorCardHtml() : ''}
        <button class="tip" data-act="tip" aria-label="Trucco del mestiere: tocca per un altro">
          <span class="tip-k">Trucco del mestiere · ${tip.area}</span>
          <span class="tip-t">${inline(tip.text)}</span>
        </button>
        <section class="map-section" aria-label="Mappa della città">
          <div class="citymap-holder"></div>
        </section>
        <div class="chapters"></div>
      </div>`);

    const stops: Stop[] = chaptersOf(camp).map((ch) => {
      const dn = ch.missions.filter((m) => s.completed.includes(m.id)).length;
      const state: Stop['state'] = dn === ch.missions.length ? 'done' : nextInfo?.chapter.id === ch.id ? 'current' : isUnlocked(s, ch.missions[0].id) ? 'open' : 'locked';
      return { id: ch.id, code: ch.code, title: ch.title, state, done: dn, total: ch.missions.length };
    });
    node.querySelector('.citymap-holder')!.innerHTML = cityMapHtml(stops, camp);
    const goto = (id: string) => node.querySelector(`#chap-${id}`)?.scrollIntoView({ behavior: this.fxOn() ? 'smooth' : 'auto', block: 'start' });
    node.querySelector('.citymap-holder')!.addEventListener('click', (e) => {
      const id = (e.target as Element).closest<SVGGElement>('[data-goto]')?.dataset.goto;
      if (id) goto(id);
    });
    node.querySelector('.citymap-holder')!.addEventListener('keydown', (e) => {
      const ke = e as KeyboardEvent;
      const id = (ke.target as Element).closest<SVGGElement>('[data-goto]')?.dataset.goto;
      if (id && (ke.key === 'Enter' || ke.key === ' ')) {
        ke.preventDefault();
        goto(id);
      }
    });

    const list = node.querySelector('.chapters')!;
    for (const ch of chaptersOf(camp)) {
      const doneCount = ch.missions.filter((m) => s.completed.includes(m.id)).length;
      const art = el(html`
        <article class="chapter" id="chap-${ch.id}">
          <div class="ch-head">
            <span class="ch-code">${ch.code}</span>
            <div>
              <h2>${ch.title}</h2>
              <p>${ch.subtitle}</p>
            </div>
            <span class="ch-count">${doneCount}/${ch.missions.length}</span>
          </div>
          ${s.orient?.choice && FOCUS[s.orient.choice].includes(ch.id) ? `<p class="ch-focus">★ Centrale per il percorso ${TRACKS.find((t) => t.id === s.orient.choice)!.name}</p>` : ''}
          ${(() => {
            const g = blockedByTest(s, ch.missions[0].id);
            return g ? `<p class="ch-gate">🔒 Si apre quando chiudi il capitolo ${CHAPTERS.find((c) => c.id === g)!.code}: ${this.gateText(g)}</p>` : '';
          })()}
          ${THEORY[ch.id] ? `<button class="ch-theory" data-theory="${ch.id}"><span class="cht-ico">${ICONS.book}</span><span><b>Teoria del capitolo</b><small>Dal Manuale del Runner, da leggere prima della verifica</small></span><span class="cht-go">${ICONS.chevron}</span></button>` : ''}
          <ol class="missions"></ol>
          ${this.canSkip(ch) ? `<button class="ch-test skip" data-chtest="${ch.id}"><span class="ct-stars">⇥</span><span class="ct-name">Hai già queste basi</span><span class="ct-state">supera il capitolo con la verifica</span></button>` : ''}
          ${doneCount === ch.missions.length ? this.chapterTestButton(ch.id) + (GENERATORS[ch.id]?.length ? this.bossButton(ch.id) : '') + `<button class="ch-debrief" data-debrief="${ch.id}">Debriefing del capitolo ▸</button>` : ''}
        </article>`);
      const ol = art.querySelector('ol')!;
      ch.missions.forEach((m, i) => {
        const done = s.completed.includes(m.id);
        const open = isUnlocked(s, m.id);
        const state = done ? 'done' : open ? 'open' : 'locked';
        const icon = done ? ICONS.check : open ? ICONS.play : ICONS.lock;
        const li = el(html`
          <li>
            <button class="mbtn ${state}" ${open ? '' : 'disabled'} data-mission="${m.id}">
              <span class="m-icon">${icon}</span>
              <span class="m-body">
                <span class="m-title"><span class="m-num">${ch.code}.${i + 1}</span> ${m.title}</span>
                <span class="m-tag">${inline(m.tagline)}</span>
              </span>
              <span class="m-xp">${m.xp} XP</span>
            </button>
          </li>`);
        ol.appendChild(li);
      });
      list.appendChild(art);
    }
    for (const p of PLANNED_BY[camp]) {
      list.appendChild(
        el(html`
          <article class="chapter planned">
            <div class="ch-head">
              <span class="ch-code">${p.code}</span>
              <div>
                <h2>${p.title}</h2>
                <p>${p.subtitle}</p>
              </div>
              <span class="ch-soon">In arrivo</span>
            </div>
            <details>
              <summary>Argomenti</summary>
              <ul>${p.topics.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>
            </details>
          </article>`),
      );
    }

    node.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-act],[data-mission],[data-debrief],[data-chtest],[data-boss],[data-theory]');
      if (!t) return;
      if (t.dataset.chtest) return this.showChapterTest(t.dataset.chtest);
      if (t.dataset.boss) return this.startBoss(t.dataset.boss);
      if (t.dataset.theory) return openManual(undefined, t.dataset.theory);
      if (t.dataset.debrief) this.showDebrief(t.dataset.debrief);
      else if (t.dataset.mission) this.showMission(t.dataset.mission);
      else if (t.dataset.act === 'codex') this.showCodex();
      else if (t.dataset.act === 'train') this.showTraining();
      else if (t.dataset.act === 'sandbox') this.showSandbox();
      else if (t.dataset.act === 'ops') this.showOps();
      else if (t.dataset.act === 'manual') openManual();
      else if (t.dataset.act === 'games') this.showGames();
      else if (t.dataset.act === 'memory') this.showMemory();
      else if (t.dataset.act === 'campaigns') this.showCampaigns();
      else if (t.dataset.act === 'exams') this.showExams();
      else if (t.dataset.act === 'skills') this.showSkills();
      else if (t.dataset.act === 'career') this.showCareer();
      else if (t.dataset.act === 'orient') this.showOrientation();
      else if (t.dataset.act === 'mentor') this.showMentor();
      else if (t.dataset.act === 'settings') this.showSettings();
      else if (t.dataset.act === 'contracts') this.showContracts();
      else if (t.dataset.act === 'shop') this.showShop();
      else if (t.dataset.act === 'title') this.showTitle();
      else if (t.dataset.act === 'tip') {
        const n = randomTip();
        t.querySelector('.tip-k')!.textContent = `Trucco del mestiere · ${n.area}`;
        t.querySelector('.tip-t')!.innerHTML = inline(n.text);
      }
    });
    this.mount('map', node);
  }

  // ------------------------------------------------------------- missione

  // ------------------------------------------------------------- operazioni

  private showOps(): void {
    this.op = null;
    const cards = OPERATIONS.map((op) => {
      const done = this.save.ops.includes(op.id);
      const open = this.save.completed.includes(op.requires);
      const req = findMission(op.requires);
      const state = done ? 'done' : open ? 'open' : 'locked';
      return html`
        <button class="opcard ${state}" data-op="${op.id}" ${open ? '' : 'disabled'}>
          <span class="op-top">
            <span class="op-code">${op.code}</span>
            <span class="op-kind ${op.kind}">${op.kind === 'audit' ? 'Audit' : op.kind === 'scena' ? 'Scena' : 'Incident response'}</span>
            <span class="op-xp">${op.kind === 'scena' && open ? `${this.save.best[`scene:${op.id}`] ?? 0}/${this.sceneOpen(op).length} indizi` : done ? '✔ completata' : `${op.xp} XP`}</span>
          </span>
          <span class="op-title">${op.title}</span>
          <span class="op-client">Cliente: ${op.client}</span>
          ${open ? '' : `<span class="op-lock">🔒 Completa la missione ${req ? `${req.chapter.code}.${req.index + 1} "${req.mission.title}"` : ''} per sbloccarla</span>`}
        </button>`;
    }).join('');
    const node = this.page(
      'ops',
      'Operazioni',
      '// contratti sul campo',
      html`
        <div class="prose"><p>Contratti veri, senza guida passo passo. Ti colleghi ai server del cliente con <code>ssh</code>, indaghi con i comandi che conosci e segnali ogni problema con <code>report</code>. Altri contratti si sbloccano man mano che completi i capitoli.</p><p>Le <b>scene del crimine</b> crescono con te: si aprono presto e, rigiocate dopo i capitoli successivi, rivelano indizi nuovi.</p></div>
        <div class="oplist">${cards}</div>`,
    );
    node.addEventListener('click', (e) => {
      const id = (e.target as HTMLElement).closest<HTMLElement>('[data-op]')?.dataset.op;
      if (id) this.showOperation(id);
    });
  }

  private showOperation(id: string): void {
    const op = OPERATIONS.find((o) => o.id === id);
    if (!op || !this.save.completed.includes(op.requires)) return;
    this.run = null;
    const shell = buildWorld(this.save.handle!, () => this.opHint(true));
    op.setup(shell);
    const term = new TerminalView(shell, (ev) => this.onOpEvents(ev));
    this.op = { op, found: new Set(), hints: {}, term, minimized: false, log: [], ...(op.scene ? { stage: 'hyp' as const, evidence: [] } : {}) };
    term.system(`── ${op.code} · ${op.title.toUpperCase()} ──`, 'banner');
    term.system(`Cliente: ${op.client}. Ricorda: solo dentro lo scope.`, 'info');
    const node = el(html`
      <div class="screen mission mode-task operation">
        <header class="topbar">
          <button class="iconbtn" data-act="back" aria-label="Torna alle operazioni">${ICONS.back}</button>
          <div class="tb-title">
            <div class="tb-kicker">${op.code} · ${op.kind === 'audit' ? 'AUDIT' : op.kind === 'scena' ? 'SCENA DEL CRIMINE' : 'INCIDENT RESPONSE'}</div>
            <h1 class="tb-name">${op.title}</h1>
          </div>
          <div class="tb-xp">${op.kind === 'scena' ? `${this.sceneOpen(op).length} indizi aperti` : this.save.ops.includes(op.id) ? 'REPLAY' : `+${op.xp} XP`}</div>
        </header>
        <div class="stepbar"><span></span></div>
        <section class="lesson"></section>
        <section class="term-area"></section>
      </div>`);
    node.querySelector('.term-area')!.appendChild(term.el);
    node.querySelector('[data-act="back"]')!.addEventListener('click', () => this.showOps());
    this.addManualButton(node);
    this.mount('operation', node);
    this.renderOp();
  }

  /** Indizi della scena già raggiungibili con ciò che il corso ha spiegato. */
  private sceneOpen(op: Operation): Operation['findings'] {
    return op.findings.filter((f) => !f.after || this.save.completed.includes(f.after));
  }

  private renderOp(scrollToEnd = false): void {
    const o = this.op;
    const screen = this.root.querySelector<HTMLElement>('.screen.operation');
    if (!o || !screen) return;
    if (o.op.scene) return this.renderScene(scrollToEnd);
    const total = o.op.findings.length;
    screen.querySelector<HTMLElement>('.stepbar span')!.style.width = `${(o.found.size / total) * 100}%`;
    screen.classList.toggle('minimized', o.minimized);
    const panel = screen.querySelector<HTMLElement>('.lesson')!;
    const items = o.op.findings
      .map((f, i) => {
        const ok = o.found.has(f.id);
        const shown = f.hints.slice(0, o.hints[f.id] ?? 0);
        return html`
          <li class="finding ${ok ? 'ok' : ''}">
            <span class="f-mark">${ok ? '✔' : i + 1}</span>
            <div class="f-body">
              <div class="f-title">${inline(f.title)}</div>
              ${ok ? `<div class="f-explain">${renderMarkup(f.explain)}</div>` : ''}
              ${!ok && shown.length ? `<ol class="hints">${shown.map((h) => `<li>${inline(h)}</li>`).join('')}</ol>` : ''}
            </div>
          </li>`;
      })
      .join('');
    panel.innerHTML = html`
      <div class="step-head">
        <span class="step-kind k-task">Contratto</span>
        <span class="step-num">${o.found.size}/${total} problemi</span>
        <button class="iconbtn small" data-act="minimize" aria-label="Riduci pannello">${o.minimized ? '▾' : '▴'}</button>
      </div>
      <div class="op-brief">
        ${renderMarkup(o.op.brief)}
        <div class="objective">
          <span class="o-label">Scope autorizzato</span>
          ${o.op.scope.map((sc) => `<span class="o-text">${inline(sc)}</span>`).join('')}
        </div>
      </div>
      <h3 class="op-h">Da segnalare con <code>report</code></h3>
      <ol class="findings">${items}</ol>
      <div class="step-actions">
        <button class="ghost" data-act="hint">Suggerimento</button>
        <button class="ghost" data-act="terminal">Vai al terminale ⌨</button>
      </div>`;
    panel.onclick = (e) => {
      const act = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
      if (act === 'hint') {
        this.opHint(false);
        o.log.push({ l: '', d: o.term.shell.cwd, s: o.found.size, k: 'h' });
        this.renderOp(true);
      } else if (act === 'terminal') {
        o.minimized = true;
        this.renderOp();
        o.term.focus();
      } else if (act === 'minimize') {
        o.minimized = !o.minimized;
        this.renderOp();
      }
    };
    if (scrollToEnd) panel.scrollTo({ top: panel.scrollHeight, behavior: 'smooth' });
  }

  /** Pannello della scena del crimine: ipotesi, indizi, registro delle prove, conclusioni, timeline. */
  private renderScene(scrollToEnd = false): void {
    const o = this.op!;
    const sc = o.op.scene!;
    const screen = this.root.querySelector<HTMLElement>('.screen.operation')!;
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    const open = this.sceneOpen(o.op);
    const locked = o.op.findings.filter((f) => !open.includes(f));
    const found = open.filter((f) => o.found.has(f.id)).length;
    screen.querySelector<HTMLElement>('.stepbar span')!.style.width = `${(found / Math.max(1, open.length)) * 100}%`;
    screen.classList.toggle('minimized', o.minimized);
    const panel = screen.querySelector<HTMLElement>('.lesson')!;
    const head = html`
      <div class="step-head">
        <span class="step-kind k-task">Indagine</span>
        <span class="step-num">${found}/${open.length} indizi</span>
        <button class="iconbtn small" data-act="minimize" aria-label="Riduci pannello">${o.minimized ? '▾' : '▴'}</button>
      </div>`;
    const timed = o.op.findings.filter((f) => o.found.has(f.id) && f.time).sort((a, b) => a.time!.localeCompare(b.time!));
    let body = '';
    if (o.stage === 'hyp') {
      body = html`
        <div class="op-brief">${renderMarkup(o.op.brief)}</div>
        <h3 class="op-h">Prima di guardare: cosa pensi che sia successo?</h3>
        <p class="small">Scegli un'ipotesi. Non vale punti: alla fine la confronterai con quello che le prove dicono. Cambiare idea davanti alle prove è il mestiere.</p>
        <div class="why-opts">${sc.hypotheses.map((h, i) => `<button class="opt" data-hyp="${i}">${esc(h)}</button>`).join('')}</div>`;
    } else if (o.stage === 'investigate') {
      const items = open
        .map((f, i) => {
          const ok = o.found.has(f.id);
          const shown = f.hints.slice(0, o.hints[f.id] ?? 0);
          return html`
            <li class="finding ${ok ? 'ok' : ''}">
              <span class="f-mark">${ok ? '✔' : i + 1}</span>
              <div class="f-body">
                <div class="f-title">${inline(f.title)}</div>
                ${ok ? `<div class="f-explain">${renderMarkup(f.explain)}</div>` : ''}
                ${!ok && shown.length ? `<ol class="hints">${shown.map((h) => `<li>${inline(h)}</li>`).join('')}</ol>` : ''}
              </div>
            </li>`;
        })
        .join('');
      const byMission = new Map<string, number>();
      for (const f of locked) byMission.set(f.after!, (byMission.get(f.after!) ?? 0) + 1);
      const lockedHtml = [...byMission.entries()]
        .map(([m, n]) => {
          const fm = findMission(m);
          return `<li>🔒 ${n === 1 ? '1 indizio' : `${n} indizi`} dopo la missione ${fm ? `${fm.chapter.code}.${fm.index + 1} "${esc(fm.mission.title)}"` : m}</li>`;
        })
        .join('');
      body = html`
        <div class="objective">
          <span class="o-label">La tua ipotesi iniziale</span>
          <span class="o-text">${esc(sc.hypotheses[o.hyp ?? 0])}</span>
        </div>
        <div class="objective">
          <span class="o-label">Copia del disco</span>
          ${o.op.scope.map((x) => `<span class="o-text">${inline(x)}</span>`).join('')}
        </div>
        <h3 class="op-h">Indizi da segnalare con <code>report</code></h3>
        <ol class="findings">${items}</ol>
        ${lockedHtml ? `<p class="small">Ancora chiusi, perché servono cose che il corso non ti ha ancora spiegato:</p><ul class="small">${lockedHtml}</ul>` : ''}
        <h3 class="op-h">Registro delle prove</h3>
        ${o.evidence!.length ? `<ul class="small evid">${o.evidence!.map((e) => `<li><code>${esc(e.path.replace(o.term.shell.home + '/', '~/'))}</code><br>sha256 <code>${e.hash.slice(0, 16)}…</code></li>`).join('')}</ul>` : '<p class="small">Vuoto. <code>prova FILE</code> registra un file con la sua impronta.</p>'}
        ${timed.length ? html`<h3 class="op-h">Timeline finora</h3><ul class="small tl">${timed.map((f) => `<li><b>${f.time}</b> ${esc(f.event!)}</li>`).join('')}</ul>` : ''}
        <div class="step-actions">
          <button class="ghost" data-act="hint">Suggerimento</button>
          <button class="ghost" data-act="terminal">Vai al terminale ⌨</button>
        </div>`;
    } else if (o.stage === 'conclude') {
      o.concl ??= { order: sc.conclusions.map((_, i) => i).sort(() => Math.random() - 0.5), pick: null };
      const right = this.bestConclusion();
      const pick = o.concl.pick;
      body = html`
        <h3 class="op-h">Cosa puoi affermare, con le prove che hai?</h3>
        <p class="small">Scegli la conclusione più completa che le tue prove <b>dimostrano</b>. Non di più: in un rapporto, affermare quello che non puoi provare è un errore grave quanto non vedere le cose.</p>
        <div class="why-opts">${o.concl.order
          .map((i) => `<button class="opt ${pick === null ? '' : i === right ? 'right' : i === pick ? 'wrong' : ''}" data-concl="${i}" ${pick === null ? '' : 'disabled'}>${esc(sc.conclusions[i].text)}</button>`)
          .join('')}</div>
        ${
          pick === null
            ? ''
            : html`<div class="${pick === right ? 'success' : 'feedback wrong'}">
                <p>${pick === right ? 'Esatto: è quello che le prove sostengono.' : sc.conclusions[pick].after === null ? 'Le prove dicono il contrario: il file è stato cambiato di notte, con il portatile acceso da remoto.' : this.save.completed.includes(sc.conclusions[pick].after!) ? 'Vero, ma le tue prove dicono di più: c\'è una conclusione più completa.' : 'Troppo: alcune parti non le hai ancora dimostrate con le prove raccolte.'}</p>
                <p>La tua ipotesi iniziale era: <i>${esc(sc.hypotheses[o.hyp ?? 0])}</i>.</p>
              </div>
              <div class="step-actions"><button class="next" data-act="to-tl">${timed.length >= 3 ? 'Ricostruisci la timeline ▸' : 'Consegna il rapporto ▸'}</button></div>`
        }`;
    } else if (o.stage === 'timeline') {
      o.tl ??= { order: timed.map((f) => f.id).sort(() => Math.random() - 0.5), picked: [], ok: null };
      const ev = (id: string) => o.op.findings.find((f) => f.id === id)!;
      body = html`
        <h3 class="op-h">Rimetti in ordine gli eventi</h3>
        <p class="small">Tocca gli eventi dal primo all'ultimo. Gli orari li hai scoperti tu: nei log, nelle date dei file, nella fotografia dei processi.</p>
        <ol class="tl-picked">${o.tl.picked.map((id) => `<li>${esc(ev(id).event!)}</li>`).join('')}</ol>
        ${
          o.tl.ok === null
            ? `<div class="why-opts">${o.tl.order.filter((id) => !o.tl!.picked.includes(id)).map((id) => `<button class="opt" data-tl="${id}">${esc(ev(id).event!)}</button>`).join('')}</div>`
            : html`<div class="${o.tl.ok ? 'success' : 'feedback wrong'}"><p>${o.tl.ok ? 'Timeline corretta.' : 'Non è l\'ordine giusto. Eccolo, con gli orari:'}</p><ul class="tl">${timed.map((f) => `<li><b>${f.time}</b> ${esc(f.event!)}</li>`).join('')}</ul></div>
              <div class="step-actions"><button class="next" data-act="finish">Consegna il rapporto ▸</button></div>`
        }`;
    }
    panel.innerHTML = head + body;
    panel.onclick = (e) => {
      const t = e.target as HTMLElement;
      const act = t.closest<HTMLElement>('[data-act]')?.dataset.act;
      const hyp = t.closest<HTMLElement>('[data-hyp]')?.dataset.hyp;
      const concl = t.closest<HTMLElement>('[data-concl]')?.dataset.concl;
      const tl = t.closest<HTMLElement>('[data-tl]')?.dataset.tl;
      if (hyp !== undefined) {
        o.hyp = Number(hyp);
        o.stage = 'investigate';
        o.term.system(`Ipotesi annotata. La copia è in ~/scena/${o.op.id}: comincia da lì (ls, cat, e "report" per ogni indizio).`, 'info');
        this.renderOp();
      } else if (concl !== undefined && o.concl && o.concl.pick === null) {
        o.concl.pick = Number(concl);
        const ok = o.concl.pick === this.bestConclusion();
        this.learnFrom(['indagine'], ok, 'ragionamento', { error: ok ? undefined : 'risposta' });
        this.renderOp();
      } else if (act === 'to-tl') {
        if (timed.length >= 3) {
          o.stage = 'timeline';
          this.renderOp();
        } else this.finishOp();
      } else if (tl && o.tl && o.tl.ok === null) {
        o.tl.picked.push(tl);
        if (o.tl.picked.length === timed.length) {
          o.tl.ok = o.tl.picked.every((id, i) => id === timed[i].id);
          this.learnFrom(['indagine'], o.tl.ok, 'ragionamento', { error: o.tl.ok ? undefined : 'risposta' });
        }
        this.renderOp();
      } else if (act === 'finish') this.finishOp();
      else if (act === 'hint') {
        this.opHint(false);
        o.log.push({ l: '', d: o.term.shell.cwd, s: o.found.size, k: 'h' });
        this.renderOp(true);
      } else if (act === 'terminal') {
        o.minimized = true;
        this.renderOp();
        o.term.focus();
      } else if (act === 'minimize') {
        o.minimized = !o.minimized;
        this.renderOp();
      }
    };
    if (scrollToEnd) panel.scrollTo({ top: panel.scrollHeight, behavior: 'smooth' });
  }

  /** La conclusione più completa che le missioni completate permettono di dimostrare. */
  private bestConclusion(): number {
    const sc = this.op!.op.scene!;
    let best = -1;
    sc.conclusions.forEach((c, i) => {
      if (c.after && this.save.completed.includes(c.after)) best = i;
    });
    return best;
  }

  /** Il prossimo suggerimento per il primo problema non ancora trovato. */
  private opHint(fromShell: boolean): string | null {
    const o = this.op;
    if (!o) return null;
    const f = (o.op.scene ? this.sceneOpen(o.op) : o.op.findings).find((x) => !o.found.has(x.id));
    if (!f) return null;
    const lvl = o.hints[f.id] ?? 0;
    const h = f.hints[Math.min(lvl, f.hints.length - 1)];
    if (lvl < f.hints.length) o.hints[f.id] = lvl + 1;
    if (fromShell) queueMicrotask(() => this.renderOp());
    return `${f.title}: ${h}`;
  }

  private onOpEvents(events: ShellEvent[]): void {
    const o = this.op;
    if (!o) return;
    let outcome: string | null = null;
    for (const ev of events)
      if (ev.type === 'report') {
        const f = matchFinding(o.op, ev.value);
        outcome = f && !o.found.has(f.id) ? 'pass' : f ? outcome : 'wrong-answer';
      }
    const entry = entryOf(o.term.shell, o.found.size, outcome, events);
    if (entry) o.log.push(entry);
    for (const ev of events) {
      if (ev.type === 'answer') o.term.system('Nelle operazioni i problemi si segnalano con "report", non con "flag".', 'info');
      if (ev.type === 'evidence' && o.evidence) {
        if (!o.evidence.some((e) => e.path === ev.path)) o.evidence.push({ path: ev.path, hash: ev.hash });
        const f = o.op.findings.find((x) => x.evidence && `${o.term.shell.home}/${x.evidence}` === ev.path);
        if (f && !o.found.has(f.id)) this.foundClue(f, true);
        else this.renderOp();
        continue;
      }
      if (ev.type !== 'report') continue;
      const f = matchFinding(o.op, ev.value);
      if (!f) {
        o.term.system('✘ Questo non risulta tra i problemi del contratto. Ricontrolla le prove, o sii più preciso (percorso completo, nome utente, IP).', 'err');
      } else if (o.found.has(f.id)) {
        o.term.system(`Già segnalato: ${f.title}.`, 'info');
      } else this.foundClue(f, false);
    }
  }

  /** Un problema (o un indizio della scena) è stato trovato. */
  private foundClue(f: Operation['findings'][number], viaEvidence: boolean): void {
    const o = this.op!;
    o.found.add(f.id);
    {
      const lastP = o.log.slice(0, -1).map((e) => e.k).lastIndexOf('p');
      const used = o.log.slice(lastP + 1).filter((e) => e.l && !e.e).flatMap((e) => skillsInLine(e.l));
      this.credit(used, `${o.op.scene ? 'indagine' : 'op'}:${o.op.id}`, (o.hints[f.id] ?? 0) > 0);
    }
    const goal = o.op.scene ? this.sceneOpen(o.op).filter((x) => o.found.has(x.id)).length : o.found.size;
    const total = o.op.scene ? this.sceneOpen(o.op).length : o.op.findings.length;
    o.term.system(`✔ ${o.op.scene ? (viaEvidence ? 'PROVA ACQUISITA' : 'INDIZIO CONFERMATO') : 'PROBLEMA CONFERMATO'} (${goal}/${total}): ${f.title}`, 'ok');
    o.minimized = false;
    this.renderOp(true);
    if (goal >= total) {
      if (o.op.scene) {
        o.stage = 'conclude';
        o.term.system('Hai raccolto tutti gli indizi che puoi trovare per ora. Torna al pannello per le conclusioni.', 'info');
        setTimeout(() => this.renderOp(), 600);
      } else setTimeout(() => this.finishOp(), 900);
    }
  }

  private finishOp(): void {
    const o = this.op;
    if (!o) return;
    let first = !this.save.ops.includes(o.op.id);
    let gained = o.op.xp;
    if (o.op.scene) {
      // la scena paga gli indizi nuovi rispetto alla volta migliore; è "completata" con tutti gli indizi
      const key = `scene:${o.op.id}`;
      const before = this.save.best[key] ?? 0;
      const now = o.found.size;
      gained = Math.max(0, now - before) * Math.round(o.op.xp / o.op.findings.length);
      if (now > before) this.save.best[key] = now;
      this.save.xp += gained;
      if (now === o.op.findings.length && first) {
        this.save.ops.push(o.op.id);
        track(this.save, 'op');
      }
      first = gained > 0;
      this.persist();
    } else if (first) {
      this.save.ops.push(o.op.id);
      this.save.xp += o.op.xp;
      track(this.save, 'op');
      this.persist();
    }
    const rank = rankFor(this.save.xp);
    const coach = o.log.some((e) => e.l) ? analyze(o.log, o.op.findings.length, 12) : null;
    const node = el(html`
      <div class="screen complete">
        <div class="panel">
          <div class="kicker">${o.op.code} · rapporto consegnato</div>
          <h2>${o.op.title}</h2>
          ${first ? `<div class="xp-gain">+${gained} XP</div>` : '<div class="xp-gain replay">operazione ripetuta</div>'}
          <div class="rank-now">Rango: <b>${rank.name}</b> · ${this.save.xp} XP</div>
          <div class="step-body">${renderMarkup(o.op.debrief)}</div>
          ${coach ? `<h3>Il parere di Rook sul tuo lavoro</h3>${this.statsHtml(coach)}<div class="coach">${this.coachHtml(coach, 4)}</div>` : ''}
          <div class="step-actions">
            <button class="ghost" data-act="map">Mappa</button>
            <button class="next" data-act="ops">Operazioni ▸</button>
          </div>
        </div>
      </div>`);
    node.addEventListener('click', (e) => {
      const act = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
      if (act === 'map') this.showMap();
      if (act === 'ops') this.showOps();
    });
    this.op = null;
    this.fillCoachCode(node);
    this.mount('op-done', node);
  }

  // ------------------------------------------------------------- terminale libero

  private showSandbox(): void {
    this.run = null;
    const shell = this.ensureShell();
    const term = this.term!;
    // il terminale libero è sempre il deck: le console di Windows delle missioni si chiudono
    resetConsole(shell);
    term.updatePrompt();
    term.system('── TERMINALE LIBERO · nessuna missione attiva ──', 'banner');
    term.system('Sperimenta quello che vuoi. Idee: cat palestra/LEGGIMI.txt · help · man COMANDO', 'info');
    const node = el(html`
      <div class="screen mission sandbox">
        <header class="topbar">
          <button class="iconbtn" data-act="map" aria-label="Torna alla mappa">${ICONS.back}</button>
          <div class="tb-title">
            <div class="tb-kicker">Deck · ${shell.user}@${shell.host}</div>
            <h1 class="tb-name">Terminale libero</h1>
          </div>
        </header>
        <section class="term-area"></section>
      </div>`);
    node.querySelector('.term-area')!.appendChild(term.el);
    node.querySelector('[data-act="map"]')!.addEventListener('click', () => this.showMap());
    this.addManualButton(node);
    this.mount('sandbox', node);
    if (finePointer()) term.focus();
  }

  /** missioni per cui il ripasso lampo è già stato proposto in questa sessione */
  private warmed = new Set<string>();

  /**
   * Ripasso lampo: tre domande sulle missioni già fatte, prima di iniziarne una nuova.
   * Richiamare alla mente le cose vecchie proprio mentre se ne imparano di nuove è ciò che le fissa.
   */
  private warmupItems(): RunItem[] {
    const s = this.save;
    const day = today();
    const cards = buildCards(s.completed, s.known);
    const due = cards.filter((c) => s.srs[c.id] && s.srs[c.id][1] <= day).sort(() => Math.random() - 0.5);
    const seen = cards.filter((c) => s.srs[c.id] && s.srs[c.id][1] > day).sort((a, b) => s.srs[a.id][0] - s.srs[b.id][0]);
    const fresh = cards.filter((c) => !s.srs[c.id]).sort(() => Math.random() - 0.5);
    const picked = [...due, ...fresh, ...seen].slice(0, 2);
    const items: RunItem[] = picked.map((card) => ({ card, tag: `Ripasso · ${card.deck}`, box: s.srs[card.id]?.[0] ?? 0, isNew: !s.srs[card.id], early: !!s.srs[card.id] && s.srs[card.id][1] > day }));
    const quizzes: { q: QuizStep; title: string }[] = [];
    for (const m of allMissions()) if (s.completed.includes(m.id)) for (const st of m.steps) if (st.kind === 'quiz') quizzes.push({ q: st, title: m.title });
    for (const { q, title } of quizzes.sort(() => Math.random() - 0.5).slice(0, 3 - items.length))
      items.push({ quiz: { question: q.question, options: q.options, correct: q.correct, explain: q.explain }, tag: `Ripasso · ${title}`, box: 0, isNew: false, early: false });
    return items.sort(() => Math.random() - 0.5);
  }

  private showWarmup(id: string): void {
    const found = findMission(id)!;
    const items = this.warmupItems();
    this.warmed.add(id);
    if (items.length < 2) return this.showMission(id);
    const node = this.page(
      'warmup',
      'Ripasso lampo',
      `// prima di ${found.mission.title}`,
      html`<p class="small warm-note">Tre domande veloci sulle missioni già fatte: un minuto che vale più di una rilettura. <button class="linkbtn" data-w="skip">Salta</button></p><div class="train warm-run"></div>`,
    );
    const box = node.querySelector<HTMLElement>('.warm-run')!;
    node.querySelector('[data-w="skip"]')!.addEventListener('click', () => this.showMission(id));
    runItems(
      box,
      { save: this.save, persist: () => this.persist() },
      items,
      (res) => {
        box.innerHTML = html`
          <div class="train-end">
            <p><strong>${res.firstTry}/${res.total}</strong> al primo colpo${res.firstTry === res.total ? '. Memoria in forma.' : '. Quelle sbagliate le ritroverai in Memoria.'}</p>
            <div class="step-actions"><button class="next" data-w="go">Inizia la missione ▸</button></div>
          </div>`;
        box.querySelector('[data-w="go"]')!.addEventListener('click', () => this.showMission(id));
      },
      { maxRetry: 1, alternative: this.alternativeFor() },
    );
  }

  private showMission(id: string): void {
    const found = findMission(id);
    if (!found || !isUnlocked(this.save, id)) return;
    // giocare una missione porta nella sua campagna: la mappa riprenderà da lì
    const missionCamp = campaignOf(found.chapter.id);
    if (this.save.campaign !== missionCamp) {
      this.save.campaign = missionCamp;
      this.persist();
    }
    if (this.save.warmup && !this.warmed.has(id) && !this.save.completed.includes(id) && !(this.save.progress[id] > 0) && this.save.completed.length >= 2) return this.showWarmup(id);
    const shell = this.ensureShell();
    const term = this.term!;
    const replay = this.save.completed.includes(id);
    const saved = replay ? 0 : this.save.progress[id] ?? 0;
    const step = Math.min(saved, found.mission.steps.length - 1);
    this.run = {
      chapter: found.chapter,
      mission: found.mission,
      index: found.index,
      step,
      reached: replay ? found.mission.steps.length : step,
      done: false,
      hintLevel: 0,
      tries: 0,
      hintArmed: false,
      hintNote: false,
      quizPicked: null,
      minimized: false,
      glByStep: new Map(),
    };

    // il diario dei comandi riparte quando la missione ricomincia da capo
    if (step === 0 || !this.save.logs[id]) this.save.logs[id] = [];

    // ogni missione parte dalla home; una missione ripresa a metà riparte dalla cartella in cui si era
    // lo stesso vale per i collegamenti remoti (ssh, pwsh) aperti nei passi precedenti: si riaprono
    const at = (loadDeck() as { at?: { mission: string; cwd: string; sess?: string[] } } | null)?.at;
    const mine = step > 0 && at?.mission === id ? at : null;
    resetConsole(shell);
    // supporto IT: la console si apre già sul PC Windows della missione
    const pc = found.mission.pc ? openWinConsole(shell, found.mission.pc, found.mission.console, step === 0) : null;
    const resumeDir = mine && mine.cwd && shell.fs.get(mine.cwd)?.type === 'dir' ? mine.cwd : null;
    if (!pc) shell.cwd = resumeDir ?? shell.home;
    this.sessCmds = [];
    this.sessSig = [shell.remoteDepth, shell.ps];
    const reopened: string[] = [];
    for (const line of mine?.sess ?? []) {
      shell.run(line);
      const sig: [number, boolean] = [shell.remoteDepth, shell.ps];
      if (sig[0] > this.sessSig[0] || (sig[1] && !this.sessSig[1])) reopened.push(line);
      this.sessSig = sig;
    }
    this.sessCmds = reopened;
    term.updatePrompt();
    term.system(`── MISSIONE ${found.chapter.code}.${found.index + 1} · ${found.mission.title.toUpperCase()} ──`, 'banner');
    if (pc) term.system(`Assistenza remota su ${found.mission.pc} · ${found.mission.console === 'cmd' ? 'prompt dei comandi' : 'PowerShell'}. Scrivi help per l'elenco dei comandi.`, 'info');
    if (reopened.length) term.system(`Riprendi da dove eri: ho riaperto il collegamento (${reopened.join(' → ')}).`, 'info');
    else if (resumeDir) term.system(`Riprendi da dove eri: sei nella cartella ${shell.promptPath()}.`, 'info');

    const node = el(html`
      <div class="screen mission">
        <header class="topbar">
          <button class="iconbtn" data-act="map" aria-label="Torna alla mappa">${ICONS.back}</button>
          <div class="tb-title">
            <div class="tb-kicker">Capitolo ${found.chapter.code} · Missione ${found.index + 1}</div>
            <h1 class="tb-name">${found.mission.title}</h1>
          </div>
          <div class="tb-xp">${replay ? 'REPLAY' : `+${found.mission.xp} XP`}</div>
        </header>
        <div class="stepbar"><span></span></div>
        <section class="lesson" aria-live="polite"></section>
        <section class="term-area"></section>
      </div>`);
    node.querySelector('.term-area')!.appendChild(term.el);
    node.querySelector('[data-act="map"]')!.addEventListener('click', () => this.showMap());
    this.addManualButton(node);
    this.mount('mission', node);
    this.renderStep();
  }

  private currentStep(): Step | undefined {
    return this.run ? this.run.mission.steps[this.run.step] : undefined;
  }

  private stepIsDone(): boolean {
    const r = this.run!;
    return r.mission.steps[r.step].kind === 'lesson' || r.done || r.step < r.reached;
  }

  private renderStep(scrollToEnd = false): void {
    const r = this.run;
    if (!r) return;
    const screen = this.root.querySelector<HTMLElement>('.screen.mission');
    if (!screen) return;
    const step = r.mission.steps[r.step];
    const total = r.mission.steps.length;
    const done = this.stepIsDone();
    const panel = screen.querySelector<HTMLElement>('.lesson')!;
    screen.querySelector<HTMLElement>('.stepbar span')!.style.width = `${((r.step + (done ? 1 : 0)) / total) * 100}%`;
    screen.classList.toggle('mode-task', step.kind === 'task');
    screen.classList.toggle('mode-read', step.kind !== 'task');
    screen.classList.toggle('minimized', r.minimized && step.kind === 'task' && !done);

    const kindLabel = step.kind === 'lesson' ? 'Lezione' : step.kind === 'quiz' ? 'Domanda' : 'Esercizio';
    let body = '';
    let actions = '';

    if (step.kind === 'lesson') {
      body = renderMarkup(expandLive(step.body, this.save.handle ?? 'runner'));
      const refs = commandsInMarkup(step.body).filter((c) => MANPAGES[c]?.description?.length && c !== 'assign' && c !== 'script');
      if (refs.length) body += `<div class="refs">📖 Schede complete:${refs.map((c) => `<button class="chip" data-ref="${c}">${c}</button>`).join('')}</div>`;
      body += theoryForStep(r.mission.id, r.step).map((x) => inlineTheoryHtml(x.chId, x.idx)).join('');
      body += prepsHtml(step.preps);
      actions = `<button class="next" data-act="next">Avanti ▸</button>`;
    } else if (step.kind === 'task') {
      const hints = step.hints.slice(0, r.hintLevel);
      const gate = this.hintGateFor(step);
      const policyNote = POLICY_NOTE[hintPolicy(r.chapter.id)];
      body = html`
        ${renderMarkup(step.body)}
        <div class="objective ${done ? 'complete' : ''}">
          <span class="o-label">${done ? 'Completato' : 'Obiettivo'}</span>
          <span class="o-text">${inline(step.objective)}</span>
        </div>
        ${hints.length && !done
          ? `<ol class="hints">${hints.map((h) => `<li>${inline(h)}</li>`).join('')}</ol>`
          : ''}
        ${!done && r.hintArmed && !hints.length ? `<p class="hint-gate">${CONFIRM_TEXT}</p>` : ''}
        ${!done && gate.reason && r.hintNote ? `<p class="hint-gate">${gate.reason}</p>` : ''}
        ${!done && policyNote && r.mission.steps.find((x) => x.kind === 'task') === step ? `<p class="small hint-policy">💡 ${policyNote}</p>` : ''}
        ${done ? `<div class="success">${renderMarkup(step.success)}</div>` : ''}`;
      actions = done
        ? `<button class="next" data-act="next">Avanti ▸</button>`
        : `<button class="ghost ${gate.ok ? '' : 'locked'}" data-act="hint" ${r.hintLevel >= step.hints.length ? 'disabled' : ''}>
             ${gate.ok ? '' : '🔒 '}Suggerimento ${Math.min(r.hintLevel + 1, step.hints.length)}/${step.hints.length}</button>
           <button class="ghost" data-act="terminal">Vai al terminale ⌨</button>`;
    } else {
      const picked = done && r.quizPicked === null ? step.correct : r.quizPicked;
      const answered = picked === step.correct;
      body = html`
        <div class="question">${renderMarkup(step.question)}</div>
        <div class="options">
          ${step.options
            .map((o, i) => {
              const cls = picked === i ? (i === step.correct ? 'right' : 'wrong') : '';
              return `<button class="opt ${cls}" data-opt="${i}" ${answered ? 'disabled' : ''}>
                <span class="opt-key">${'ABCD'[i]}</span><span>${inline(o)}</span></button>`;
            })
            .join('')}
        </div>
        ${picked !== null && !answered ? `<div class="feedback wrong">Non è questa. Rileggi con calma e riprova.</div>` : ''}
        ${answered ? `<div class="success">${renderMarkup(step.explain)}</div>` : ''}`;
      actions = answered ? `<button class="next" data-act="next">Avanti ▸</button>` : '';
    }

    panel.innerHTML = html`
      <div class="step-head">
        <span class="step-kind k-${step.kind}">${kindLabel}</span>
        <span class="step-num">${r.step + 1}/${total}</span>
        ${step.kind === 'task' && !done
          ? `<button class="iconbtn small" data-act="minimize" aria-label="Riduci pannello">${r.minimized ? '▾' : '▴'}</button>`
          : ''}
      </div>
      <h2 class="step-title">${step.title}</h2>
      <div class="step-body">${body}</div>
      <div class="step-actions">
        ${r.step > 0 ? `<button class="ghost" data-act="prev" aria-label="Passo precedente">◂</button>` : ''}
        ${actions}
      </div>`;
    panel.classList.toggle('step-new', this.lastStepKey !== `${r.mission.id}:${r.step}`);
    this.lastStepKey = `${r.mission.id}:${r.step}`;
    if (step.kind === 'task' && !done) this.hideTaskCommands(panel.querySelector('.step-body')!, r.mission.id, r.step);
    {
      // glossario: ogni termine evidenziato solo la prima volta che compare nella missione
      const before = new Set<string>();
      for (const [k, set] of r.glByStep) if (k < r.step) set.forEach((t) => before.add(t));
      const seen = new Set(before);
      annotateGlossary(panel.querySelector<HTMLElement>('.step-body')!, seen);
      if (step.kind === 'lesson') linkCommands(panel.querySelector<HTMLElement>('.step-body')!);
      r.glByStep.set(r.step, new Set([...seen].filter((t) => !before.has(t))));
    }

    panel.onclick = (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-act],[data-opt],[data-ref],[data-theory]');
      if (!t) return;
      if (t.dataset.ref) return openManual(t.dataset.ref);
      if (t.dataset.theory) return openManual(undefined, t.dataset.theory);
      if (t.dataset.opt !== undefined) return this.pickOption(Number(t.dataset.opt));
      switch (t.dataset.act) {
        case 'next':
          return this.advance();
        case 'prev':
          return this.goTo(r.step - 1);
        case 'hint':
          return this.showHint();
        case 'terminal':
          r.minimized = true;
          this.renderStep();
          this.term?.focus();
          return;
        case 'minimize':
          r.minimized = !r.minimized;
          return this.renderStep();
      }
    };

    if (scrollToEnd) panel.scrollTo({ top: panel.scrollHeight, behavior: 'smooth' });
    else panel.scrollTop = 0;
    if (step.kind === 'task' && !done && finePointer()) this.term?.focus();
    // se il lavoro richiesto risulta già fatto (anche prima di arrivare qui), l'obiettivo è completato
    if (step.kind === 'task' && !done && this.shell && stateOk(step, this.shell))
      queueMicrotask(() => {
        if (this.run !== r || r.step !== this.run.mission.steps.indexOf(step) || this.stepIsDone()) return;
        this.term?.system('✔ OBIETTIVO GIÀ COMPLETATO', 'ok');
        this.markDone();
      });
  }

  private goTo(i: number): void {
    const r = this.run!;
    r.step = Math.max(0, Math.min(i, r.mission.steps.length - 1));
    r.done = false;
    r.hintLevel = 0;
    r.tries = 0;
    r.hintArmed = false;
    r.hintNote = false;
    r.quizPicked = null;
    r.minimized = false;
    this.renderStep();
  }

  private advance(): void {
    const r = this.run!;
    if (!this.stepIsDone()) return;
    play('step');
    if (r.step + 1 >= r.mission.steps.length) return this.finishMission();
    const next = r.step + 1;
    if (next > r.reached) r.reached = next;
    if (!this.save.completed.includes(r.mission.id)) {
      this.save.progress[r.mission.id] = r.reached;
      this.persist();
    }
    this.goTo(next);
  }

  private markDone(): void {
    const r = this.run!;
    r.done = true;
    if (this.currentStep()?.kind === 'task') statTrack({ t: 'step-done', mission: r.mission.id, step: r.step });
    if (r.reached <= r.step) r.reached = r.step + 1;
    r.minimized = false;
    this.renderStep(true);
  }

  private pickOption(i: number): void {
    const r = this.run!;
    const step = this.currentStep();
    if (step?.kind !== 'quiz') return;
    const firstTry = r.quizPicked === null;
    r.quizPicked = i;
    if (firstTry) {
      statTrack({ t: 'answer', question: step.question, where: `missione ${r.mission.title}`, ok: i === step.correct });
      const list = skillsInQuiz(step.question, step.options, step.skills);
      if (i === step.correct && list.length) recordUnderstood(this.save.skills, list);
      this.learnFrom(list, i === step.correct, isWhyQuestion(step.question) ? 'ragionamento' : 'quiz', { error: i === step.correct ? undefined : 'risposta' });
    }
    if (i === step.correct) this.markDone();
    else this.renderStep(true);
  }

  private nextHint(): string | null {
    const r = this.run;
    const step = this.currentStep();
    if (!r || step?.kind !== 'task' || this.stepIsDone()) return null;
    const gate = this.hintGateFor(step);
    if (!gate.ok) return gate.reason ?? null;
    if (gate.confirm) {
      r.hintArmed = true;
      queueMicrotask(() => this.renderStep(true));
      return 'Davvero? Rileggi l\'obiettivo e prova ancora: un passo risolto senza suggerimenti rende la competenza "acquisita". Scrivi di nuovo "hint" per vederlo.';
    }
    if (r.hintLevel === 0) this.pushLog(r.mission.id, { l: '', d: this.shell?.cwd ?? '', s: r.step, k: 'h' });
    const h = step.hints[Math.min(r.hintLevel, step.hints.length - 1)];
    if (r.hintLevel < step.hints.length) {
      r.hintLevel++;
      statTrack({ t: 'step-hint', mission: r.mission.id, step: r.step });
      // aggiorna il pannello senza far perdere il focus al terminale
      queueMicrotask(() => this.renderStep(true));
    }
    return h;
  }

  private hintGateFor(step: TaskStep): HintGate {
    const r = this.run!;
    return hintGate(hintPolicy(r.chapter.id), { tries: r.tries, level: r.hintLevel, armed: r.hintArmed, noHints: step.noHints });
  }

  private showHint(): void {
    const r = this.run!;
    const step = this.currentStep();
    if (step?.kind !== 'task') return;
    const gate = this.hintGateFor(step);
    if (!gate.ok) {
      r.hintNote = true;
      return this.renderStep(true);
    }
    if (gate.confirm) {
      r.hintArmed = true;
      return this.renderStep(true);
    }
    r.hintLevel = Math.min(r.hintLevel + 1, step.hints.length);
    this.pushLog(r.mission.id, { l: '', d: this.shell?.cwd ?? '', s: r.step, k: 'h' });
    this.renderStep(true);
  }

  /**
   * Nei compiti sfoca i comandi che il giocatore ha già visto in una lezione o usato
   * con successo: blocchi di codice, codice nel testo e parole-comando negli obiettivi.
   * Si aprono con un tocco, così deve sforzarsi di ricordarli.
   */
  private hideTaskCommands(container: HTMLElement, missionId: string, stepIdx: number): void {
    if (!this.save.hideKnown) return;
    const hideable = new Set([...this.save.known, ...taughtBefore(missionId, stepIdx)]);
    const ok = (cmds: string[]) => cmds.length > 0 && cmds.every((c) => hideable.has(c));
    const makeReveal = (el: HTMLElement) =>
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        el.classList.add('revealed');
      });

    // 1) blocchi di codice
    container.querySelectorAll<HTMLElement>(':scope > pre.code').forEach((pre) => {
      const cmds = pre.textContent!.split('\n').flatMap((l) => commandsInLine(l.replace(/^[$#]\s*/, '')));
      if (!ok(cmds)) return;
      const wrap = document.createElement('div');
      wrap.className = 'spoiler';
      wrap.innerHTML = '<span class="spoiler-label">🔒 Comando già visto: prova a ricordarlo<br><small>tocca per vederlo</small></span>';
      pre.replaceWith(wrap);
      wrap.prepend(pre);
      makeReveal(wrap);
    });

    // 2) codice nel testo (es. "controlla con `ls` che ci sia")
    container.querySelectorAll<HTMLElement>('code').forEach((code) => {
      if (code.closest('pre, .spoiler, .hints, .ispoiler')) return;
      if (!ok(commandsInLine(code.textContent ?? ''))) return;
      code.classList.add('ispoiler');
      makeReveal(code);
    });

    // 3) parole-comando negli obiettivi ("Leggi il file con cat")
    container.querySelectorAll<HTMLElement>('.objective .o-text').forEach((box) => {
      const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n as Text);
      for (const node of nodes) {
        if (node.parentElement?.closest('.ispoiler')) continue;
        const parts = node.data.split(/(\b[a-z][a-z0-9_-]*\b)/);
        if (parts.length < 2 || !parts.some((w) => w && w === w.toLowerCase() && !PROSE_SKIP.has(w) && cmdName(w) && hideable.has(cmdName(w)!))) continue;
        const frag = document.createDocumentFragment();
        for (const part of parts) {
          const c = cmdName(part);
          if (part && /^[a-z]/.test(part) && c && !PROSE_SKIP.has(part) && hideable.has(c)) {
            const sp = document.createElement('span');
            sp.className = 'ispoiler';
            sp.textContent = part;
            makeReveal(sp);
            frag.appendChild(sp);
          } else frag.appendChild(document.createTextNode(part));
        }
        node.replaceWith(frag);
      }
    });
  }

  /** Registra i comandi usati con successo, per sapere quali nascondere. */
  private learnCommands(events: ShellEvent[]): void {
    let changed = false;
    for (const name of new Set(events.filter((e) => e.type === 'command' && e.ok).map((e) => (e as { name: string }).name)))
      if (name && name !== 'assign') {
        track(this.save, 'cmd', 1, name);
        changed = true;
      }
    const known = new Set(this.save.known);
    for (const ev of events) {
      if (ev.type !== 'command' || !ev.ok) continue;
      const name = ev.name === 'assign' ? 'assign' : ev.name;
      if (!known.has(name)) {
        known.add(name);
        changed = true;
      }
    }
    if (events.some((e) => e.type === 'script' && e.ok) && !known.has('script')) {
      known.add('script');
      changed = true;
    }
    if (changed) {
      this.save.known = [...known];
      this.persist();
    }
  }

  /** La home "pulita", per sapere cosa ha modificato il giocatore. */
  private pristineHome(): Vfs {
    if (!this.pristine || this.pristineFor !== this.save.handle) {
      this.pristine = buildWorld(this.save.handle!).localFs;
      this.pristineFor = this.save.handle;
    }
    return this.pristine;
  }

  private deckData(): { home: unknown; deleted: string[]; aliases: Record<string, string>; sys: Record<string, { tree: unknown; deleted: string[] }>; at?: { mission: string; cwd: string; sess: string[] } } | null {
    const sh = this.shell;
    if (!sh) return null;
    const diff = sh.localFs.diffFrom(this.pristineHome(), `/home/${this.save.handle}`);
    const sys: Record<string, { tree: unknown; deleted: string[] }> = {};
    for (const root of SYS_ROOTS) {
      const d = sh.localFs.diffFrom(this.pristineHome(), root);
      if (d.tree || d.deleted.length) sys[root] = d;
    }
    // la cartella di lavoro della missione in corso: serve a riprenderla nello stesso punto
    const remote = sh.remoteDepth > 0 || sh.ps;
    const at =
      this.run && (remote ? this.sessCmds.length > 0 : sh.cwd !== sh.home)
        ? { mission: this.run.mission.id, cwd: remote ? '' : sh.cwd, sess: remote ? [...this.sessCmds] : [] }
        : undefined;
    return { home: diff.tree, deleted: diff.deleted, aliases: sh.userAliases, sys, at };
  }

  /** Aggiunge alla barra in alto il pulsante che apre il Manuale. */
  private addManualButton(node: HTMLElement): void {
    const bar = node.querySelector('.topbar');
    if (!bar) return;
    const b = document.createElement('button');
    b.className = 'iconbtn';
    b.setAttribute('aria-label', 'Apri il manuale');
    b.innerHTML = ICONS.manual;
    b.addEventListener('click', () => openManual());
    bar.appendChild(b);
  }

  /** i comandi che hanno aperto i collegamenti remoti ancora attivi nella missione in corso */
  private sessCmds: string[] = [];
  private sessSig: [number, boolean] = [0, false];

  private trackSessions(): void {
    const sh = this.shell;
    if (!sh) return;
    const sig: [number, boolean] = [sh.remoteDepth, sh.ps];
    const [d0, p0] = this.sessSig;
    if (sig[0] > d0 || (sig[1] && !p0)) {
      const line = sh.history[sh.history.length - 1];
      if (line) this.sessCmds.push(line);
    } else if (sig[0] < d0 || (!sig[1] && p0)) this.sessCmds.pop();
    if (sig[0] === 0 && !sig[1]) this.sessCmds = [];
    this.sessSig = sig;
  }

  private persistDeck(): void {
    const d = this.deckData();
    if (d) saveDeck(d);
  }

  private onShellEvents(events: ShellEvent[]): void {
    const r = this.run;
    const term = this.term!;
    this.trackSessions();
    this.persistDeck();
    this.learnCommands(events);
    if (!r) {
      if (events.some((e) => e.type === 'answer'))
        term.system('Sei nel terminale libero: le flag si inviano durante le missioni.', 'info');
      return;
    }
    const step = this.currentStep();
    const done = this.stepIsDone();
    const outcome = evaluate(done ? undefined : step, events, this.shell!);
    this.logCommand(outcome, events);

    if (outcome === 'pass') {
      term.system('✔ OBIETTIVO COMPLETATO', 'ok');
      this.creditMission(step);
      this.markDone();
    } else if (outcome === 'wrong-answer') {
      term.system('✘ Risposta non corretta. Riprova, oppure scrivi "hint" per un suggerimento.', 'err');
    } else if (outcome === 'no-question') {
      term.system(
        done ? 'Obiettivo già completato: premi "Avanti" nel pannello.' : 'Nessuna domanda aperta: per ora non serve inviare risposte.',
        'info',
      );
    }
  }

  /** Prove di competenza da un passo superato in una missione. */
  private creditMission(step: Step | undefined): void {
    const r = this.run;
    if (!r || step?.kind !== 'task') return;
    const log = this.save.logs[r.mission.id] ?? [];
    const used = log.filter((e) => e.s === r.step && e.l && !e.e).flatMap((e) => skillsInLine(e.l));
    if (step.ex) recordUnderstood(this.save.skills, used);
    this.credit(used, r.mission.id, r.hintLevel > 0);
  }

  /** Registra le competenze usate e festeggia quelle appena acquisite o consolidate. */
  private credit(used: string[], ctx: string, helped: boolean, sec?: number): void {
    if (!used.length) return;
    const promoted = recordSuccess(this.save.skills, used, ctx, helped, today());
    this.learnFrom(used, true, kindOfContext(ctx), { helped, sec });
    if (promoted.length) {
      const names = promoted.map((p) => `${p} (${STATES[stateOf(this.skillCtx(), p)]})`).join(', ');
      this.toast(`★ Competenza: ${names}`);
    }
  }

  /** Consegna un esito al motore di apprendimento e aggiorna l'andamento del giorno. */
  private learnFrom(skills: readonly string[], ok: boolean, kind: ActivityKind, opts: { helped?: boolean; sec?: number; error?: string } = {}): void {
    if (!skills.length) return;
    const day = today();
    recordAttempt(this.save.learn, { skills, ok, kind, day, ...opts });
    const ctx = this.skillCtx();
    const solid = Object.keys(this.save.skills).filter((k) => stateOf(ctx, k) >= 4).length;
    this.save.history = snapshot(this.save.history, day, solid, overallDimensions(this.save.learn).precisione);
    this.persist();
  }

  /** Competenze già insegnate (lezioni viste). */
  private taught(): Set<string> {
    return introduced(this.save.completed, this.save.progress);
  }

  /** Livello consigliato dal motore per una competenza. */
  private levelOf(skill: string): Difficulty {
    return levelFor(this.save.learn[skill], stateOf(this.skillCtx(), skill));
  }

  private skillCtx(): SkillContext {
    return { skills: this.save.skills, intro: introduced(this.save.completed, this.save.progress), srs: this.save.srs, learn: this.save.learn };
  }

  /** Annota nel diario della missione il comando appena eseguito (per l'analisi finale). */
  private logCommand(outcome: string | null, events: ShellEvent[]): void {
    const r = this.run;
    const e = this.shell ? entryOf(this.shell, r?.step ?? 0, outcome, events) : null;
    if (r && e) this.pushLog(r.mission.id, e);
    if (r && e?.e && e.l) this.learnFrom(skillsInLine(e.l), false, 'missione', { error: errorKind(e.e) });
    else if (r && outcome === 'wrong-answer') {
      const used = (this.save.logs[r.mission.id] ?? []).filter((x) => x.s === r.step && x.l && !x.e).flatMap((x) => skillsInLine(x.l));
      this.learnFrom(used, false, 'missione', { error: 'risposta' });
    }
    if (r && e?.l && outcome !== 'pass' && this.currentStep()?.kind === 'task' && !this.stepIsDone()) {
      r.tries++;
      if (!/^\s*(hint|aiuto|help|clear)\b/.test(e.l)) statTrack({ t: 'step-error', mission: r.mission.id, step: r.step });
      // il suggerimento era bloccato in attesa di un tentativo: aggiorna il pulsante
      if (r.tries === 1 || r.tries === NO_HINTS_UNLOCK) queueMicrotask(() => this.renderStep(true));
    }
  }

  private pushLog(id: string, e: LogEntry): void {
    const log = (this.save.logs[id] ??= []);
    log.push(e);
    if (log.length > 400) log.splice(0, log.length - 400);
    this.persist();
  }

  private missionAnalysis(ids: string[]): Analysis | null {
    const log = ids.flatMap((id) => this.save.logs[id] ?? []);
    if (!log.some((e) => e.l)) return null;
    const objectives = ids.reduce((n, id) => n + (findMission(id)?.mission.steps.filter((st) => st.kind === 'task').length ?? 0), 0);
    return analyze(log, objectives);
  }

  /** Il riquadro con i consigli: stessi elementi per la missione e per il capitolo. */
  private coachHtml(a: Analysis, maxTips: number): string {
    const tips = a.tips.slice(0, maxTips);
    const code = (k: string, v: string) => `<div class="cc-row"><span class="cc-k">${k}</span><pre class="cc-code"></pre><template>${v.replace(/</g, '&lt;')}</template></div>`;
    return html`
      ${a.strengths.length ? `<ul class="coach-good">${a.strengths.slice(0, 3).map((x) => `<li>${inline(x.text)}</li>`).join('')}</ul>` : ''}
      ${tips.length
        ? tips
            .map(
              (t) => html`
                <div class="coach-tip">
                  <div class="ct-title">${t.title}${t.count > 1 ? ` <span class="ct-n">×${t.count}</span>` : ''}</div>
                  <p>${inline(t.text)}</p>
                  ${t.yours ? code('TU', t.yours) : ''}${t.better ? code('MEGLIO', t.better) : ''}
                </div>`,
            )
            .join('')
        : '<p class="coach-none">Niente da correggere: hai lavorato in modo pulito.</p>'}`;
  }

  /** Riempie i blocchi di codice dei consigli come testo (mai come HTML). */
  private fillCoachCode(node: HTMLElement): void {
    node.querySelectorAll<HTMLElement>('.cc-row').forEach((row) => {
      const tpl = row.querySelector('template')!;
      row.querySelector('pre')!.textContent = tpl.innerHTML.replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/&gt;/g, '>');
      tpl.remove();
    });
  }

  private statsHtml(a: Analysis): string {
    const st = a.stats;
    const acc = st.commands ? Math.round(((st.commands - st.errors) / st.commands) * 100) : 100;
    return html`
      <div class="coach-stats">
        <div><b>${st.commands}</b><span>comandi</span></div>
        <div><b>${acc}%</b><span>senza errori</span></div>
        <div><b>${st.hints}</b><span>suggerimenti</span></div>
        <div><b>${st.wrong}</b><span>risposte sbagliate</span></div>
      </div>
      ${st.top.length ? `<p class="coach-top">I tuoi comandi più usati: ${st.top.map(([c, n]) => `<code>${c}</code> ${n}`).join(' · ')}</p>` : ''}`;
  }

  private showDebrief(chId: string): void {
    const ch = CHAPTERS.find((c) => c.id === chId);
    if (!ch) return;
    const a = this.missionAnalysis(ch.missions.map((m) => m.id));
    const perMission = ch.missions
      .map((m, i) => {
        const ma = this.missionAnalysis([m.id]);
        if (!ma) return '';
        const acc = ma.stats.commands ? Math.round(((ma.stats.commands - ma.stats.errors) / ma.stats.commands) * 100) : 100;
        return `<li><span>${ch.code}.${i + 1} ${inline(m.title)}</span><span class="dm-n">${ma.stats.commands} cmd · ${acc}% · ${ma.stats.hints} sugg.</span></li>`;
      })
      .join('');
    const body = a
      ? html`
          <div class="prose coach-intro">${renderMarkup(`@nyx: Ho riletto tutto quello che hai scritto in questo capitolo, comando per comando. Non ti giudico per il risultato, quello l'hai portato a casa. Ti dico **come** hai lavorato per arrivarci, e cosa ti farebbe lavorare meglio.`)}</div>
          ${this.statsHtml(a)}
          <h3 class="coach-h">Cosa fai bene e cosa migliorare</h3>
          ${this.coachHtml(a, 6)}
          ${perMission ? `<h3 class="coach-h">Missione per missione</h3><ul class="debrief-missions">${perMission}</ul>` : ''}
          <p class="coach-foot">L'analisi si basa sull'ultima volta che hai giocato ogni missione. Rigiocane una per migliorare il tuo debriefing.</p>`
      : '<p class="empty">Non ci sono ancora comandi registrati per questo capitolo: il debriefing si basa su ciò che scrivi nelle missioni da questa versione in poi. Rigioca una missione per vederlo.</p>';
    const node = this.page('debrief', `Debriefing · ${ch.title}`, `// capitolo ${ch.code}`, body);
    this.fillCoachCode(node);
  }

  private finishMission(): void {
    const r = this.run!;
    play('done');
    const first = !this.save.completed.includes(r.mission.id);
    this.rankBefore = rankFor(this.save.xp).name;
    if (first) {
      this.save.completed.push(r.mission.id);
      this.save.xp += r.mission.xp;
      delete this.save.progress[r.mission.id];
      track(this.save, 'mission');
      this.persist();
    }
    this.showComplete(r.chapter, r.mission, r.index, first);
  }

  private showComplete(ch: Chapter, m: Mission, index: number, first: boolean): void {
    this.run = null;
    const lastOfChapter = index === ch.missions.length - 1;
    const next = nextMissionId(this.save);
    const nextInfo = next ? findMission(next) : null;
    const rank = rankFor(this.save.xp);
    const coach = this.missionAnalysis([m.id]);
    const node = el(html`
      <div class="screen complete">
        <div class="panel">
          <div class="kicker">${lastOfChapter ? `Capitolo ${ch.code} completato` : 'Missione completata'}</div>
          <h2>${m.title}</h2>
          ${first ? `<div class="xp-gain">+${m.xp} XP</div>` : '<div class="xp-gain replay">ripasso completato</div>'}
          ${first && this.rankBefore && this.rankBefore !== rank.name ? `<div class="rank-up"><span>Nuovo rango</span><b>${rank.name}</b></div>` : ''}
          <div class="rank-now">Rango: <b>${rank.name}</b> · ${this.save.xp} XP</div>
          <h3>Cosa hai imparato</h3>
          <dl class="recap">
            ${m.recap.map(([k, v]) => `<div><dt>${inline(k)}</dt><dd>${inline(v)}</dd></div>`).join('')}
          </dl>
          ${coach ? `<h3>Il parere di Nyx sul tuo lavoro</h3><div class="coach">${this.coachHtml(coach, 3)}</div>` : ''}
          ${lastOfChapter ? `<button class="continue chtest-go" data-act="chtest"><span class="c-kicker">Fissa il capitolo ${ch.code}</span><span class="c-title">Verifica di capitolo ▸</span><span class="c-tag">${this.gateText(ch.id)}</span></button>` : ''}
          ${lastOfChapter ? `<button class="continue debrief-go" data-act="debrief"><span class="c-kicker">Fine del capitolo ${ch.code}</span><span class="c-title">Debriefing del capitolo ▸</span><span class="c-tag">L'analisi completa di come hai lavorato: statistiche, abitudini da tenere e da correggere.</span></button>` : ''}
          <div class="step-actions">
            <button class="ghost" data-act="map">Mappa</button>
            ${nextInfo && blockedByTest(this.save, nextInfo.mission.id) ? `<button class="next" data-act="chtest">Verifica del capitolo ${ch.code} ▸</button>` : nextInfo ? `<button class="next" data-act="next">Prossima: ${nextInfo.mission.title} ▸</button>` : ''}
          </div>
        </div>
      </div>`);
    node.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
      if (t?.dataset.act === 'map') this.showMap();
      if (t?.dataset.act === 'next' && nextInfo) this.showMission(nextInfo.mission.id);
      if (t?.dataset.act === 'debrief') this.showDebrief(ch.id);
      if (t?.dataset.act === 'chtest') this.showChapterTest(ch.id);
    });
    this.fillCoachCode(node);
    this.mount('complete', node);
    if (first) this.countUp(node.querySelector('.xp-gain'), m.xp, '+', ' XP');
  }

  // ------------------------------------------------------------- pagine

  private page(screen: string, title: string, kicker: string, content: string): HTMLElement {
    // il sottotitolo è una frase normale, non un'etichetta da terminale
    const sub = kicker.replace(/^\/\/\s*/, '').replace(/^./, (c) => c.toUpperCase());
    const tab = tabOf(screen);
    const back = tab && tab !== 'missioni' ? { studio: 'Studio', pratica: 'Pratica', esami: 'Esami', profilo: 'Profilo' }[tab] : '';
    const node = el(html`
      <div class="screen page">
        <header class="topbar">
          ${isHub(screen) ? '' : `<button class="iconbtn" data-act="map" aria-label="${back ? `Torna a ${back}` : 'Torna alla mappa'}">${ICONS.back}</button>`}
          <div class="tb-title"><h1 class="tb-name">${title}</h1><p class="tb-sub">${sub}</p></div>
        </header>
        <div class="page-body">${content}</div>
      </div>`);
    node.querySelector('[data-act="map"]')?.addEventListener('click', () => (tab && tab !== 'missioni' ? this.showTab(tab) : this.showMap()));
    fixHeadings(node);
    this.mount(screen, node);
    return node;
  }

  // ------------------------------------------------------------- verifica di capitolo

  private chTestId: string | null = null;

  private bossButton(chId: string): string {
    const best = this.save.best[`boss:${chId}`];
    return `<button class="ch-test ${best !== undefined && best >= 4 ? 'ok' : best !== undefined ? 'tried' : 'todo'}" data-boss="${chId}"><span class="ct-stars">⚔</span><span class="ct-name">Sfida finale</span><span class="ct-state">${best === undefined ? 'tutto il capitolo e i precedenti, senza aiuti' : `record ${best} prove`}</span></button>`;
  }

  /** Avvia la sfida finale di un capitolo: le sue sfide e quelle dei capitoli precedenti. */
  private startBoss(chId: string): void {
    const list = chaptersOf(campaignOf(chId));
    const idx = list.findIndex((c) => c.id === chId);
    const chs = list.slice(0, idx + 1).filter((c) => GENERATORS[c.id]?.length).map((c) => c.id);
    this.startSim(chs, 3, false, undefined, undefined, { kind: 'boss', chapter: chId });
  }

  /** Un capitolo di basi si può superare con la verifica se le stesse basi sono già state fatte nell'altra campagna. */
  private canSkip(ch: Chapter): boolean {
    const done = this.save.completed;
    if (!ch.skipIf?.length || chapterComplete(ch, done) || !isUnlocked(this.save, ch.missions[0].id)) return false;
    return ch.skipIf.every((id) => {
      const other = CHAPTERS.find((c) => c.id === id);
      return !!other && chapterComplete(other, done);
    });
  }

  private chapterTestButton(chId: string): string {
    const r = this.save.chTests[chId];
    const st = stars(r);
    const hasPrat = hasPractical(chId);
    const max = hasPrat ? 2 : 1;
    const cleared = chapterCleared(chId, this.save.chTests);
    const label = cleared
      ? `capitolo chiuso · ${r!.best}%`
      : !r
        ? 'obbligatoria per andare avanti'
        : r.passed
          ? `teoria ok · manca la pratica (${practicalCount(chId)} simulazioni)`
          : `record ${r.best}% · soglia ${CHAPTER_TEST.pass}%`;
    return `<button class="ch-test ${cleared ? 'ok' : r ? 'tried' : 'todo'}" data-chtest="${chId}"><span class="ct-stars">${'★'.repeat(st)}${'☆'.repeat(max - st)}</span><span class="ct-name">Verifica di fine capitolo</span><span class="ct-state">${label}</span></button>`;
  }

  /** Cosa serve per chiudere un capitolo, in una riga. */
  private gateText(chId: string): string {
    const n = buildChapterTest(chId, this.save.completed, this.save.known, this.save.srs, today()).length;
    const p = practicalCount(chId);
    return `ripasso di ${n} esercizi (soglia ${CHAPTER_TEST.pass}%)${p ? ` e ${p} simulazioni nel terminale (almeno il ${Math.round(CHAPTER_TEST.pratPass * 100)}% senza suggerimenti)` : ''}.`;
  }

  private showChapterTest(chId: string): void {
    const ch = CHAPTERS.find((c) => c.id === chId);
    if (!ch) return this.showMap();
    this.chTestId = chId;
    const r = this.save.chTests[chId];
    const hasPrat = hasPractical(chId);
    const nPrat = practicalCount(chId);
    const ready = chapterComplete(ch, this.save.completed);
    const items = buildChapterTest(chId, this.save.completed, this.save.known, this.save.srs, today());
    const own = items.filter((i) => !i.tag.startsWith('Ripasso')).length;
    const node = this.page(
      'chtest',
      `Verifica · ${ch.title}`,
      `// capitolo ${ch.code}`,
      html`
        <div class="prose">
          ${renderMarkup(
            `@${({ cyber: 'nyx', eh: 'vex', it: 'teo' } as const)[campaignOf(chId)]}: Finire un capitolo non vuol dire ricordarlo. Prima di passare al prossimo c'è il **ripasso**: ${items.length > own ? `${items.length} esercizi, ${own} sul capitolo e ${items.length - own} sui capitoli precedenti` : `${items.length} esercizi su questo capitolo`}. Domande a scelta, comandi da ricomporre e comandi da scrivere a memoria.\n\nSe sbagli, leggi la spiegazione: la domanda **torna in coda** finché non la sai. Il punteggio conta solo il primo tentativo; la soglia è il **${CHAPTER_TEST.pass}%**.${hasPrat ? `\n\nPoi le **simulazioni**: ${nPrat} esercizi veri nel terminale, con dati sempre nuovi. Valgono quelli risolti **senza suggerimenti**, e ne servono almeno il ${Math.round(CHAPTER_TEST.pratPass * 100)}%. Più vai avanti nel corso, più simulazioni ti aspettano.` : ''}\n\n**Il capitolo successivo si apre solo quando hai superato ${hasPrat ? 'tutte e due le parti' : 'il ripasso'}.** Puoi riprovare quando vuoi: ogni volta gli esercizi cambiano.`,
          )}
        </div>
        <div class="ct-box">
          <div class="ct-row"><span class="ct-k">Ripasso</span><span class="ct-v">${r ? `${r.passed ? '★ superata' : 'non ancora superata'} · record ${r.best}% · ${r.tries} ${r.tries === 1 ? 'tentativo' : 'tentativi'}` : 'mai tentata'}</span></div>
          ${hasPrat ? `<div class="ct-row"><span class="ct-k">Simulazioni</span><span class="ct-v">${r?.prat ? `${pratPassed(r) ? '★ superate' : 'non ancora superate'} · ${r.prat[0]}/${r.prat[1]} senza suggerimenti` : 'mai tentate'}</span></div>` : ''}
          <div class="ct-row"><span class="ct-k">Capitolo</span><span class="ct-v">${chapterCleared(chId, this.save.chTests) ? '★ chiuso: il prossimo è aperto' : 'da chiudere per aprire il prossimo'}</span></div>
        </div>
        ${ready ? '' : this.canSkip(CHAPTERS.find((c) => c.id === chId)!) ? '<p class="small"><b>Hai già fatto queste basi nell\'altro percorso.</b> Se superi la verifica, le missioni del capitolo si considerano fatte (e restano sempre giocabili, per la storia).</p>' : '<p class="small">Non hai ancora completato tutte le missioni di questo capitolo: la verifica contiene anche argomenti che non hai visto.</p>'}
        ${THEORY[chId] ? `<button class="ch-theory" data-ct="theory"><span>📖</span><span><b>Rileggi la teoria del capitolo</b><small>Manuale del Runner: spiegazioni, errori comuni e cosa ricordare</small></span><span>▸</span></button>` : ''}
        <div class="step-actions">
          ${hasPrat ? `<button class="${r?.passed && !pratPassed(r) ? 'next' : 'ghost'}" data-ct="prat">Simulazioni · ${nPrat} nel terminale ▸</button>` : ''}
          <button class="${r?.passed && hasPrat && !pratPassed(r) ? 'ghost' : 'next'}" data-ct="go" ${items.length ? '' : 'disabled'}>${r ? 'Rifai il ripasso ▸' : 'Inizia il ripasso ▸'}</button>
        </div>
        <div class="train ct-run"></div>`,
    );
    node.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-ct]')?.dataset.ct;
      if (a === 'prat') return this.startSim([], 1, false, undefined, chId);
      if (a === 'theory') return openManual(undefined, chId);
      if (a !== 'go') return;
      const box = node.querySelector<HTMLElement>('.ct-run')!;
      node.querySelectorAll<HTMLElement>('.prose, .ct-box, .step-actions, .small, .ch-theory').forEach((x) => x.remove());
      this.screen = 'chtest-run';
      this.root.scrollTop = 0;
      runItems(
        box,
        { save: this.save, persist: () => this.persist() },
        items as RunItem[],
        (res) => {
          const before = rankFor(this.save.xp).name;
          const skipCh = CHAPTERS.find((c) => c.id === chId)!;
          const canSkip = this.canSkip(skipCh);
          const out = recordChapterTest(this.save.chTests, chId, res.firstTry, res.total, today());
          const bonus = out.firstPass ? CHAPTER_TEST.xpPass : 0;
          this.save.xp += bonus;
          if (out.pct >= CHAPTER_TEST.pass) track(this.save, 'chtest', 1, chId);
          {
            const camp = campaignOf(chId);
            if (!this.save.certs?.[camp] && certProgress(camp, this.save.completed, this.save.chTests).ready) {
              issuedCert(this.save, camp);
              setTimeout(() => this.toast('🎓 Percorso completato: il tuo attestato è in Esami → Attestato'), 400);
            }
          }
          // basi già fatte nell'altra campagna e verifica superata: il capitolo si considera fatto
          let skipped = 0;
          if (out.passed && canSkip)
            for (const m of skipCh.missions)
              if (!this.save.completed.includes(m.id)) {
                this.save.completed.push(m.id);
                this.save.xp += m.xp;
                delete this.save.progress[m.id];
                skipped++;
              }
          this.persist();
          this.screen = 'chtest';
          const missed = res.missed
            .map((m) => `<li>${m.pbq ? `${inline(m.pbq.title)} <small>(domanda pratica)</small>` : m.quiz ? inline(m.quiz.question.split('\n')[0]) : inline(m.card!.prompt)}${m.card ? ` → <code>${m.card.answer.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)}</code>` : ''}</li>`)
            .join('');
          box.innerHTML = html`
            <div class="train-end">
              <div class="ex-verdict ${out.passed ? 'ok' : 'ko'}">${out.passed ? 'SUPERATA' : 'DA RIFARE'}</div>
              <h2>${res.firstTry}/${res.total} al primo colpo · ${out.pct}%</h2>
              <div class="xp-gain">+${res.xp + bonus} XP</div>
              <p>${
                out.passed
                  ? out.firstPass
                    ? 'Capitolo fissato. Le carte di Memoria sono state aggiornate: torneranno poco prima che tu le dimentichi.'
                    : 'Superata di nuovo: ogni ripasso allunga la memoria.'
                  : `Soglia ${CHAPTER_TEST.pass}%. Le risposte sbagliate sono qui sotto e torneranno in Memoria nei prossimi giorni. Riprova tra qualche ora: la memoria lavora anche mentre fai altro.`
              }</p>
              ${out.passed ? `<p><b>${chapterCleared(chId, this.save.chTests) ? 'Capitolo chiuso: il prossimo è aperto.' : `Ripasso superato. Per aprire il prossimo capitolo mancano le ${nPrat} simulazioni nel terminale.`}</b></p>` : ''}
              ${skipped ? `<p><b>Capitolo superato con la verifica:</b> ${skipped} missioni segnate come fatte. Puoi sempre giocarle quando vuoi, per la storia o per ripassare.</p>` : ''}
              ${missed ? `<h3>Da rivedere</h3><ul class="ct-missed">${missed}</ul>` : ''}
              <div class="step-actions">
                <button class="ghost" data-ct2="map">Mappa</button>
                ${hasPrat ? `<button class="${out.passed && !pratPassed(this.save.chTests[chId]) ? 'next' : 'ghost'}" data-ct2="prat">Simulazioni · ${nPrat} ▸</button>` : ''}
                <button class="${out.passed && hasPrat && !pratPassed(this.save.chTests[chId]) ? 'ghost' : 'next'}" data-ct2="again">${out.passed ? 'Rifai' : 'Riprova'} ▸</button>
              </div>
            </div>`;
          box.onclick = (ev) => {
            const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-ct2]')?.dataset.ct2;
            if (b === 'map') this.showMap();
            if (b === 'prat') this.startSim([], 1, false, undefined, chId);
            if (b === 'again') this.showChapterTest(chId);
          };
          if (rankFor(this.save.xp).name !== before) this.toast(`▲ Nuovo rango: ${rankFor(this.save.xp).name}`);
        },
        { maxRetry: 3, where: `verifica ${CHAPTERS.find((c) => c.id === chId)?.code ?? chId}`, alternative: this.alternativeFor() },
      );
    });
  }

  /** Esercizi alternativi per il feedback correttivo: carte sbloccate e domande delle missioni completate. */
  private alternativeFor() {
    const quizzes: { quiz: { question: string; options: string[]; correct: number; explain: string }; tag: string }[] = [];
    for (const m of allMissions())
      if (this.save.completed.includes(m.id))
        for (const st of m.steps) if (st.kind === 'quiz') quizzes.push({ quiz: { question: st.question, options: st.options, correct: st.correct, explain: st.explain }, tag: `Ripasso · ${m.title}` });
    return makeAlternative(buildCards(this.save.completed, this.save.known), quizzes);
  }

  // ------------------------------------------------------------- giochi

  private showGames(): void {
    const best = (id: string, total: number) =>
      this.save.best[id] !== undefined ? `<span class="op-xp">record: ${this.save.best[id]}/${total}</span>` : '';
    const cards = html`
      <button class="opcard sim-card" data-g="palestra">
        <span class="op-top"><span class="op-code">Un comando alla volta</span></span>
        <span class="op-title">Palestra dei comandi</span>
        <span class="op-client">Esercizi brevi e sempre diversi sui comandi che hai incontrato, in tre livelli. È qui che i comandi diventano automatici.</span>
      </button>
      <button class="opcard sim-card" data-g="sim">
        <span class="op-top"><span class="op-code">Sempre diverse</span></span>
        <span class="op-title">Simulazioni</span>
        <span class="op-client">Sfide pratiche generate a caso sui capitoli che scegli, con tre livelli di difficoltà. Ogni partita ha dati nuovi.</span>
      </button>
      <button class="opcard sim-card" data-g="repair">
        <span class="op-top"><span class="op-code">System repair</span>${this.save.best.repair !== undefined ? `<span class="op-xp">record: ${this.save.best.repair}/3</span>` : ''}</span>
        <span class="op-title">Riparazioni</span>
        <span class="op-client">Tre sistemi rotti, ogni volta in modo diverso: leggi l'errore, trova la causa, ripara. Solo guasti che sai già affrontare.</span>
      </button>
      <button class="opcard sim-card" data-g="arch">
        <span class="op-top"><span class="op-code">Network architect</span><span class="op-xp">${ARCH_LEVELS.filter((l) => this.save.best[`arch:${l.level}`]).length}/3 livelli</span></span>
        <span class="op-title">Architetto di rete</span>
        <span class="op-client">Progetta la rete del bar: indirizzi e gateway, poi sottoreti separate, poi le regole del firewall. Si apre con i capitoli sulle reti.</span>
      </button>
      <button class="opcard sim-card" data-g="weekly">
        <span class="op-top"><span class="op-code">Sfida della settimana · ${weekKey(new Date())}</span>${this.save.best[`week:${weekKey(new Date())}`] !== undefined ? `<span class="op-xp">${this.save.best[`week:${weekKey(new Date())}`]}/${WEEKLY_MAX}</span>` : ''}</span>
        <span class="op-title">Sfida della settimana</span>
        <span class="op-client">Una cattura, un caso SIEM e un incidente in diretta, con gli stessi dati per tutti fino a domenica.</span>
      </button>
      <button class="opcard sim-card" data-g="ctf">
        <span class="op-top"><span class="op-code">CTF · ${CTF_MIN} minuti</span>${this.save.best.ctf !== undefined ? `<span class="op-xp">record ${this.save.best.ctf} punti</span>` : ''}</span>
        <span class="op-title">Caccia alle flag a tempo</span>
        <span class="op-client">Sfide nel terminale sui capitoli che hai fatto: facili da 100 punti, medie da 200, difficili da 300. Un suggerimento dimezza i punti. Vince chi ne prende di più prima dello scadere.</span>
      </button>
      <button class="opcard sim-card" data-g="incident">
        <span class="op-top"><span class="op-code">In diretta</span></span>
        <span class="op-title">Incidente in diretta</span>
        <span class="op-client">Gli allarmi arrivano mentre il tempo scorre: isola, blocca, conserva le prove, avvisa. Ogni minuto perso è danno; ogni mossa sbagliata pesa.</span>
      </button>
      <button class="opcard sim-card" data-g="redblue">
        <span class="op-top"><span class="op-code">Red contro Blue</span>${this.save.best.redblue !== undefined ? `<span class="op-xp">record ${this.save.best.redblue}</span>` : ''}</span>
        <span class="op-title">Red contro Blue</span>
        <span class="op-client">Prima attacchi un laboratorio scegliendo quanto essere silenzioso, poi indaghi nel SIEM sulle tracce che hai lasciato. Impari quale ricerca scopre ogni tecnica.</span>
      </button>
      <button class="opcard sim-card" data-g="labs">
        <span class="op-top"><span class="op-code">Traffico · SIEM · firewall</span><span class="op-xp">${LAB_LIST.filter((l) => this.save.best[`lab:${l.kind}:${l.id}`]).length}/${LAB_LIST.length}</span></span>
        <span class="op-title">Laboratori visivi</span>
        <span class="op-client">Gli strumenti veri dell'analista, in versione da allenamento: filtra una cattura di rete, interroga un SIEM con grafici, costruisci le regole di un firewall e guarda cosa raggiunge cosa.</span>
      </button>
      <button class="opcard sim-card" data-g="exams">
        <span class="op-top"><span class="op-code">A tempo · stile certificazione</span></span>
        <span class="op-title">Esami simulati</span>
        <span class="op-client">Teorico sui capitoli completati, finale su tutto il corso, prova pratica nel terminale. Punteggio, soglia di superamento e analisi degli errori.</span>
      </button>
      <button class="opcard" data-g="memory">
        <span class="op-top"><span class="op-code">Ogni giorno · 5 minuti</span></span>
        <span class="op-title">Memoria</span>
        <span class="op-client">Esercizi brevi per fissare comandi, opzioni e codici: scegli, ricomponi, scrivi. Le carte tornano poco prima che tu le dimentichi.</span>
      </button>
      <button class="opcard" data-g="train">
        <span class="op-top"><span class="op-code">Ripasso</span></span>
        <span class="op-title">Allenamento</span>
        <span class="op-client">10 domande a caso dalle missioni che hai completato.</span>
      </button>
      ${GAMES.map(
        (g) => html`
          <button class="opcard" data-g="${g.id}">
            <span class="op-top"><span class="op-code">${this.save.completed.includes(g.after) ? 'GIOCO' : `DOPO: ${findMission(g.after)?.mission.title ?? g.after}`}</span>${best(g.id, Math.min(8, g.cards.length))}</span>
            <span class="op-title">${g.title}</span>
            <span class="op-client">${inline(g.tagline)}</span>
          </button>`,
      ).join('')}`;
    const node = this.page('games', 'Giochi', '// allenarsi giocando', `<div class="oplist">${cards}</div>`);
    node.addEventListener('click', (e) => {
      const id = (e.target as HTMLElement).closest<HTMLElement>('[data-g]')?.dataset.g;
      if (id === 'exams') this.showExams();
      else if (id === 'memory') this.showMemory();
      else if (id === 'train') this.showTraining();
      else if (id === 'sim') this.showSimSetup();
      else if (id === 'palestra') this.showPalestra();
      else if (id === 'arch') this.showArch();
      else if (id === 'labs') this.showLabs();
      else if (id === 'weekly') this.showWeekly();
      else if (id === 'incident') this.showIncidents();
      else if (id === 'redblue') this.showRedBlue();
      else if (id === 'ctf') this.startCtf();
      else if (id === 'repair') this.startSim([], 2, false, undefined, undefined, { kind: 'repair' });
      else if (id) this.showGame(id);
    });
  }

  // ------------------------------------------------------------- laboratori visivi

  private labExpert(): boolean {
    if (!owns(this.save, 'lab-esperto')) return false;
    try {
      return localStorage.getItem('nc-lab-expert') === '1';
    } catch {
      return false;
    }
  }

  private showLabs(): void {
    const expert = this.labExpert();
    const groups = (['pcap', 'siem', 'net'] as const)
      .map((k) => {
        const cards = LAB_LIST.filter((l) => l.kind === k)
          .map((l) => {
            const b = this.save.best[`${expert && k !== 'net' ? 'labx' : 'lab'}:${l.kind}:${l.id}`];
            const locked = l.extra && !owns(this.save, l.extra);
            return `<button class="opcard ${locked ? 'locked' : ''}" data-lab="${l.kind}:${l.id}" ${locked ? 'disabled' : ''}><span class="op-top"><span class="op-code">${LAB_KIND_LABEL[k]}${l.extra ? ' · EXTRA' : ''}</span><span class="op-xp">${b !== undefined ? (k === 'net' ? '✔ risolto' : `record ${b}/3`) : ''}</span></span><span class="op-title">${esc(l.title)}</span><span class="op-client">${esc(l.what)}</span>${locked ? '<span class="op-lock">🔒 Nel negozio, reparto Laboratori</span>' : ''}</button>`;
          })
          .join('');
        return `<h3 class="lab-h">${LAB_KIND_LABEL[k].toLowerCase().replace(/^./, (c) => c.toUpperCase())}</h3><div class="oplist">${cards}</div>`;
      })
      .join('');
    const exToggle = owns(this.save, 'lab-esperto')
      ? `<label class="toggle"><input type="checkbox" data-labx ${expert ? 'checked' : ''}><span><b>Modalità esperta</b> per catture e SIEM: niente filtri pronti, ricerca di partenza o suggerimenti. Record a parte.</span></label>`
      : '';
    const node = this.gamePage('labs', 'Laboratori visivi', '// vedere il traffico, non solo leggerlo', `<div class="prose"><p>Tre strumenti che ogni analista usa ogni giorno, ridotti all'essenziale: un visualizzatore di pacchetti con i filtri in stile Wireshark, una console SIEM con ricerche a pipe e grafici, un firewall da configurare regola per regola. Ogni caso di traffico e di log ha dati nuovi a ogni partita.</p></div>${exToggle}${groups}`);
    node.addEventListener('click', (e) => {
      const v = (e.target as HTMLElement).closest<HTMLElement>('[data-lab]')?.dataset.lab;
      if (v) this.showLab(v);
    });
    node.addEventListener('change', (e) => {
      const t = e.target as HTMLInputElement;
      if (t.dataset.labx === undefined) return;
      try {
        localStorage.setItem('nc-lab-expert', t.checked ? '1' : '0');
      } catch {
        /* preferenza non salvata */
      }
      this.showLabs();
    });
  }

  private showLab(key: string): void {
    const [kind, id] = key.split(':') as [LabEntry['kind'], string];
    const entry = LAB_LIST.find((l) => l.kind === kind && l.id === id);
    if (!entry || (entry.extra && !owns(this.save, entry.extra))) return this.showLabs();
    const expert = kind !== 'net' && this.labExpert();
    const node = this.gamePage('lab', entry.title, `// ${LAB_KIND_LABEL[kind].toLowerCase()}${expert ? ' · esperto' : ''}`, '<div class="lab"></div>', () => this.showLabs());
    const box = node.querySelector<HTMLElement>('.lab')!;
    const done = (r: LabResult) => {
      const k = `${expert ? 'labx' : 'lab'}:${r.id}`;
      if ((this.save.best[k] ?? -1) < r.score) this.save.best[k] = r.score;
      this.persist();
    };
    const seed = (Date.now() ^ Math.floor(Math.random() * 2 ** 31)) >>> 0;
    if (kind === 'pcap') mountPcapLab(box, id, seed, done, () => this.showLab(key), { expert });
    else if (kind === 'siem') mountSiemLab(box, id, seed, done, () => this.showLab(key), { expert });
    else mountNetLab(box, id, done);
  }

  /** pagina secondaria con il pulsante indietro verso Giochi */
  private gamePage(screen: string, title: string, kicker: string, content: string, back: () => void = () => this.showGames()): HTMLElement {
    const node = this.page(screen, title, kicker, content);
    const b = node.querySelector<HTMLElement>('[data-act="map"]')!;
    const nb = b.cloneNode(true) as HTMLElement;
    nb.setAttribute('aria-label', 'Indietro');
    b.replaceWith(nb);
    nb.addEventListener('click', back);
    return node;
  }

  private showWeekly(): void {
    const key = weekKey(new Date());
    const node = this.gamePage('weekly', 'Sfida della settimana', `// ${key}`, '<div class="wk"></div>');
    mountWeekly(node.querySelector<HTMLElement>('.wk')!, key, this.save.best[`week:${key}`], { secPerMin: 5, addTimer: (t) => this.timers.push(t) }, (score) => {
      const k = `week:${key}`;
      const rec = (this.save.best[k] ?? -1) < score;
      if (rec) this.save.best[k] = score;
      this.save.xp += Math.round(score / 2);
      this.persist();
      this.toast(rec ? `Nuovo record della settimana: ${score}/${WEEKLY_MAX}` : `Punteggio: ${score}/${WEEKLY_MAX}`);
    });
  }

  private showIncidents(pick?: string): void {
    if (!pick) {
      const speed = incSpeed();
      const cards = INCIDENTS.map((i) => {
        const b = this.save.best[`inc:${i.id}`];
        return `<button class="opcard" data-inc-id="${i.id}"><span class="op-top"><span class="op-code">Incidente</span><span class="op-xp">${b !== undefined ? `record ${b}/100` : ''}</span></span><span class="op-title">${esc(i.title)}</span><span class="op-client">${esc(i.what)}</span></button>`;
      }).join('');
      const node = this.gamePage('incidents', 'Incidente in diretta', '// il tempo scorre', `<div class="prose"><p>Sei di turno quando arriva l'allarme. Il registro si riempie mentre decidi: ogni minuto di gioco la minaccia fa danno, alcune mosse la fermano, altre distruggono le prove o peggiorano le cose. Alla fine ricevi un voto e la spiegazione di ogni scelta.</p></div>
        <fieldset class="rb-step"><legend>Velocità</legend>${[[6, 'Calma: un minuto ogni 6 secondi'], [4, 'Normale: ogni 4 secondi'], [2, 'Turno di notte: ogni 2 secondi'], [0, 'A turni: avanzi tu']].map(([v, l]) => `<label class="rb-opt ${speed === v ? 'on' : ''}"><input type="radio" name="inc-speed" value="${v}" ${speed === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>
        <div class="oplist">${cards}</div>`);
      node.addEventListener('change', (e) => {
        const t = e.target as HTMLInputElement;
        if (t.name === 'inc-speed') {
          try {
            localStorage.setItem('nc-inc-speed', t.value);
          } catch {
            /* preferenza non salvata */
          }
          node.querySelectorAll('.rb-opt').forEach((l) => l.classList.toggle('on', l.querySelector('input')!.checked));
        }
      });
      node.addEventListener('click', (e) => {
        const id = (e.target as HTMLElement).closest<HTMLElement>('[data-inc-id]')?.dataset.incId;
        if (id) this.showIncidents(id);
      });
      return;
    }
    const meta = INCIDENTS.find((i) => i.id === pick)!;
    const node = this.gamePage('incident', meta.title, '// incidente in diretta', '<div class="inc"></div>', () => this.showIncidents());
    const seed = (Date.now() ^ Math.floor(Math.random() * 2 ** 31)) >>> 0;
    mountIncident(node.querySelector<HTMLElement>('.inc')!, pick, seed, { secPerMin: incSpeed(), addTimer: (t) => this.timers.push(t) }, (r) => {
      const k = `inc:${pick}`;
      if ((this.save.best[k] ?? -1) < r.score) this.save.best[k] = r.score;
      this.save.xp += Math.round(r.score / 4);
      if (r.grade === 'A') track(this.save, 'drill', 1);
      this.persist();
    }, () => this.showIncidents(pick));
  }

  private showRedBlue(): void {
    const node = this.gamePage('redblue', 'Red contro Blue', '// attacca, poi difendi', '<div class="rb lab"></div>');
    const seed = (Date.now() ^ Math.floor(Math.random() * 2 ** 31)) >>> 0;
    mountRedBlue(node.querySelector<HTMLElement>('.rb')!, seed, (red, blue) => {
      const total = red + blue * 2;
      if ((this.save.best.redblue ?? -1) < total) this.save.best.redblue = total;
      this.save.xp += total * 3;
      this.persist();
    });
  }

  private startCtf(): void {
    this.startSim([], 2, false, undefined, undefined, { kind: 'ctf' });
  }

  private showArch(level?: number): void {
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    const done = new Set(this.save.completed);
    if (!level) {
      const cards = ARCH_LEVELS.map((l) => {
        const open = done.has(l.after);
        const fm = findMission(l.after);
        return `<button class="opcard ${open ? '' : 'locked'}" data-lv="${l.level}" ${open ? '' : 'disabled'}><span class="op-top"><span class="op-code">Livello ${l.level}</span><span class="op-xp">${this.save.best[`arch:${l.level}`] ? '✔ superato' : ''}</span></span><span class="op-title">${esc(l.title)}</span><span class="op-client">${esc(l.what)}</span>${open ? '' : `<span class="op-lock">🔒 Dopo la missione ${fm ? `${fm.chapter.code}.${fm.index + 1} "${esc(fm.mission.title)}"` : l.after}</span>`}</button>`;
      }).join('');
      const node = this.page('arch', 'Architetto di rete', '// progettare, non solo leggere', `<div class="prose"><p>Mama apre un secondo locale e vuole la rete fatta bene da subito. Tu la progetti. Ogni partita ha indirizzi e richieste diversi; dopo ogni controllo ti spiego cosa non va.</p></div><div class="oplist">${cards}</div>`);
      node.addEventListener('click', (e) => {
        const lv = (e.target as HTMLElement).closest<HTMLElement>('[data-lv]')?.dataset.lv;
        if (lv) this.showArch(Number(lv));
      });
      return;
    }
    const rnd = makeRng((Date.now() ^ Math.floor(Math.random() * 2 ** 31)) >>> 0);
    const info = ARCH_LEVELS[level - 1];
    let body = '';
    let check: (box: HTMLElement) => string[] = () => [];
    if (level === 1) {
      const p = makeL1(rnd);
      body = html`<p>La rete del nuovo locale è <code>${p.prefix}0/24</code>. Il router ha già l'indirizzo <code>${p.router}</code>. Dai a ogni dispositivo un indirizzo e il gateway giusto.</p>
        <table class="arch"><tr><th>Dispositivo</th><th>Indirizzo IP</th><th>Gateway</th></tr>${p.devices.map((d, i) => `<tr><td>${esc(d)}</td><td><input class="arch-in" data-ip="${i}" inputmode="decimal" placeholder="${p.prefix}…"></td><td><input class="arch-in" data-gw="${i}" inputmode="decimal"></td></tr>`).join('')}</table>`;
      check = (box) => checkL1(p, p.devices.map((_, i) => [box.querySelector<HTMLInputElement>(`[data-ip="${i}"]`)!.value, box.querySelector<HTMLInputElement>(`[data-gw="${i}"]`)!.value]));
    } else if (level === 2) {
      const p = makeL2(rnd);
      const maskSel = (k: string) => `<select data-mask="${k}">${MASKS.map((b) => `<option value="${b}">/${b} (${usable(b)} indirizzi)</option>`).join('')}</select>`;
      body = html`<p>Due sottoreti: <b>ospiti</b> (<code>${p.guests}</code>, fino a <b>${p.guestCount}</b> dispositivi contemporanei) e <b>staff</b> (<code>${p.staff}</code>, fino a <b>${p.staffCount}</b>). Scegli per ognuna la maschera più piccola che basta, e metti ogni dispositivo nella rete giusta.</p>
        <p>Ospiti: ${maskSel('g')}</p><p>Staff: ${maskSel('s')}</p>
        <table class="arch"><tr><th>Dispositivo</th><th>Rete</th></tr>${p.devices.map((d, i) => `<tr><td>${esc(d.name)}</td><td><select data-place="${i}"><option value="ospiti">ospiti</option><option value="staff">staff</option></select></td></tr>`).join('')}</table>`;
      check = (box) =>
        checkL2(p, {
          guestMask: Number(box.querySelector<HTMLSelectElement>('[data-mask="g"]')!.value),
          staffMask: Number(box.querySelector<HTMLSelectElement>('[data-mask="s"]')!.value),
          place: p.devices.map((_, i) => box.querySelector<HTMLSelectElement>(`[data-place="${i}"]`)!.value as 'ospiti' | 'staff'),
        });
    } else {
      const p = makeL3(rnd);
      body = html`<p>Zone: <b>Internet</b>, <b>DMZ</b> (il server del sito), <b>Database</b>, <b>Staff</b>, <b>Ospiti</b>. Il firewall blocca tutto ciò che non permetti. Cosa deve funzionare:</p>
        <ul class="small">${p.required.map((f) => `<li>${f.from} → ${f.to}, porta ${f.port}: ${esc(f.why)}</li>`).join('')}</ul>
        <p>Scegli le regole da attivare:</p>
        <div class="why-opts">${p.rules.map((x, i) => `<label class="opt arch-rule"><input type="checkbox" data-rule="${i}"> ${esc(x.label)}</label>`).join('')}</div>`;
      check = (box) => checkL3(p, p.rules.map((_, i) => i).filter((i) => box.querySelector<HTMLInputElement>(`[data-rule="${i}"]`)!.checked));
    }
    const node = this.page('arch-run', info.title, `// architetto di rete · livello ${level}`, html`<div class="train arch-box">${body}<div class="step-actions"><button class="ghost" data-a="new">Un'altra rete</button><button class="next" data-a="check">Controlla ▸</button></div><div class="train-explain"></div></div>`);
    const box = node.querySelector<HTMLElement>('.arch-box')!;
    box.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a;
      if (a === 'new') return this.showArch(level);
      if (a === 'list') return this.showArch();
      if (a !== 'check') return;
      const errs = check(box);
      const ok = errs.length === 0;
      this.learnFrom(level === 1 ? ['ip'] : level === 2 ? ['ipcalc'] : ['ufw'], ok, 'ragionamento', { error: ok ? undefined : 'risposta' });
      if (ok && !this.save.best[`arch:${level}`]) {
        this.save.best[`arch:${level}`] = 1;
        this.save.xp += 40;
        this.persist();
      }
      box.querySelector('.train-explain')!.innerHTML = ok
        ? `<div class="success"><p><b>Rete corretta.</b> ${level === 3 ? 'Passa solo quello che serve: è il minimo privilegio applicato alla rete.' : level === 2 ? 'Ospiti e staff separati, ognuno con lo spazio che gli serve.' : 'Ogni dispositivo ha il suo indirizzo e sa da dove uscire.'}</p></div><div class="step-actions"><button class="ghost" data-a="list">Livelli</button><button class="next" data-a="new">Un'altra rete ▸</button></div>`
        : `<div class="feedback wrong"><p>Da sistemare:</p><ul>${errs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="small">Correggi e ricontrolla.</p></div>`;
    });
  }

  private showGame(id: string): void {
    const game = GAMES.find((g) => g.id === id);
    if (!game) return;
    const done = new Set(this.save.completed);
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    if (!done.has(game.after)) {
      const m = findMission(game.after);
      this.page('game', game.title, '// gioco', `<p class="empty">Questo gioco usa idee che il corso spiega nella missione <b>${esc(m?.mission.title ?? game.after)}</b>. Completala e torna qui.</p>`);
      return;
    }
    // solo le carte che il corso ha già reso comprensibili; prima quelle sbagliate in passato o in scadenza
    const day = today();
    const keyOf = (c: (typeof game.cards)[number]) => `g:${game.id}:${game.cards.indexOf(c)}`;
    const open = game.cards.filter((c) => done.has(c.after));
    const locked = game.cards.length - open.length;
    const due = (c: (typeof open)[number]) => {
      const r = this.save.srs[keyOf(c)];
      return !r ? 1 : r[1] <= day ? 2 : 0;
    };
    // 5 casi scritti a mano (prima quelli da ripassare) + 3 costruiti al momento con dati nuovi
    const gen = (game.id === 'phishing' ? generatePhishingCard : generateTriageCard) as (r: { pick<T>(a: readonly T[]): T; int(a: number, b: number): number; next(): number }) => (typeof open)[number];
    const rnd = makeRng((Date.now() ^ Math.floor(Math.random() * 2 ** 31)) >>> 0);
    const fresh = Array.from({ length: 12 }, () => gen(rnd)).filter((c) => done.has(c.after)).slice(0, 3);
    open.push(...fresh.filter((c) => !open.includes(c)));
    const deck = [...[...open.filter((c) => !fresh.includes(c))].sort(() => Math.random() - 0.5).sort((a, b) => due(b) - due(a)).slice(0, 5), ...fresh].sort(() => Math.random() - 0.5);
    const extra = new Set<(typeof open)[number]>(); // casi diversi aggiunti dopo un errore
    let idx = -1; // -1 = introduzione
    let finished = false;
    let score = 0;
    const firstCount = deck.length;
    let answered = false;
    let phase: 'pick' | 'why' | 'done' = 'pick';
    let whyOrder: number[] = [];
    const node = this.page('game', game.title, '// gioco', '<div class="train game"></div>');
    const box = node.querySelector<HTMLElement>('.game')!;
    const render = () => {
      if (idx < 0) {
        box.innerHTML = html`
          <div class="prose">${renderMarkup(game.intro)}</div>
          <p class="small">Dopo ogni scelta c'è una domanda sul <b>perché</b>: conta per la misura del ragionamento. Se sbagli, arriva un caso diverso dello stesso tipo.${locked ? ` ${locked} casi si sbloccano più avanti nel corso.` : ''}</p>
          <div class="step-actions"><button class="next" data-t="next">Inizia ▸</button></div>`;
        return;
      }
      if (idx >= deck.length) {
        if (!finished) {
          finished = true;
          track(this.save, 'game');
          this.persist();
        }
        const prev = this.save.best[game.id];
        const record = prev === undefined || score > prev;
        if (record) {
          this.save.best[game.id] = score;
          this.persist();
        }
        box.innerHTML = html`
          <div class="train-end">
            <div class="xp-gain">${score}/${firstCount}</div>
            <p>${record ? 'Nuovo record personale!' : `Il tuo record è ${prev}/${firstCount}.`}</p>
            <p class="small">I casi sbagliati torneranno per primi la prossima volta.</p>
            <div class="step-actions">
              <button class="ghost" data-t="back">Giochi</button>
              <button class="next" data-t="again">Rigioca ▸</button>
            </div>
          </div>`;
        return;
      }
      const c = deck[idx];
      answered = false;
      phase = 'pick';
      box.innerHTML = html`
        <div class="train-head"><span>${idx + 1}/${deck.length}${extra.has(c) ? ' · caso simile' : ''}</span><span>Punti: ${score}</span></div>
        <div class="gcard">
          <div class="gcard-type">${c.title}</div>
          <dl class="gmeta">${c.meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${inline(v)}</dd></div>`).join('')}</dl>
          <div class="gbody"></div>
        </div>
        <div class="gchoices">${game.choices.map((ch, i) => `<button class="opt" data-c="${i}">${ch}</button>`).join('')}</div>
        <div class="train-explain"></div>`;
      box.querySelector('.gbody')!.textContent = c.body;
    };
    box.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      const act = t.closest<HTMLElement>('[data-t]')?.dataset.t;
      if (act === 'back') return this.showGames();
      if (act === 'again') return this.showGame(id);
      if (act === 'next') {
        idx++;
        render();
        this.root.scrollTop = 0;
        return;
      }
      if (idx < 0 || idx >= deck.length) return;
      const c = deck[idx];
      const w = t.closest<HTMLElement>('[data-w]');
      if (w && phase === 'why') {
        phase = 'done';
        const pick = Number(w.dataset.w);
        const ok = pick === c.why.correct;
        this.learnFrom([game.topic], ok, 'ragionamento', { error: ok ? undefined : 'risposta' });
        box.querySelectorAll<HTMLButtonElement>('[data-w]').forEach((b) => {
          const v = Number(b.dataset.w);
          if (v === c.why.correct) b.classList.add('right');
          else if (v === pick) b.classList.add('wrong');
          b.disabled = true;
        });
        box.querySelector('.why-explain')!.innerHTML = html`
          <div class="${ok ? 'success' : 'feedback wrong'}">${ok ? '<p>Esatto: è il punto che decide.</p>' : `<p>Il punto decisivo è: <b>${esc(c.why.options[c.why.correct])}</b>.</p>`}${c.why.explain ? renderMarkup(c.why.explain) : ''}</div>
          <div class="step-actions"><button class="next" data-t="next">${idx + 1 < deck.length ? 'Prossimo ▸' : 'Risultato ▸'}</button></div>`;
        return;
      }
      const btn = t.closest<HTMLElement>('[data-c]');
      if (!btn || answered) return;
      answered = true;
      const chosen = Number(btn.dataset.c);
      const right = chosen === c.answer;
      if (right && !extra.has(c)) score++;
      if (game.cards.includes(c)) review(this.save.srs, keyOf(c), right, day);
      this.learnFrom([game.topic], right, 'quiz', { error: right ? undefined : 'risposta' });
      box.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) => {
        const v = Number(b.dataset.c);
        if (v === c.answer) b.classList.add('right');
        else if (v === chosen) b.classList.add('wrong');
        b.disabled = true;
      });
      // feedback correttivo: dopo un errore, un caso DIVERSO con la stessa risposta giusta
      let added = false;
      if (!right) {
        const alt = open.filter((x) => x !== c && x.answer === c.answer && !deck.includes(x));
        if (alt.length) {
          const pick = alt[Math.floor(Math.random() * alt.length)];
          extra.add(pick);
          deck.push(pick);
          added = true;
        }
      }
      whyOrder = c.why.options.map((_, i) => i).sort(() => Math.random() - 0.5);
      phase = right ? 'why' : 'done';
      box.querySelector('.train-explain')!.innerHTML = html`
        <div class="${right ? 'success' : 'feedback wrong'}">${right ? '' : '<p>Sbagliato.</p>'}${renderMarkup(c.explain)}${added ? '<p class="mem-again">Tra poco un caso diverso dello stesso tipo: serve a verificare che il ragionamento sia chiaro.</p>' : ''}</div>
        ${
          right
            ? html`<div class="why"><p class="why-q"><b>Perché?</b> ${esc(c.why.question)}</p><div class="why-opts">${whyOrder.map((i) => `<button class="opt" data-w="${i}">${esc(c.why.options[i])}</button>`).join('')}</div><div class="why-explain"></div></div>`
            : `<div class="step-actions"><button class="next" data-t="next">${idx + 1 < deck.length ? 'Prossimo ▸' : 'Risultato ▸'}</button></div>`
        }`;
    });
    render();
  }

  // ------------------------------------------------------------- competenze

  /** Capitolo a cui si è arrivati: il primo non ancora completo. */
  private reachedChapter(): Chapter | null {
    return chaptersOf(this.camp).find((ch) => ch.missions.some((m) => !this.save.completed.includes(m.id))) ?? null;
  }

  /** Il cruscotto del motore di apprendimento, in cima alla pagina Competenze. */
  private dashboardHtml(): string {
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    const learn = this.save.learn;
    const day = today();
    const ch = this.reachedChapter();
    const done = ch ? ch.missions.filter((m) => this.save.completed.includes(m.id)).length : 0;
    const taught = this.taught();
    const dims = overallDimensions(learn);
    const pct = (v: number | null) => (v === null ? '—' : `${Math.round(v * 100)}%`);
    const dimRow = (k: keyof Dimensions) => {
      const v = dims[k];
      return `<li><span class="dim-name">${DIMENSION_NAMES[k]}</span><span class="dim-bar"><i style="width:${v === null ? 0 : Math.round(v * 100)}%"></i></span><span class="dim-val">${pct(v)}</span></li>`;
    };
    const due = dueSkills(learn, taught, day).slice(0, 8);
    const fragile = Object.keys(learn).filter((k) => taught.has(k) && isFragile(learn[k])).slice(0, 8);
    const errs = recurringErrors(learn).slice(0, 3);
    const chip = (k: string) => `<button class="chip" data-train="${esc(k)}"><code>${esc(k)}</code> · ${DIFFICULTY_NAMES[this.levelOf(k)]}</button>`;
    const h = this.save.history;
    const first = h.find((x) => x[0] >= day - 30) ?? h[0];
    const last = h[h.length - 1];
    const trend =
      first && last && last[0] > first[0]
        ? `In ${last[0] - first[0]} giorni: competenze consolidate da <b>${first[1]}</b> a <b>${last[1]}</b>, precisione dal ${Math.round(first[2] * 100)}% al ${Math.round(last[2] * 100)}%.`
        : 'L\'andamento compare dopo qualche giorno di attività.';
    const sims = [1, 2, 3].map((lv) => this.save.best[`sim-${lv}`]).some((x) => x !== undefined)
      ? ([1, 2, 3] as Level[]).map((lv) => (this.save.best[`sim-${lv}`] !== undefined ? `${LEVELS[lv].name}: ${this.save.best[`sim-${lv}`]}/${LEVELS[lv].count}` : '')).filter(Boolean).join(' · ')
      : 'nessuna simulazione ancora';
    const exam = this.save.exams[this.save.exams.length - 1];
    return html`
      <section class="dash">
        <div class="dash-head"><span class="kicker">Capitolo raggiunto</span><b>${ch ? `${esc(ch.code)} · ${esc(ch.title)}` : 'Corso completato'}</b>${ch ? `<span class="small">${done}/${ch.missions.length} missioni</span>` : ''}</div>
        <h3>Come stai andando</h3>
        <ul class="dims">${(Object.keys(DIMENSION_NAMES) as (keyof Dimensions)[]).map(dimRow).join('')}</ul>
        <p class="small">Sei misure separate. <b>Conoscenza</b>: domande di teoria. <b>Memoria</b>: prove riuscite senza aiuti dopo almeno tre giorni. <b>Precisione</b>: tentativi riusciti. <b>Autonomia</b>: riusciti senza suggerimenti. <b>Trasferimento</b>: competenze usate da sole in tipi di attività diversi. <b>Ragionamento</b>: domande sul perché.</p>
        <h3>Da ripassare oggi</h3>
        ${due.length ? `<div class="chips">${due.map(chip).join('')}</div><div class="step-actions"><button class="next" data-review="1">Ripasso misto ▸</button></div>` : '<p class="small">Niente in scadenza. Le competenze tornano a intervalli che si allungano: 1, 2, 4, 7, 14, 30 giorni.</p>'}
        ${fragile.length ? html`<h3>Competenze fragili</h3><p class="small">Sbagliate spesso, o dimenticate dopo qualche giorno. Tocca per allenarle al livello consigliato.</p><div class="chips">${fragile.map(chip).join('')}</div>` : ''}
        ${errs.length ? html`<h3>Errori ricorrenti</h3><ul class="errs">${errs.map((e) => `<li><b>${esc(e.kind)}</b> (${e.n} volte, su ${e.skills.map((k) => `<code>${esc(k)}</code>`).join(', ')}): ${inline(ERROR_ADVICE[e.kind] ?? '')}</li>`).join('')}</ul>` : ''}
        <h3>Nel tempo</h3>
        <p class="small">${trend}</p>
        <p class="small">Simulazioni, record: ${sims}.${exam ? ` Ultimo esame: ${exam.kind}, ${exam.pct}% (${exam.passed ? 'superato' : 'non superato'}).` : ''}</p>
      </section>`;
  }

  private showSkills(): void {
    const ctx = this.skillCtx();
    const mods = moduleSummary(ctx);
    const total = [0, 0, 0, 0, 0, 0, 0];
    for (const m of mods) m.counts.forEach((n, i) => (total[i] += n));
    const all = total.reduce((a, b) => a + b, 0);
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    const bar = (counts: number[], n: number) =>
      `<span class="sk-bar">${counts.map((c, i) => (i && c ? `<i class="st${i}" style="width:${(c / n) * 100}%"></i>` : '')).join('')}</span>`;
    const legend = STATES.slice(1)
      .map((name, i) => `<span class="sk-key"><i class="st${i + 1}"></i>${name}</span>`)
      .join('');
    const content = html`
      ${this.dashboardHtml()}
      <h3>Tutte le competenze</h3>
      <div class="prose sk-intro">${renderMarkup('Ogni comando e ogni concetto è una **competenza**. Lo stato si calcola da quello che fai, mai da un\'autovalutazione: un esercizio riuscito la mette *in esercitazione*; due situazioni diverse risolte **senza suggerimenti** la rendono *consolidata*; riusarla bene a distanza di almeno una settimana la rende *mantenuta nel tempo*; usarla da sola in tre tipi di attività diversi la rende *applicata autonomamente*.')}</div>
      <div class="sk-total">${bar(total, all)}<span class="sk-nums">${total[4] + total[5] + total[6]} consolidate o oltre, su ${all}</span></div>
      <div class="sk-legend">${legend}</div>
      ${mods
        .map(
          (m) => html`
            <details class="sk-mod" ${m.counts.slice(1).some((n) => n > 0) ? 'open' : ''}>
              <summary><span class="sk-mid">${m.id}</span><span class="sk-mname">${esc(m.name)}${m.core ? '' : ' <em>· avanzato</em>'}</span>${bar(m.counts, m.skills.length || 1)}</summary>
              <ul class="sk-list">
                ${m.skills
                  .map(
                    (sk) => `<li><button class="sk-item" data-man="${esc(sk.id)}"><span class="sk-dot st${sk.state}"></span><code>${esc(sk.id)}</code><span class="sk-state">${STATES[sk.state]}</span><span class="sk-next">${esc(nextStep(ctx, sk.id))}</span></button></li>`,
                  )
                  .join('')}
              </ul>
            </details>`,
        )
        .join('')}
      <p class="small">Tocca una competenza per aprire la sua scheda nel Manuale. Per allenarle senza aiuti: Palestra dei comandi, Simulazioni ed esami.</p>
      <div class="step-actions"><button class="next" data-palestra="1">Palestra dei comandi ▸</button></div>`;
    const node = this.page('skills', 'Competenze', '// cosa sai fare davvero', content);
    node.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('[data-review]')) return this.startSim([], 1, false, { skill: null });
      const one = (e.target as HTMLElement).closest<HTMLElement>('[data-train]')?.dataset.train;
      if (one) return this.startSim([], 1, false, { skill: one });
      if ((e.target as HTMLElement).closest('[data-palestra]')) return this.showPalestra();
      const m = (e.target as HTMLElement).closest<HTMLElement>('[data-man]')?.dataset.man;
      if (m) openManual(m);
    });
  }

  // ------------------------------------------------------------- esami simulati

  private showExams(): void {
    const node = this.page('exams', 'Esami simulati', '// metti alla prova ciò che sai', '<div class="train exams"></div>');
    renderExamsHome(node.querySelector<HTMLElement>('.exams')!, {
      save: this.save,
      persist: () => this.persist(),
      home: () => this.showExams(),
      map: () => this.showMap(),
      startPractical: () => {
        const chapters = CHAPTERS.filter((ch) => GENERATORS[ch.id]?.length && ch.missions.some((m) => this.save.completed.includes(m.id))).map((c) => c.id);
        if (chapters.length) this.startSim(chapters, 3, true);
      },
      objectives: () => this.showObjectives(),
      certificate: () => this.showCertificate(),
      stats: () => this.showStats(),
      timer: (id) => this.timers.push(id),
      enter: () => {
        this.screen = 'exam-run';
        // durante l'esame: niente barra delle sezioni né intestazione della pagina, solo la prova
        this.hideNav();
        node.classList.add('exam-running');
        this.root.scrollTop = 0;
      },
    });
  }

  private certHost() {
    return {
      save: this.save,
      persist: () => this.persist(),
      chapter: (id: string) => {
        const ch = CHAPTERS.find((c) => c.id === id);
        if (ch && chapterComplete(ch, this.save.completed)) this.showChapterTest(id);
        else this.showMap();
      },
      mission: (id: string) => this.showMission(id),
    };
  }

  /** Pagina interna agli Esami: il tasto indietro torna agli Esami. */
  private examsSubpage(screen: string, title: string, kicker: string, cls: string): HTMLElement {
    const node = this.page(screen, title, kicker, `<div class="train ${cls}"></div>`);
    const back = node.querySelector<HTMLElement>('.topbar .iconbtn')!;
    const nb = back.cloneNode(true) as HTMLElement;
    nb.setAttribute('aria-label', 'Torna agli esami');
    nb.addEventListener('click', () => this.showExams());
    back.replaceWith(nb);
    return node.querySelector<HTMLElement>(`.${cls}`)!;
  }

  private showCertificate(): void {
    renderCertificate(this.examsSubpage('certificate', 'Attestato', '// il percorso completato', 'cert-page'), this.certHost());
  }

  private showStats(): void {
    renderStats(this.examsSubpage('stats', 'Statistiche', '// solo su questo dispositivo', 'stats-page'), this.certHost());
  }

  private showObjectives(certId?: string): void {
    const cert = CERTS.find((c) => c.id === certId) ?? CERTS.find((c) => c.campaign === (this.save.campaign ?? 'cyber')) ?? CERTS[0];
    const node = this.page('objectives', 'Obiettivi d\'esame', '// il programma delle certificazioni', `<div class="train objectives">${objectivesHtml(cert, { completed: this.save.completed, chTests: this.save.chTests }, this.save.exams, today())}</div>`);
    const back = node.querySelector<HTMLElement>('.topbar .iconbtn')!;
    const nb = back.cloneNode(true) as HTMLElement;
    nb.setAttribute('aria-label', 'Torna agli esami');
    nb.addEventListener('click', () => this.showExams());
    back.replaceWith(nb);
    node.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      const c = t.closest<HTMLElement>('[data-cert]')?.dataset.cert;
      if (c) return this.showObjectives(c);
      const ch = t.closest<HTMLElement>('[data-chgo]')?.dataset.chgo;
      if (ch) return openManual(undefined, ch);
      const ct = t.closest<HTMLElement>('[data-chtest]')?.dataset.chtest;
      if (ct) return this.showChapterTest(ct);
      if (t.closest('[data-gosim]')) this.showExams();
    });
  }

  // ------------------------------------------------------------- palestra della memoria

  private showMemory(): void {
    const node = this.page('memory', 'Memoria', '// allenamento quotidiano', '<div class="train memory"></div>');
    renderMemoryHome(node.querySelector<HTMLElement>('.memory')!, {
      save: this.save,
      persist: () => this.persist(),
      home: () => this.showMemory(),
      enter: () => {
        this.hideNav();
        this.screen = 'memory-run';
        this.root.scrollTop = 0;
      },
    });
  }

  // ------------------------------------------------------------- simulazioni

  // ------------------------------------------------------------- palestra dei comandi

  /** Competenze allenabili: quelle già incontrate nel corso (almeno "introdotte"). */
  private palestraPool(): { skill: string; weight: number }[] {
    const ctx = this.skillCtx();
    const day = today();
    // il percorso scelto: le sue competenze tornano più spesso, senza escludere le altre
    const choice = this.save.orient?.choice;
    const track = new Set(choice ? TRACKS.find((t) => t.id === choice)!.skills : []);
    return PALESTRA_SKILLS.map((sk) => ({ skill: sk, st: stateOf(ctx, sk) }))
      .filter((x) => x.st >= 1)
      .map((x) => ({ skill: x.skill, weight: reviewWeight(this.save.learn[x.skill], x.st, day) * (track.has(x.skill) ? 1.5 : 1) }));
  }

  private palestraVerdict(drills: Drill[]): string {
    const ctx = this.skillCtx();
    const sk = [...new Set(drills.map((d) => d.skill).filter((x): x is string => !!x))];
    return sk.map((k) => `<code>${k}</code>: ${STATES[stateOf(ctx, k)]}`).join(' · ');
  }

  private showPalestra(): void {
    this.sim = null;
    const ctx = this.skillCtx();
    const pool = this.palestraPool();
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    const mods = MODULES.map((m) => ({ m, list: m.skills.filter((sk) => PALESTRA_SKILLS.includes(sk)) })).filter((x) => x.list.length);
    const row = (sk: string) => {
      const st = stateOf(ctx, sk);
      const n = exercisesFor(sk);
      const lv = [...new Set(n.map((e) => e.lv))].join('·');
      return st >= 1
        ? `<li><button class="sk-item pal-item" data-pal="${esc(sk)}"><span class="sk-dot st${st}"></span><code>${esc(sk)}</code><span class="sk-state">${STATES[st]}</span><span class="sk-next">${n.length === 1 ? '1 esercizio' : `${n.length} esercizi`} · ${lv.length > 1 ? 'livelli' : 'livello'} ${lv}</span></button></li>`
        : `<li><div class="sk-item pal-item locked"><span class="sk-dot st0"></span><code>${esc(sk)}</code><span class="sk-state">da incontrare</span><span class="sk-next">si sblocca quando lo vedi nel corso</span></div></li>`;
    };
    const content = html`
      <div class="prose sk-intro">${renderMarkup('Qui si allena **un comando alla volta**: cinque esercizi brevi che salgono dal livello 1 (la forma base) al 3 (opzioni e combinazioni). I dati cambiano ogni volta, quindi la risposta non si ricorda: si ricorda il comando.\n\nSenza suggerimenti ogni esercizio vale per rendere la competenza *acquisita*. L\'**allenamento misto** sceglie per te i comandi più deboli.')}</div>
      <div class="step-actions"><button class="next" data-mix="1" ${pool.length ? '' : 'disabled'}>Allenamento misto ▸</button></div>
      ${pool.length ? '' : '<p class="empty">Inizia la prima missione: i comandi che incontri compaiono qui.</p>'}
      ${mods
        .map(
          ({ m, list }) => html`
            <details class="sk-mod" ${list.some((sk) => stateOf(ctx, sk) >= 1) ? 'open' : ''}>
              <summary><span class="sk-mid">${m.id}</span><span class="sk-mname">${esc(m.name)}</span></summary>
              <ul class="sk-list">${list.map(row).join('')}</ul>
            </details>`,
        )
        .join('')}`;
    const node = this.page('palestra', 'Palestra dei comandi', '// ripetere finché diventa automatico', content);
    node.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-pal],[data-mix]');
      if (!t) return;
      if (t.dataset.mix) this.startSim([], 1, false, { skill: null });
      else if (t.dataset.pal) this.startSim([], 1, false, { skill: t.dataset.pal });
    });
  }

  private showSimSetup(): void {
    this.sim = null;
    const avail = CHAPTERS.filter((ch) => GENERATORS[ch.id]?.length && ch.missions.some((m) => this.save.completed.includes(m.id)));
    if (!avail.length) {
      this.page('sim-setup', 'Simulazioni', '// sfide sempre diverse', '<p class="empty">Le simulazioni ripassano i capitoli che hai iniziato. Completa la prima missione e torna qui.</p>');
      return;
    }
    const prefs = this.save.sim;
    let chosen = new Set(prefs.chapters.filter((c) => avail.some((a) => a.id === c)));
    if (!chosen.size) chosen = new Set(avail.map((a) => a.id));
    let level: Level = prefs.level;
    // livello consigliato dal motore: la media dei livelli delle competenze che le sfide di questi capitoli chiedono
    const recommend = (): Level => {
      const taught = this.taught();
      const skills = [...chosen].flatMap((c) => (GENERATORS[c] ?? []).flatMap((g) => genRequires(c, g.id, 1))).filter((k) => taught.has(k));
      if (!skills.length) return 1;
      const avg = skills.reduce((a, k) => a + this.levelOf(k), 0) / skills.length;
      return Math.max(1, Math.min(3, Math.round(avg))) as Level;
    };
    const node = this.page(
      'sim-setup',
      'Simulazioni',
      '// sfide sempre diverse',
      html`
        <div class="prose"><p>Scegli cosa ripassare e la difficoltà. Il gioco genera sfide nuove ogni volta: indirizzi, nomi, file e risposte cambiano a ogni partita. Si risponde con <code>flag</code>, oppure facendo davvero il lavoro richiesto.</p></div>
        <h3>Capitoli</h3>
        <div class="chips">
          <button class="chip all" data-all="1">Tutti</button>
          ${avail.map((ch) => `<button class="chip" data-ch="${ch.id}"><b>${ch.code}</b> ${ch.title}</button>`).join('')}
        </div>
        <h3>Difficoltà</h3>
        <div class="levels">
          ${([1, 2, 3] as Level[])
            .map((lv) => {
              const L = LEVELS[lv];
              const desc = lv === 1 ? 'pochi dati, suggerimenti liberi' : lv === 2 ? 'più rumore, i suggerimenti dimezzano i punti' : 'tanti dati, nessun suggerimento';
              const best = this.save.best[`sim-${lv}`];
              return `<button class="level" data-lv="${lv}"><b>${L.name}</b><span>${L.count} sfide · ${desc}</span>${best !== undefined ? `<span class="rec">record: ${best}/${L.count}</span>` : ''}</button>`;
            })
            .join('')}
        </div>
        <div class="step-actions"><button class="next" data-go="1">Inizia ▸</button></div>`,
    );
    const sync = () => {
      node.querySelectorAll<HTMLElement>('[data-ch]').forEach((b) => b.classList.toggle('on', chosen.has(b.dataset.ch!)));
      node.querySelectorAll<HTMLElement>('[data-lv]').forEach((b) => b.classList.toggle('on', Number(b.dataset.lv) === level));
      const rec = recommend();
      node.querySelectorAll<HTMLElement>('[data-lv]').forEach((b) => {
        b.querySelector('.rec-lv')?.remove();
        if (Number(b.dataset.lv) === rec) b.insertAdjacentHTML('beforeend', '<span class="rec rec-lv">consigliato per te</span>');
      });
      node.querySelector<HTMLButtonElement>('[data-go]')!.disabled = chosen.size === 0;
    };
    node.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-ch],[data-lv],[data-all],[data-go]');
      if (!t) return;
      if (t.dataset.ch) {
        if (chosen.has(t.dataset.ch)) chosen.delete(t.dataset.ch);
        else chosen.add(t.dataset.ch);
      } else if (t.dataset.all) {
        chosen = chosen.size === avail.length ? new Set() : new Set(avail.map((a) => a.id));
      } else if (t.dataset.lv) level = Number(t.dataset.lv) as Level;
      else if (t.dataset.go && chosen.size) {
        this.save.sim = { chapters: [...chosen], level };
        this.persist();
        return this.startSim([...chosen], level);
      }
      sync();
    });
    sync();
  }

  private startSim(chapters: string[], level: Level, exam = false, pal?: { skill: string | null }, ctest?: string, special?: { kind: 'repair' } | { kind: 'boss'; chapter: string } | { kind: 'ctf' }): void {
    const shell = buildWorld(this.save.handle!, () => this.simHint(true));
    const seed = (Date.now() ^ Math.floor(Math.random() * 2 ** 31)) >>> 0;
    // il motore: solo esercizi che chiedono cose già insegnate, al livello adatto
    const taught = this.taught();
    const palAllowed = (e: { skill: string } & Parameters<typeof palRequires>[0]) => eligible({ requires: palRequires(e).filter((k) => k !== e.skill) }, taught);
    const simAllowed = (ch: string, id: string, lv: Level) => eligible({ requires: genRequires(ch, id, lv) }, taught);
    const levelOf = (k: string) => this.levelOf(k);
    let drills: Drill[];
    let ctfLv: Level[] = [];
    if (ctest) {
      // parte pratica della verifica di capitolo: esercizi sulle competenze del capitolo, o le sue sfide
      const plan = practicalPlan(ctest);
      const n = practicalCount(ctest);
      // sfide del capitolo (un terzo, se ci sono), riparazioni (una, due dalla metà del corso), il resto dalla Palestra
      const nFix = plan.repair ? (n >= 7 ? 2 : 1) : 0;
      const nSim = plan.drills ? Math.max(1, Math.round(n / 3)) : 0;
      const fromSim = plan.drills ? generateSession(shell, [ctest], n >= 6 ? 2 : 1, seed, simAllowed, { count: nSim }) : [];
      const fromFix = plan.repair ? generateSession(shell, ['rip'], 2, seed + 3, simAllowed, { count: nFix, repairs: true }) : [];
      const fromPal = plan.pool.length ? generatePalestra(shell, { pool: plan.pool, count: n - fromSim.length - fromFix.length, seed, allowed: palAllowed, levelOf }) : [];
      // se la Palestra non basta, altre sfide del capitolo
      const more = plan.drills && fromPal.length + fromSim.length + fromFix.length < n ? generateSession(shell, [ctest], 1, seed + 7, simAllowed, { count: n - fromPal.length - fromSim.length - fromFix.length }) : [];
      drills = [...fromPal, ...fromSim, ...more, ...fromFix];
      pal = { skill: null };
    } else if (special?.kind === 'ctf') {
      // caccia alle flag: sfide di tre difficoltà sui capitoli completati, le più facili prima
      const avail = CHAPTERS.filter((ch) => GENERATORS[ch.id]?.length && ch.missions.some((m) => this.save.completed.includes(m.id))).map((c) => c.id);
      ctfLv = [];
      drills = [];
      for (const [lv, n] of [[1, 4], [2, 3], [3, 3]] as [Level, number][]) {
        const got = avail.length ? generateSession(shell, avail, lv, seed + lv * 31, simAllowed, { count: n }) : [];
        drills.push(...got);
        ctfLv.push(...got.map(() => lv));
      }
    } else if (special?.kind === 'repair') {
      drills = generateSession(shell, ['rip'], 2, seed, simAllowed, { count: 3, repairs: true });
    } else if (special?.kind === 'boss') {
      // sfida finale: sfide del capitolo e dei precedenti, mescolate, più una riparazione; nessun suggerimento
      const fromSim = generateSession(shell, chapters, 3, seed, simAllowed, { count: 5 });
      const fix = generateSession(shell, ['rip'], 3, seed + 1, simAllowed, { count: 1, repairs: true });
      drills = [...fromSim, ...fix];
    } else
      drills = pal
        ? generatePalestra(shell, pal.skill ? { skill: pal.skill, seed, allowed: palAllowed } : { pool: this.palestraPool(), seed, allowed: palAllowed, levelOf })
        : generateSession(shell, chapters, level, seed, simAllowed);
    if (!drills.length && ctest) {
      // niente da esercitare nel terminale con ciò che è stato insegnato: la parte pratica non blocca il capitolo
      recordPractical(this.save.chTests, ctest, 1, 1, today());
      this.persist();
      this.toast('Per questo capitolo non ci sono ancora simulazioni adatte: parte pratica considerata superata.');
      return this.showChapterTest(ctest);
    }
    if (!drills.length) {
      this.toast('Nessun esercizio adatto a ciò che hai studiato finora: prosegui il corso e torna qui.');
      return ctest ? this.showChapterTest(ctest) : pal ? this.showPalestra() : special ? this.showGames() : this.showSimSetup();
    }
    const term = new TerminalView(shell, (ev) => this.onSimEvents(ev));
    const isCtf = special?.kind === 'ctf';
    this.sim = { drills, idx: 0, started: Date.now(), special, level: special?.kind === 'boss' ? 3 : special ? 2 : level, chapters, results: [], hinted: drills.map(() => false), hintLevel: 0, term, shell, minimized: false, solvedNow: false, log: [], pal, ctest, exam: exam || isCtf ? { started: Date.now(), deadline: Date.now() + (isCtf ? CTF_MIN : EXAMS.pratico.minutes) * 60_000 } : null, ctfLv: isCtf ? ctfLv : undefined };
    const palName = ctest ? 'Verifica · parte pratica' : pal ? (pal.skill ? `Palestra · ${pal.skill}` : 'Palestra · allenamento misto') : '';
    if (pal) {
      term.system(`── ${palName} · ${drills.length} esercizi ──`, 'banner');
      term.system(drills.every((d) => d.pc) ? 'Ogni esercizio si apre sul PC Windows del cliente. Le risposte si inviano con "flag".' : `I file degli esercizi sono nelle cartelle pal/${ctest ? ' e sim/' : ''}. Le risposte si inviano con "flag".`, 'info');
      if (ctest) term.system('Vale come superato solo un esercizio risolto senza suggerimenti.', 'info');
    } else if (special?.kind === 'ctf') {
      term.system(`── CACCIA ALLE FLAG · ${drills.length} sfide · ${CTF_MIN} minuti ──`, 'banner');
      term.system(`Facili ${CTF_POINTS[1]} punti, medie ${CTF_POINTS[2]}, difficili ${CTF_POINTS[3]}. Con un suggerimento valgono la metà. Puoi saltare e tornare avanti.`, 'info');
    } else if (special?.kind === 'repair') {
      term.system(`── RIPARAZIONI · ${drills.length} sistemi rotti ──`, 'banner');
      term.system('Leggi l\'errore, trova la causa, ripara. Il lavoro si verifica dallo stato del sistema.', 'info');
    } else if (special?.kind === 'boss') {
      term.system(`── SFIDA FINALE · ${CHAPTERS.find((c) => c.id === special.chapter)?.title.toUpperCase()} · ${drills.length} prove, nessun suggerimento ──`, 'banner');
    } else term.system(exam ? `── ESAME · PROVA PRATICA · ${drills.length} sfide ──` : `── SIMULAZIONE · ${LEVELS[level].name.toUpperCase()} · ${drills.length} sfide ──`, 'banner');
    if (!pal) term.system(drills.every((d) => d.pc) ? 'Ogni sfida si apre sul PC Windows del cliente. Le risposte si inviano con "flag".' : 'I file delle sfide sono nella cartella sim/. Le risposte si inviano con "flag".', 'info');
    const node = el(html`
      <div class="screen mission mode-task operation sim">
        <header class="topbar">
          <button class="iconbtn" data-act="back" aria-label="Esci dalla simulazione">${ICONS.back}</button>
          <div class="tb-title">
            <div class="tb-kicker">${special?.kind === 'boss' ? 'Sfida finale · nessun suggerimento' : special?.kind === 'ctf' ? `CTF · ${CTF_MIN} minuti` : special ? 'Riparazioni' : pal ? palName : exam ? 'Esame · prova pratica' : `Simulazione · ${LEVELS[level].name}`}</div>
            <h1 class="tb-name">${special?.kind === 'boss' ? (CHAPTERS.find((c) => c.id === special.chapter)?.title ?? '') : special?.kind === 'ctf' ? 'Caccia alle flag a tempo' : special ? 'Leggi l\'errore, trova la causa, ripara' : pal ? 'Esercizi brevi, dati sempre nuovi' : exam ? `${EXAMS.pratico.count} sfide, ${EXAMS.pratico.minutes} minuti` : 'Sfide sempre diverse'}</h1>
          </div>
          <div class="tb-xp sim-score"></div>
        </header>
        <div class="stepbar"><span></span></div>
        <section class="lesson"></section>
        <section class="term-area"></section>
      </div>`);
    node.querySelector('.term-area')!.appendChild(term.el);
    node.querySelector('[data-act="back"]')!.addEventListener('click', () => {
      if (ctest) this.showChapterTest(ctest);
      else if (pal) this.showPalestra();
      else if (confirm('Uscire dalla simulazione? I progressi di questa partita andranno persi.')) (special ? this.showGames() : this.showSimSetup());
    });
    this.addManualButton(node);
    this.mount('sim', node);
    this.enterDrill();
    this.renderSim();
    if (exam || isCtf) {
      if (exam) term.system(`⏱ Prova d'esame: ${EXAMS.pratico.minutes} minuti, nessun suggerimento. Puoi saltare una sfida e andare avanti.`, 'info');
      this.timers.push(
        window.setInterval(() => {
          const st = this.sim;
          if (!st?.exam) return;
          this.updateSimScore();
          if (Date.now() >= st.exam.deadline) {
            st.term.system('⏱ Tempo scaduto.', 'err');
            while (st.results.length < st.drills.length) st.results.push('skip');
            this.finishSim();
          }
        }, 1000),
      );
    }
  }

  private renderSim(): void {
    const s = this.sim;
    const screen = this.root.querySelector<HTMLElement>('.screen.sim');
    if (!s || !screen) return;
    const d = s.drills[s.idx];
    const total = s.drills.length;
    const ok = s.results.filter((x) => x === 'ok').length;
    screen.querySelector<HTMLElement>('.stepbar span')!.style.width = `${(s.results.length / total) * 100}%`;
    void ok;
    this.updateSimScore();
    screen.classList.toggle('minimized', s.minimized);
    const chapter = CHAPTERS.find((c) => c.id === d.chapter);
    const rule = LEVELS[s.level].hints;
    const shown = d.hints.slice(0, s.hintLevel);
    const panel = screen.querySelector<HTMLElement>('.lesson')!;
    panel.innerHTML = html`
      <div class="step-head">
        <span class="step-kind k-task">${s.pal ? 'Esercizio' : 'Sfida'} ${s.idx + 1}/${total}</span>
        <span class="step-num">${s.pal && d.skill ? `${d.skill} · livello ${d.lv}` : chapter ? `cap ${chapter.code} · ${chapter.title}` : d.chapter === 'rip' ? 'riparazione' : ''}</span>
        <button class="iconbtn small" data-act="minimize" aria-label="Riduci pannello">${s.minimized ? '▾' : '▴'}</button>
      </div>
      <h2 class="step-title">${d.title}</h2>
      <div class="step-body">
        ${d.story ? `<div class="prose sim-story">${renderMarkup(d.story)}</div>` : ''}
        <div class="objective ${s.solvedNow ? 'complete' : ''}">
          <span class="o-label">${s.solvedNow ? 'Risolta' : 'Obiettivo'}</span>
          <span class="o-text">${renderMarkup(d.prompt)}</span>
        </div>
        ${shown.length ? `<ol class="hints">${shown.map((h) => `<li>${inline(h)}</li>`).join('')}</ol>` : ''}
      </div>
      <div class="step-actions">
        ${
          s.solvedNow
            ? ''
            : html`${rule !== 'none'
                ? `<button class="ghost" data-act="hint" ${s.hintLevel >= d.hints.length ? 'disabled' : ''}>Suggerimento${rule === 'cost' ? ' (−50%)' : ''}</button>`
                : ''}
              <button class="ghost" data-act="skip">Salta</button>
              <button class="ghost" data-act="terminal">Terminale ⌨</button>`
        }
      </div>`;
    annotateGlossary(panel.querySelector<HTMLElement>('.step-body')!, new Set());
    panel.onclick = (e) => {
      const act = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
      if (act === 'hint') {
        this.simHint(false);
        this.renderSim();
      } else if (act === 'skip') {
        s.term.system(`↷ Sfida saltata. La soluzione sarà nel riepilogo finale.`, 'info');
        this.learnFrom(drillSkills(s.drills[s.idx]), false, s.exam ? 'esame' : s.pal ? 'palestra' : 'simulazione', { error: 'saltato' });
        // feedback correttivo: nella Palestra, un esercizio diverso e guidato sullo stesso comando
        const sk = s.drills[s.idx].skill;
        if (s.pal && !s.ctest && sk && s.drills.length < 12) {
          const taught = this.taught();
          const more = generatePalestra(s.shell, {
            skill: sk,
            count: 1,
            seed: (Date.now() ^ s.drills.length) >>> 0,
            allowed: (e) => e.lv === 1 && e.id !== s.drills[s.idx].gid?.slice(4) && eligible({ requires: palRequires(e).filter((k) => k !== e.skill) }, taught),
          });
          if (more.length) {
            more[0].title = `${more[0].title} (di nuovo, guidato)`;
            s.drills.push(more[0]);
            s.hinted.push(false);
            s.term.system('Ti aggiungo in fondo un esercizio più semplice sullo stesso comando.', 'info');
          }
        }
        this.nextDrill('skip');
      } else if (act === 'terminal') {
        s.minimized = true;
        this.renderSim();
        s.term.focus();
      } else if (act === 'minimize') {
        s.minimized = !s.minimized;
        this.renderSim();
      }
    };
    if (!s.solvedNow && finePointer()) s.term.focus();
  }

  private updateSimScore(): void {
    const s = this.sim;
    const el = this.root.querySelector<HTMLElement>('.screen.sim .sim-score');
    if (!s || !el) return;
    const ok = s.results.filter((x) => x === 'ok').length;
    if (!s.exam) {
      el.textContent = `${ok}/${s.drills.length}`;
      return;
    }
    const left = Math.max(0, Math.round((s.exam.deadline - Date.now()) / 1000));
    el.textContent = `${s.ctfLv ? `${this.ctfPoints(s)} pt · ` : ''}⏱ ${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
    el.classList.toggle('low', left <= 300);
  }

  /** punti della caccia alle flag: per livello, metà con suggerimento */
  private ctfPoints(s: NonNullable<App['sim']>): number {
    return s.results.reduce((sum, r, i) => sum + (r === 'ok' ? (CTF_POINTS[s.ctfLv?.[i] ?? 1] * (s.hinted[i] ? 0.5 : 1)) : 0), 0);
  }

  private simHint(fromShell: boolean): string | null {
    const s = this.sim;
    if (!s || s.solvedNow) return null;
    const d = s.drills[s.idx];
    if (LEVELS[s.level].hints === 'none') return 'In modalità Difficile non ci sono suggerimenti. Puoi sempre usare "man" e "cheat".';
    const h = d.hints[Math.min(s.hintLevel, d.hints.length - 1)];
    if (s.hintLevel < d.hints.length) s.hintLevel++;
    s.hinted[s.idx] = true;
    if (!fromShell) s.log.push({ l: '', d: s.shell.cwd, s: s.idx, k: 'h' });
    if (fromShell) queueMicrotask(() => this.renderSim());
    return h;
  }

  private onSimEvents(events: ShellEvent[]): void {
    const s = this.sim;
    if (!s || s.solvedNow) return;
    const d = s.drills[s.idx];
    let solved = false;
    for (const ev of events) {
      if (ev.type === 'answer') {
        if (!d.answer) {
          s.term.system('Questa sfida non chiede una risposta: va fatto il lavoro richiesto.', 'info');
          continue;
        }
        if (answerMatches(ev.value, d.answer)) solved = true;
        else s.term.system('✘ Risposta non corretta, riprova.', 'err');
      } else if (d.check?.(ev, s.shell)) solved = true;
    }
    if (!solved && d.state && events.length) {
      try {
        solved = d.state(s.shell);
      } catch {
        solved = false;
      }
    }
    const wrong = !solved && events.some((ev) => ev.type === 'answer') && !!d.answer;
    const entry = entryOf(s.shell, s.idx, solved ? 'pass' : wrong ? 'wrong-answer' : null, events);
    if (entry) s.log.push(entry);
    const kind: ActivityKind = s.exam ? 'esame' : s.pal ? 'palestra' : 'simulazione';
    if (entry?.e && entry.l) this.learnFrom(skillsInLine(entry.l), false, kind, { error: errorKind(entry.e) });
    else if (wrong) this.learnFrom(drillSkills(d), false, kind, { error: 'risposta' });
    if (wrong) play('err');
    if (!solved) return;
    play('ok');
    s.solvedNow = true;
    {
      const used = s.log.filter((e) => e.s === s.idx && e.l && !e.e).flatMap((e) => skillsInLine(e.l));
      this.credit(used, s.exam ? 'esame' : s.pal ? (d.gid ?? 'pal') : `sim:${d.gid ?? d.title}`, s.hinted[s.idx] || s.hintLevel > 0, Math.round((Date.now() - s.started) / 1000));
    }
    s.term.system(`✔ ${s.pal ? 'ESERCIZIO RISOLTO' : 'SFIDA RISOLTA'} (${s.idx + 1}/${s.drills.length})`, 'ok');
    this.renderSim();
    setTimeout(() => this.nextDrill('ok'), 1100);
  }

  private nextDrill(result: 'ok' | 'skip'): void {
    const s = this.sim;
    if (!s) return;
    s.results.push(result);
    s.idx++;
    s.started = Date.now();
    s.hintLevel = 0;
    s.solvedNow = false;
    s.minimized = false;
    if (s.idx >= s.drills.length) return this.finishSim();
    s.term.system(`── ${s.pal ? 'Esercizio' : 'Sfida'} ${s.idx + 1}/${s.drills.length}: ${s.drills[s.idx].title.toUpperCase()} ──`, 'banner');
    this.enterDrill();
    this.renderSim();
  }

  /** Le sfide di supporto IT si giocano sul PC Windows che portano con sé; le altre nel deck. */
  private enterDrill(): void {
    const s = this.sim;
    if (!s) return;
    const d = s.drills[s.idx];
    if (d.pc) {
      openPcConsole(s.shell, d.pc, d.console);
      s.term.system(`Assistenza remota su ${d.pc.hostname} · ${d.console === 'ps' ? 'PowerShell' : 'prompt dei comandi'}.`, 'info');
    } else if (s.shell.remoteDepth > 0 || s.shell.ps) resetConsole(s.shell);
    s.term.updatePrompt();
  }

  private finishSim(): void {
    const s = this.sim!;
    const L = LEVELS[s.level];
    const ok = s.results.filter((r) => r === 'ok').length;
    let xp = 0;
    s.results.forEach((r, i) => {
      if (r === 'ok') xp += L.hints === 'cost' && s.hinted[i] ? L.xp / 2 : L.xp;
    });
    xp = Math.round(xp);
    if (s.pal) xp = ok * 5;
    const clean = s.results.filter((r, i) => r === 'ok' && !s.hinted[i]).length;
    if (s.ctest) {
      recordPractical(this.save.chTests, s.ctest, clean, s.drills.length, today());
      xp = clean * 10;
    }
    const ctf = s.ctfLv ? this.ctfPoints(s) : null;
    if (ctf !== null) {
      xp = Math.round(ctf / 20);
      if ((this.save.best.ctf ?? -1) < ctf) this.save.best.ctf = ctf;
    }
    const key = s.special?.kind === 'boss' ? `boss:${s.special.chapter}` : s.special ? (s.special.kind === 'ctf' ? 'ctf-count' : 'repair') : `sim-${s.level}`;
    const record = !s.pal && ok > 0 && (this.save.best[key] === undefined || ok > this.save.best[key]);
    if (record && !s.exam) this.save.best[key] = ok;
    const bossWon = s.special?.kind === 'boss' && clean >= Math.ceil(s.drills.length * 0.66);
    if (bossWon) xp += 60;
    const ex = s.ctfLv ? null : s.exam;
    const pct = Math.round((ok / s.drills.length) * 100);
    const passed = pct >= EXAMS.pratico.pass;
    if (ex) {
      const secs = Math.min(EXAMS.pratico.minutes * 60, Math.round((Date.now() - ex.started) / 1000));
      recordExam(this.save, { kind: 'pratico', day: today(), score: ok, total: s.drills.length, pct, passed, secs });
      if (passed) xp += 50;
    }
    this.save.xp += xp;
    if (clean > 0) track(this.save, 'drill', clean);
    if (ex) track(this.save, 'exam');
    this.persist();
    const rows = s.drills
      .map((d, i) => {
        const res = s.results[i];
        return html`
          <li class="finding ${res === 'ok' ? 'ok' : ''}">
            <span class="f-mark">${res === 'ok' ? '✔' : '✘'}</span>
            <div class="f-body">
              <div class="f-title">${d.title}</div>
              ${res !== 'ok'
                ? `<div class="f-explain"><p>Una soluzione possibile:</p><pre class="code">${d.solve.map((c) => c.replace(/[&<>]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[x]!)).join('\n')}</pre>${d.answer ? `<p>Risposta: <code>${inline(d.answer[0]).replace(/<\/?code>/g, '')}</code></p>` : ''}</div>`
                : ''}
            </div>
          </li>`;
      })
      .join('');
    const coach = s.log.some((e) => e.l) ? analyze(s.log, s.drills.length, 7) : null;
    const node = el(html`
      <div class="screen complete">
        <div class="panel">
          <div class="kicker">${s.special?.kind === 'boss' ? '// sfida finale di capitolo' : s.special?.kind === 'ctf' ? '// caccia alle flag a tempo' : s.special ? '// riparazioni' : s.ctest ? '// verifica di capitolo · parte pratica' : s.pal ? `// palestra · ${s.pal.skill ?? 'allenamento misto'}` : ex ? '// esame · prova pratica' : `// simulazione · ${L.name}`}</div>
          ${ex ? `<div class="ex-verdict ${passed ? 'ok' : 'ko'}">${passed ? 'SUPERATA' : 'NON SUPERATA'}</div>` : ''}
          <h2>${ok}/${s.drills.length} ${s.pal ? 'esercizi risolti' : 'sfide risolte'}${ex ? ` · ${pct}%` : ''}</h2>
          <div class="xp-gain">+${xp} XP</div>
          ${s.special?.kind === 'boss' ? `<div class="ex-verdict ${bossWon ? 'ok' : 'ko'}">${bossWon ? 'SFIDA VINTA' : 'NON ANCORA'}</div>` : ''}
          ${ctf !== null ? `<div class="ex-verdict ok">${ctf} PUNTI</div>` : ''}
          <div class="rank-now">${ctf !== null ? `${ctf >= (this.save.best.ctf ?? 0) ? 'Nuovo record personale!' : `Record: ${this.save.best.ctf} punti.`} Le sfide difficili valgono il triplo delle facili: con più pratica conviene affrontarle prima.` : s.special?.kind === 'boss' ? `${clean}/${s.drills.length} risolte senza aiuti: ne servivano ${Math.ceil(s.drills.length * 0.66)}. I dati cambiano a ogni tentativo: non si vince ricordando, si vince sapendo.` : s.ctest ? `${clean}/${s.drills.length} senza suggerimenti. ${clean / s.drills.length >= 0.75 ? '★ Parte pratica superata.' : 'Per la stella ne servono almeno tre quarti senza aiuti: riprova, gli esercizi cambiano.'}` : s.pal ? this.palestraVerdict(s.drills) : ex ? `Soglia ${EXAMS.pratico.pass}%. Le sfide non risolte hanno la soluzione qui sotto: provale di nuovo nelle Simulazioni.` : record ? 'Nuovo record personale per questo livello!' : this.save.best[key] !== undefined ? `Record: ${this.save.best[key]}/${s.drills.length}` : 'Riprova: ogni partita è diversa.'}</div>
          <ol class="findings">${rows}</ol>
          ${coach ? `<h3>Il parere di Nyx sul tuo lavoro</h3>${this.statsHtml(coach)}<div class="coach">${this.coachHtml(coach, 4)}</div>` : ''}
          <div class="step-actions">
            <button class="ghost" data-act="setup">${s.ctest ? 'Verifica' : s.pal ? 'Palestra' : ex ? 'Esami' : 'Impostazioni'}</button>
            <button class="next" data-act="again">${s.pal ? 'Altri esercizi ▸' : ex ? 'Un\'altra prova ▸' : 'Nuova partita ▸'}</button>
          </div>
        </div>
      </div>`);
    const chapters = s.chapters;
    const level = s.level;
    const pal = s.pal;
    const ctest = s.ctest;
    const special = s.special;
    this.sim = null;
    node.addEventListener('click', (e) => {
      const act = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
      if (act === 'setup') (special ? (special.kind === 'boss' ? this.showMap() : this.showGames()) : ctest ? this.showChapterTest(ctest) : pal ? this.showPalestra() : ex ? this.showExams() : this.showSimSetup());
      if (act === 'again') this.startSim(chapters, level, !!ex, ctest ? undefined : pal, ctest, special);
    });
    this.fillCoachCode(node);
    this.mount('sim-done', node);
  }

  // ------------------------------------------------------------- allenamento

  private showTraining(): void {
    const pool: { q: QuizStep; mission: string }[] = [];
    for (const m of allMissions())
      if (this.save.completed.includes(m.id))
        for (const st of m.steps) if (st.kind === 'quiz') pool.push({ q: st, mission: m.title });
    if (pool.length === 0) {
      this.page(
        'train',
        'Allenamento',
        '// ripasso',
        '<p class="empty">L\'allenamento ripropone a caso le domande delle missioni che hai completato, per fissare i concetti nella memoria. Completa la prima missione per iniziare.</p>',
      );
      return;
    }
    // mescola e prendi fino a 10 domande; anche le risposte vengono mescolate
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 10);
    const rounds = shuffled.map(({ q, mission }) => {
      const order = q.options.map((_, i) => i).sort(() => Math.random() - 0.5);
      return { q, mission, order };
    });
    let idx = 0;
    let score = 0;
    let answered = false;
    const node = this.page('train', 'Allenamento', '// ripasso', '<div class="train"></div>');
    const box = node.querySelector<HTMLElement>('.train')!;
    const render = () => {
      if (idx >= rounds.length) {
        const pct = Math.round((score / rounds.length) * 100);
        const msg =
          pct === 100 ? 'Perfetto. Nyx sarebbe fiera di te.' : pct >= 70 ? 'Ottimo lavoro, choom.' : 'Ripassa il Codex e riprova: la ripetizione è il segreto.';
        box.innerHTML = html`
          <div class="train-end">
            <div class="xp-gain">${score}/${rounds.length}</div>
            <p>${msg}</p>
            <div class="step-actions">
              <button class="ghost" data-t="map">Giochi</button>
              <button class="next" data-t="again">Ancora ▸</button>
            </div>
          </div>`;
        return;
      }
      const r = rounds[idx];
      answered = false;
      box.innerHTML = html`
        <div class="train-head"><span>Domanda ${idx + 1}/${rounds.length}</span><span>Punti: ${score}</span></div>
        <div class="train-src">da: ${inline(r.mission)}</div>
        <div class="question">${renderMarkup(r.q.question)}</div>
        <div class="options">
          ${r.order
            .map((oi, k) => `<button class="opt" data-o="${oi}"><span class="opt-key">${'ABCD'[k]}</span><span>${inline(r.q.options[oi])}</span></button>`)
            .join('')}
        </div>
        <div class="train-explain"></div>`;
    };
    box.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      const act = t.closest<HTMLElement>('[data-t]')?.dataset.t;
      if (act === 'map') return this.showGames();
      if (act === 'again') return this.showTraining();
      if (act === 'next') {
        idx++;
        render();
        box.scrollIntoView({ block: 'start' });
        return;
      }
      const opt = t.closest<HTMLElement>('[data-o]');
      if (!opt || answered) return;
      answered = true;
      const r = rounds[idx];
      const chosen = Number(opt.dataset.o);
      const right = chosen === r.q.correct;
      if (right) score++;
      box.querySelectorAll<HTMLButtonElement>('.opt').forEach((b) => {
        const o = Number(b.dataset.o);
        if (o === r.q.correct) b.classList.add('right');
        else if (o === chosen) b.classList.add('wrong');
        b.disabled = true;
      });
      box.querySelector('.train-explain')!.innerHTML = html`
        <div class="${right ? 'success' : 'feedback wrong'}">${right ? '' : '<p>Non era questa.</p>'}${renderMarkup(r.q.explain)}</div>
        <div class="step-actions"><button class="next" data-t="next">${idx + 1 < rounds.length ? 'Prossima ▸' : 'Risultato ▸'}</button></div>`;
    });
    render();
  }

  private showCodex(tab: 'glossario' | 'riepiloghi' = 'glossario'): void {
    const done = allMissions().filter((m) => this.save.completed.includes(m.id));
    const recaps = done.length
      ? done
          .map(
            (m) => html`
              <section class="codex-group">
                <h3>${m.title}</h3>
                <dl class="recap">
                  ${m.recap.map(([k, v]) => `<div><dt>${inline(k)}</dt><dd>${inline(v)}</dd></div>`).join('')}
                </dl>
              </section>`,
          )
          .join('')
      : `<p class="empty">Qui trovi il riepilogo di ogni missione completata: comandi e concetti. Completa la prima missione per sbloccare le prime voci.</p>`;
    const content = html`
      <div class="codex-tabs">
        <button class="${tab === 'glossario' ? 'on' : ''}" data-tab="glossario">Glossario</button>
        <button class="${tab === 'riepiloghi' ? 'on' : ''}" data-tab="riepiloghi">Riepiloghi delle missioni</button>
      </div>
      ${tab === 'glossario'
        ? `<p class="codex-note">Tutti i termini tecnici del corso, spiegati in parole semplici. Nelle lezioni i termini <span class="gl">sottolineati così</span> si possono toccare per leggere la spiegazione al volo.</p>${glossaryHtml()}`
        : recaps}`;
    const node = this.page('codex', 'Codex', '// glossario e comandi', content);
    bindGlossarySearch(node);
    node.querySelector('.codex-tabs')!.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-tab]')?.dataset.tab as 'glossario' | 'riepiloghi' | undefined;
      if (t && t !== tab) this.showCodex(t);
    });
  }

  // ------------------------------------------------------------- orientamento

  private showOrientation(): void {
    const o = (this.save.orient ??= { answers: {}, tastes: {} });
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    const pct = (v: number | null) => (v === null ? '—' : `${Math.round(v * 100)}%`);
    const answered = INTEREST.filter((q) => o.answers[q.id] !== undefined).length;
    const tasted = TRACKS.filter((t) => o.tastes[t.id]).length;
    // risultati delle attività che somigliano ai lavori
    const scene = this.save.best['scene:sc01'];
    const games = ['soc', 'phishing'].map((g) => this.save.best[g]).filter((x): x is number => x !== undefined);
    const extras: Partial<Record<TrackId, number | null>> = {
      dfir: scene !== undefined ? scene / Math.max(1, this.sceneOpen(OPERATIONS.find((x) => x.id === 'sc01')!).length) : null,
      soc: games.length ? games.reduce((a, b) => a + b, 0) / (games.length * 8) : null,
    };
    const rows = buildProfile(o, this.save.learn, extras);
    const ready = answered === INTEREST.length;
    const done = new Set(this.save.completed);
    const tasteRows = TRACKS.map((t) => {
      const r = o.tastes[t.id];
      return `<button class="opcard" data-taste="${t.id}"><span class="op-top"><span class="op-code">Assaggio · esplorazione</span><span class="op-xp">${r ? ['', 'non mi è piaciuto', 'così così', 'mi è piaciuto'][r[1]] : '3 domande'}</span></span><span class="op-title">${esc(t.name)}</span><span class="op-client">${esc(TASTES[t.id].title)}: ${esc(t.short)}</span></button>`;
    }).join('');
    const profile = !ready
      ? '<p class="small">Il profilo compare dopo il test degli interessi.</p>'
      : rows
          .map((r, i) => {
            const t = r.track;
            const chosen = o.choice === t.id;
            const practice = t.practice
              .map((p) => (done.has(p.after) ? `<button class="chip" data-prac="${p.act}">${esc(p.label)} ▸</button>` : `<span class="chip off">🔒 ${esc(p.label)}: dopo ${esc(findMission(p.after)?.mission.title ?? p.after)}</span>`))
              .join('');
            return html`
              <section class="dash track ${chosen ? 'chosen' : ''}">
                <div class="dash-head"><span class="kicker">${i === 0 ? '// il più vicino a te' : i === 1 ? '// compatibile' : `// ${i + 1}°`}</span><b>${esc(t.name)}</b>${chosen ? '<span class="rec">la tua scelta</span>' : ''}</div>
                <p class="small">${esc(t.short)}</p>
                <ul class="dims">
                  <li><span class="dim-name">Interesse</span><span class="dim-bar"><i style="width:${Math.round(r.interest * 100)}%"></i></span><span class="dim-val">${pct(r.interest)}</span></li>
                  <li><span class="dim-name">Assaggio</span><span class="dim-bar"><i style="width:${r.liked === null ? 0 : Math.round(r.liked * 100)}%"></i></span><span class="dim-val">${pct(r.liked)}</span></li>
                  <li><span class="dim-name">Capacità</span><span class="dim-bar"><i style="width:${r.ability.value === null ? 0 : Math.round(r.ability.value * 100)}%"></i></span><span class="dim-val">${pct(r.ability.value)}</span></li>
                </ul>
                <p class="small">${inline(explainRow(r))}</p>
                ${r.ability.strong.length ? `<p class="small">Già solide: ${r.ability.strong.map((k) => `<code>${esc(k)}</code>`).join(', ')}.</p>` : ''}
                ${r.ability.weak.length ? `<p class="small">Da migliorare: ${r.ability.weak.map((k) => `<code>${esc(k)}</code>`).join(', ')}.</p>` : ''}
                <details><summary>Una giornata tipo, cosa piace, cosa pesa</summary><ul class="small">${t.day.map((d) => `<li>${esc(d)}</li>`).join('')}</ul><p class="small"><b>Piace a</b>: ${esc(t.likes)}</p><p class="small"><b>Può pesare</b>: ${esc(t.hard)}</p></details>
                <div class="chips">${practice}</div>
                <div class="step-actions"><button class="${chosen ? 'ghost' : 'next'}" data-choose="${t.id}">${chosen ? 'Scelto ✔' : 'Scelgo questo percorso'}</button></div>
              </section>`;
          })
          .join('');
    const liked = TRACKS.filter((t) => (o.tastes[t.id]?.[1] ?? 0) === 3).map((t) => TASTES[t.id].title);
    const disliked = TRACKS.filter((t) => o.tastes[t.id]?.[1] === 1).map((t) => TASTES[t.id].title);
    const content = html`
      <div class="prose">${renderMarkup('Quale settore della sicurezza fa per te? Qui lo scopri mettendo insieme **tre cose diverse**, che restano separate: cosa ti **interessa**, cosa ti è **piaciuto** provare, e cosa hai **dimostrato** di saper fare nel corso.\n\n!! Non è un test psicologico né una prova scientifica di attitudine: è un aiuto a ragionare. L\'interesse non è capacità, e la capacità cresce con lo studio. **La scelta è tua**, e puoi cambiarla quando vuoi.')}</div>
      ${o.choice ? `<div class="step-actions"><button class="next" data-mentor="1">Apri il ${MENTOR_NAMES[o.choice]} ▸</button></div>` : ''}
      <h3>1 · I tuoi interessi</h3>
      <p class="small">${answered}/${INTEREST.length} risposte. Situazioni di tutti i giorni: non servono conoscenze tecniche e non ci sono risposte giuste.</p>
      <div class="step-actions"><button class="${ready ? 'ghost' : 'next'}" data-int="1">${answered ? 'Rifai il test' : 'Inizia il test'} ▸</button></div>
      <h3>2 · Prova i lavori</h3>
      <p class="small">Cinque assaggi di tre domande, uno per lavoro. Sono un'<b>esplorazione</b>: parlano di cose che il corso spiega più avanti, e ognuna ha la sua spiegazione. ${tasted}/5 fatti.</p>
      <div class="oplist">${tasteRows}</div>
      ${liked.length || disliked.length ? `<p class="small">${liked.length ? `Ti sono piaciuti: ${liked.map(esc).join(', ')}. ` : ''}${disliked.length ? `Meno graditi: ${disliked.map(esc).join(', ')}.` : ''}</p>` : ''}
      <h3>3 · Il tuo profilo</h3>
      ${profile}
      <p class="small">La capacità viene dal motore di apprendimento: precisione e autonomia sulle competenze tipiche di ogni lavoro, più i risultati della scena del crimine (DFIR) e dei giochi di triage (SOC). Diventa misurabile dopo qualche esercizio.</p>`;
    const node = this.page('orient', 'Orientamento', '// quale lavoro fa per te', content);
    node.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      const ch = t.closest<HTMLElement>('[data-choose]')?.dataset.choose as TrackId | undefined;
      if (ch) {
        o.choice = ch;
        o.second = rows.find((r) => r.track.id !== ch)?.track.id;
        this.persist();
        this.toast(`Percorso scelto: ${TRACKS.find((x) => x.id === ch)!.name}. Puoi cambiarlo quando vuoi.`);
        return this.showOrientation();
      }
      if (t.closest('[data-int]')) return this.runInterest();
      if (t.closest('[data-mentor]')) return this.showMentor();
      const taste = t.closest<HTMLElement>('[data-taste]')?.dataset.taste as TrackId | undefined;
      if (taste) return this.runTaste(taste);
      const prac = t.closest<HTMLElement>('[data-prac]')?.dataset.prac;
      if (prac === 'scene') return this.showOperation('sc01');
      if (prac === 'ops') return this.showOps();
      if (prac === 'game-soc') return this.showGame('soc');
      if (prac === 'game-phishing') return this.showGame('phishing');
      if (prac === 'sim') return this.showSimSetup();
      if (prac === 'palestra') return this.showPalestra();
    });
  }

  /** Il consiglio del mentore, calcolato dai dati del motore. */
  private mentorAdvice() {
    const choice = this.save.orient.choice!;
    const ctx = this.skillCtx();
    const next = missionsOf(this.camp).find((m) => !this.save.completed.includes(m.id) && isUnlocked(this.save, m.id));
    const found = next ? findMission(next.id) : null;
    const chName = (id: string) => {
      const c = CHAPTERS.find((x) => x.id === id);
      return c ? `${c.code} · ${c.title}` : id;
    };
    return tutor({
      track: choice,
      learn: this.save.learn,
      taught: ctx.intro,
      state: (k) => stateOf(ctx, k),
      completed: new Set(this.save.completed),
      day: today(),
      next: found ? { id: found.mission.id, title: found.mission.title, chapter: found.chapter.id, chapterTitle: chName(found.chapter.id) } : null,
      pendingTests: CHAPTERS.filter((c) => chapterComplete(c, this.save.completed) && !this.save.chTests[c.id]?.passed).map((c) => c.id),
      chapterTitle: chName,
      chapterDone: (id) => {
        const c = CHAPTERS.find((x) => x.id === id);
        return !!c && chapterComplete(c, this.save.completed);
      },
    });
  }

  private mentorCardHtml(): string {
    const m = this.mentorAdvice();
    const first = m.today[0];
    return html`<button class="tip mentor-card" data-act="mentor"><span class="tip-k">${m.name} · oggi</span><span class="tip-t">${first ? inline(first.text) : 'Niente di urgente: prosegui il corso.'}</span></button>`;
  }

  private runAdvice(a: Advice): void {
    const act = a.act;
    if (!act) return;
    if (act.kind === 'skill') return this.startSim([], 1, false, { skill: act.skill });
    if (act.kind === 'mission') return this.showMission(act.id);
    if (act.kind === 'chtest') return this.showChapterTest(act.chapter);
    if (act.act === 'scene') return this.showOperation('sc01');
    if (act.act === 'ops') return this.showOps();
    if (act.act === 'game-soc') return this.showGame('soc');
    if (act.act === 'game-phishing') return this.showGame('phishing');
    if (act.act === 'sim') return this.showSimSetup();
    if (act.act === 'palestra') return this.showPalestra();
  }

  private showMentor(): void {
    const choice = this.save.orient?.choice;
    if (!choice) return this.showOrientation();
    const m = this.mentorAdvice();
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    const job = JOBS[choice];
    const chName = (id: string) => {
      const c = CHAPTERS.find((x) => x.id === id);
      return c ? `${c.code} · ${c.title}` : id;
    };
    const link = (s: { label: string; url: string }) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`;
    const content = html`
      <div class="prose">${renderMarkup(`@nyx: Da oggi ti segue il **${m.name}**. Guarda i tuoi dati veri: cosa hai studiato, cosa sbagli, cosa stai per dimenticare. Non ti propone mai cose che il corso non ti ha ancora spiegato. La base comune resta per tutti: il percorso decide solo dove scavare di più.`)}</div>
      <h3>Oggi</h3>
      <ol class="advice">${m.today.map((a, i) => `<li>${inline(a.text)}${a.act ? ` <button class="linkbtn" data-adv="${i}">vai ▸</button>` : ''}</li>`).join('') || '<li>Niente di urgente: prosegui il corso.</li>'}</ol>
      <h3>Per il tuo lavoro</h3>
      <p class="small">${m.strong.length ? `Già solide: ${m.strong.map((k) => `<code>${esc(k)}</code>`).join(', ')}. ` : ''}${m.gaps.length ? `Da rinforzare: ${m.gaps.map((k) => `<code>${esc(k)}</code>`).join(', ')}.` : 'Nessuna lacuna sulle competenze già insegnate.'}</p>
      ${m.upcoming.length ? `<p class="small">I prossimi capitoli centrali per te: ${m.upcoming.map(esc).join(' · ')}.</p>` : ''}
      <details class="dash"><summary>Gli argomenti del percorso, e dove li trovi</summary><ul class="small">${TOPICS[choice].map(([t, c]) => `<li>${esc(t)}: ${c ? esc(chName(c)) : '<i>non ancora nel corso: arriverà più avanti</i>'}</li>`).join('')}</ul></details>
      <h3>Il lavoro in Italia</h3>
      <p class="small">Dati raccolti il ${JOBS_CHECKED} da fonti pubbliche. Sono <b>indicativi</b>: ${esc(job.kind)}.</p>
      <ul class="small">
        <li><b>Ruoli</b>: ${job.roles.map(esc).join('; ')}</li>
        <li><b>RAL junior</b>: ${job.junior ? esc(job.junior) : 'nessun dato affidabile trovato'}${job.later ? `; ${esc(job.later)}` : ''}</li>
        <li><b>Senza laurea</b>: ${esc(job.noDegree)}</li>
        <li><b>Certificazioni apprezzate</b>: ${job.certs.map(esc).join('; ')}</li>
        <li><b>Remoto o ibrido</b>: ${esc(job.remote)}</li>
      </ul>
      <p class="small">${esc(MARKET.shortage)} ${esc(MARKET.north)} ${esc(MARKET.referrals)}</p>
      <p class="small"><b>Torino e Piemonte</b>: ${esc(MARKET.torino)}</p>
      <p class="small"><b>Attenzione</b>: ${esc(MARKET.caution)}</p>
      <details><summary>Fonti</summary><ul class="small">${[...job.sources, ...MARKET.sources].map(link).join('')}</ul></details>
      <div class="step-actions"><button class="ghost" data-orient="1">Cambia percorso</button></div>`;
    const node = this.page('mentor', m.name, `// ${m.track.name}`, content);
    node.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      const i = t.closest<HTMLElement>('[data-adv]')?.dataset.adv;
      if (i !== undefined) return this.runAdvice(m.today[Number(i)]);
      if (t.closest('[data-orient]')) return this.showOrientation();
    });
  }

  private runInterest(): void {
    const o = this.save.orient;
    let i = 0;
    const node = this.page('orient-test', 'Interessi', '// nessuna risposta giusta', '<div class="train"></div>');
    const box = node.querySelector<HTMLElement>('.train')!;
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    const render = () => {
      if (i >= INTEREST.length) {
        this.persist();
        return this.showOrientation();
      }
      const q = INTEREST[i];
      box.innerHTML = html`
        <div class="train-head"><span>${i + 1}/${INTEREST.length}</span></div>
        <h3>${esc(q.question)}</h3>
        <div class="why-opts">${q.options.map((op, k) => `<button class="opt ${o.answers[q.id] === k ? 'picked' : ''}" data-a="${k}">${esc(op.text)}</button>`).join('')}</div>`;
    };
    box.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a;
      if (a === undefined) return;
      o.answers[INTEREST[i].id] = Number(a);
      i++;
      render();
      this.root.scrollTop = 0;
    });
    render();
  }

  private runTaste(id: TrackId): void {
    const o = this.save.orient;
    const taste = TASTES[id];
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    let i = -1;
    let right = 0;
    let order: number[] = [];
    const node = this.page('orient-taste', taste.title, `// assaggio · ${TRACKS.find((t) => t.id === id)!.name}`, '<div class="train"></div>');
    const box = node.querySelector<HTMLElement>('.train')!;
    const render = () => {
      if (i < 0) {
        box.innerHTML = html`<div class="prose"><p>${esc(taste.intro)}</p><p class="small">È un'esplorazione: non serve sapere niente, e dopo ogni risposta trovi la spiegazione.</p></div><div class="step-actions"><button class="next" data-n="1">Inizia ▸</button></div>`;
        return;
      }
      if (i >= taste.steps.length) {
        box.innerHTML = html`
          <p><b>${right}/${taste.steps.length}</b> scelte come le farebbe chi fa questo lavoro.</p>
          <h3>Ti è piaciuto?</h3>
          <div class="why-opts">
            <button class="opt" data-like="3">Sì, ne vorrei fare di più</button>
            <button class="opt" data-like="2">Così così</button>
            <button class="opt" data-like="1">No, non fa per me</button>
          </div>`;
        return;
      }
      const st = taste.steps[i];
      order = st.options.map((_, k) => k).sort(() => Math.random() - 0.5);
      box.innerHTML = html`
        <div class="train-head"><span>${i + 1}/${taste.steps.length}</span></div>
        <h3>${esc(st.text)}</h3>
        <div class="why-opts">${order.map((k) => `<button class="opt" data-o="${k}">${esc(st.options[k])}</button>`).join('')}</div>
        <div class="train-explain"></div>`;
    };
    box.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('[data-n]')) {
        i++;
        render();
        this.root.scrollTop = 0;
        return;
      }
      const like = t.closest<HTMLElement>('[data-like]')?.dataset.like;
      if (like) {
        o.tastes[id] = [right, Number(like)];
        this.persist();
        return this.showOrientation();
      }
      const b = t.closest<HTMLElement>('[data-o]');
      if (!b || i < 0 || i >= taste.steps.length || box.querySelector('.train-explain')!.innerHTML) return;
      const st = taste.steps[i];
      const pick = Number(b.dataset.o);
      const ok = pick === st.correct;
      if (ok) right++;
      box.querySelectorAll<HTMLButtonElement>('[data-o]').forEach((x) => {
        const v = Number(x.dataset.o);
        if (v === st.correct) x.classList.add('right');
        else if (v === pick) x.classList.add('wrong');
        x.disabled = true;
      });
      box.querySelector('.train-explain')!.innerHTML = html`<div class="${ok ? 'success' : 'feedback wrong'}"><p>${esc(st.explain)}</p></div><div class="step-actions"><button class="next" data-n="1">${i + 1 < taste.steps.length ? 'Avanti ▸' : 'Fine ▸'}</button></div>`;
    });
    render();
  }

  private showCareer(): void {
    const content = html`
      <div class="prose">${renderMarkup(CAREER.intro)}</div>
      ${CAREER.phases
        .map(
          (p) => html`
            <section class="phase">
              <h3>${p.title}</h3>
              <ul class="res">
                ${p.items.map(([n, d]) => `<li><b>${inline(n)}</b><span>${inline(d)}</span></li>`).join('')}
              </ul>
            </section>`,
        )
        .join('')}
      <section class="phase">
        <h3>I ruoli</h3>
        <ul class="res">${CAREER.roles.map(([n, d]) => `<li><b>${n}</b><span>${inline(d)}</span></li>`).join('')}</ul>
      </section>
      <div class="prose">${renderMarkup(CAREER.advice)}</div>
      <h3 id="trucchi">Trucchi del mestiere</h3>
      ${['Terminale', 'Metodo', 'Studio', 'Lavoro', 'Sicurezza personale']
        .map(
          (a) => html`
            <section class="phase">
              <h3 class="sub">${a}</h3>
              <ul class="res">${TIPS.filter((t) => t.area === a)
                .map((t) => `<li><span class="tip-li">${inline(t.text)}</span></li>`)
                .join('')}</ul>
            </section>`,
        )
        .join('')}`;
    this.page('career', 'Carriera', '// dal gioco al lavoro', content);
  }

  private cloudHtml(): string {
    const cfg = loadCloud();
    const web = 'https://xhasher.github.io/Netrunning_APP/';
    if (cfg) {
      const when = cfg.lastSync ? new Date(cfg.lastSync).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' }) : 'mai';
      const err = cfg.lastError ? `<p class="small cloud-err">${cfg.lastError === 'auth' ? 'Il token non è più valido: scollega e collega di nuovo con un token nuovo.' : inline(cfg.lastError)}</p>` : '';
      return html`
        <p>Collegato a GitHub come <b>${cfg.login ?? '...'}</b>. Questo dispositivo: <b>${deviceName()}</b>.</p>
        <p class="small">Ultima sincronizzazione: ${when}.${cfg.remoteAt ? ` Prima di allora il cloud era stato aggiornato da <b>${cfg.remoteDevice ?? '?'}</b> il ${new Date(cfg.remoteAt).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}.` : ''}</p>
        <p class="small">Progressi in questo dispositivo: ${describeSave(this.save)}.</p>
        ${err}
        <p class="small">I progressi si sincronizzano da soli: all'avvio, pochi secondi dopo ogni salvataggio, quando lasci o riapri il gioco e ogni minuto mentre giochi. Quando arrivano progressi da un altro dispositivo compare un avviso in alto. Versione da browser: <a href="${web}" target="_blank" rel="noopener">${web}</a></p>
        <div class="step-actions">
          <button class="ghost" data-act="cloud-sync">Sincronizza ora</button>
          <button class="ghost" data-act="cloud-off">Scollega</button>
        </div>`;
    }
    return html`
      <p class="small">Puoi giocare anche dal PC, nel browser, all'indirizzo <a href="${web}" target="_blank" rel="noopener">${web}</a>. Per avere gli stessi progressi su telefono e PC, collega su entrambi lo stesso account GitHub (gratuito): il gioco salva i progressi in un tuo <b>Gist privato</b>, un piccolo file nel tuo account. Nessun altro server, nessun dato altrove.</p>
      <details class="mem-how">
        <summary>Come ottenere il token (una volta sola, 2 minuti)</summary>
        <div class="prose">
          <ol>
            <li>Su github.com, accedi e apri <b>Settings</b> (dal menu della tua foto) → <b>Developer settings</b> → <b>Personal access tokens</b> → <b>Tokens (classic)</b>.</li>
            <li>Tocca <b>Generate new token (classic)</b>. Nome: <code>Netrunning</code>. Scadenza: quella che preferisci.</li>
            <li>Spunta <b>solo</b> la casella <b>gist</b>. Nient'altro: così il token può toccare solo i Gist, non i tuoi repository.</li>
            <li>Tocca <b>Generate token</b> e copia il codice (inizia con <code>ghp_</code>). GitHub te lo mostra una volta sola.</li>
            <li>Incollalo qui sotto, su <b>ogni</b> dispositivo (telefono e PC). Puoi usare lo stesso token.</li>
          </ol>
          <p>Il token resta salvato solo sul dispositivo. Trattalo come una password: non condividerlo. Se lo perdi o temi che qualcuno l'abbia visto, cancellalo da GitHub e creane uno nuovo.</p>
        </div>
      </details>
      <input class="mem-input code cloud-token" type="password" placeholder="ghp_..." autocapitalize="off" autocomplete="off" spellcheck="false" />
      <div class="step-actions"><button class="next" data-act="cloud-connect">Collega e sincronizza</button></div>
      <p class="small">Se su GitHub ci sono già progressi (da un altro dispositivo), vengono <b>uniti</b> a quelli di qui: missioni, XP, Memoria ed esami si sommano, niente va perso.</p>`;
  }

  private showSettings(): void {
    const content = html`
      <section class="setting">
        <h3>Dimensione del testo</h3>
        <div class="font-row">
          <button class="ghost" data-act="font-" aria-label="Testo più piccolo">A−</button>
          <span class="font-val">${Math.round(this.save.fontScale * 100)}%</span>
          <button class="ghost" data-act="font+" aria-label="Testo più grande">A+</button>
        </div>
        <p class="sample">Esempio: <code>ls -la ~/missioni</code></p>
      </section>
      <section class="setting">
        <h3>Allenare la memoria</h3>
        <label class="toggle">
          <input type="checkbox" data-act="hideknown" ${this.save.hideKnown ? 'checked' : ''} />
          <span>Nei compiti, nascondi i comandi che hai già usato (si vedono toccandoli)</span>
        </label>
        <label class="toggle">
          <input type="checkbox" data-act="warmup" ${this.save.warmup ? 'checked' : ''} />
          <span>Ripasso lampo: tre domande sulle missioni precedenti prima di iniziarne una nuova</span>
        </label>
        <p class="small">Comandi che conosci: ${this.save.known.filter((k) => MANPAGES[k]).length}</p>
      </section>
      <section class="setting">
        <h3>Statistiche di studio</h3>
        <p class="small">Facoltative e spente di serie. Restano solo su questo dispositivo: non entrano nel backup né nella sincronizzazione.</p>
        <button class="ghost" data-act="stats-open">Apri le statistiche ▸</button>
      </section>
      <section class="setting">
        <h3>Effetti visivi</h3>
        <label class="toggle">
          <input type="checkbox" data-act="effects" ${this.save.effects !== false ? 'checked' : ''} />
          <span>Transizioni e animazioni (si spengono da sole se il telefono è impostato per ridurre il movimento)</span>
        </label>
      </section>
      <section class="setting">
        <h3>Accessibilità</h3>
        <label class="toggle">
          <input type="checkbox" data-a11y="contrast" ${this.save.a11y?.contrast ? 'checked' : ''} />
          <span><b>Alto contrasto</b>: testo bianco pieno, bordi marcati, niente bagliori. Per il terminale c'è anche il tema gratuito "Alto contrasto" nel negozio.</span>
        </label>
        <label class="toggle">
          <input type="checkbox" data-a11y="motion" ${this.save.a11y?.motion ? 'checked' : ''} />
          <span><b>Riduci il movimento</b>: niente animazioni, scorrimenti morbidi o lampeggi, anche se il telefono non lo chiede.</span>
        </label>
        <label class="toggle">
          <input type="checkbox" data-a11y="readable" ${this.save.a11y?.readable ? 'checked' : ''} />
          <span><b>Testo più leggibile</b>: più spazio tra lettere e righe, niente titoletti tutti in maiuscolo.</span>
        </label>
        <p class="small">La dimensione del testo si regola in cima a questa pagina, fino al 160%. Ogni informazione data con un colore è anche scritta (✓, ✗, stato a parole), e i lettori di schermo leggono etichette per pulsanti, grafici e mappe.</p>
      </section>
      <section class="setting">
        <h3>Suoni</h3>
        <label class="toggle">
          <input type="checkbox" data-act="sound" ${this.save.sound ? 'checked' : ''} />
          <span>Suoni discreti per risposte giuste e sbagliate, passi completati e allarmi. Spenti di serie; nessun suono parte senza un tuo tocco.</span>
        </label>
      </section>

      <section class="setting cloud">
        <h3>Gioca su più dispositivi</h3>
        ${this.cloudHtml()}
        <div class="cloud-msg small" aria-live="polite"></div>
      </section>
      <section class="setting">
        <h3>Backup dei progressi</h3>
        <p class="small">Il codice contiene i tuoi progressi e i file del deck. Copialo e conservalo (un messaggio a te stesso, un file di note): se dovrai reinstallare l'app, lo incolli qui e riparti da dove eri.</p>
        <div class="step-actions">
          <button class="ghost" data-act="backup-show">Mostra codice</button>
          <button class="ghost" data-act="backup-restore">Ripristina da codice</button>
        </div>
        <textarea class="backup-box" rows="5" placeholder="Il codice appare qui. Per ripristinare, incollalo qui e tocca «Ripristina da codice»." spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
        <div class="backup-msg small" aria-live="polite"></div>
      </section>
      <section class="setting">
        <h3>Recupera progressi</h3>
        <p class="small">Hai cambiato versione dell'app e riparti da zero? Segna come già svolti i capitoli che hai completato prima. Ricevi gli XP corrispondenti e le Operazioni collegate si sbloccano.</p>
        <div class="font-row">
          <select class="skip-select" aria-label="Capitoli già completati">
            ${chaptersOf(this.camp).map((ch) => `<option value="${ch.id}">Fino al capitolo ${ch.code} · ${ch.title}</option>`).join('')}
          </select>
          <button class="ghost" data-act="skip-to">Segna</button>
        </div>
      </section>
      <section class="setting">
        <h3>Segnalazioni</h3>
        <p class="small">Hai trovato una domanda sbagliata o ambigua? Tocca «⚑ Segnala un errore» sotto la sua spiegazione (negli esami, nelle verifiche e nei ripassi). Le segnalazioni restano qui: copiale o condividile con chi cura il corso.</p>
        ${
          (this.save.reports ?? []).length
            ? `<ul class="rep-list">${(this.save.reports ?? [])
                .slice()
                .reverse()
                .map((r) => `<li><b>${esc(REASON_LABEL[r.reason])}</b><br><span class="small">${esc(r.date)} · ${esc(r.where)} · v${esc(r.ver)}</span><br>${esc(r.q)}${r.note ? `<br><i>${esc(r.note)}</i>` : ''}</li>`)
                .join('')}</ul>
        <div class="step-actions">
          <button class="ghost" data-act="rep-copy">Copia tutte</button>
          ${'share' in navigator ? '<button class="ghost" data-act="rep-share">Condividi</button>' : ''}
          <button class="ghost" data-act="rep-clear">Svuota</button>
        </div>
        <div class="rep-msg small" aria-live="polite"></div>`
            : '<p class="small"><i>Nessuna segnalazione.</i></p>'
        }
        <details class="mem-how errata"><summary>Registro delle correzioni (${ERRATA.length})</summary>
          <ul class="rep-list">${ERRATA.map((e) => `<li><b>v${esc(e.ver)} · ${esc(e.where)}</b><br>${inline(e.what)}</li>`).join('')}</ul>
        </details>
      </section>
      <section class="setting">
        <h3>Profilo</h3>
        <p>Handle: <b>${this.save.handle}</b> · ${this.save.xp} XP · ${this.save.completed.length} missioni completate</p>
        <button class="danger" data-act="reset">Cancella tutti i progressi</button>
      </section>
      <section class="setting">
        <h3>Informazioni</h3>
        <p class="small">Night City Netrunning v${__APP_VERSION__} · corso di ethical hacking in italiano. Tutti i sistemi, le reti e i personaggi del gioco sono simulati o inventati. Le conoscenze di sicurezza vanno usate solo su sistemi propri o con autorizzazione scritta.</p>
      </section>`;
    const node = this.page('settings', 'Opzioni', '// impostazioni', content);
    node.addEventListener('click', (e) => {
      const act = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
      if (act === 'hideknown') {
        this.save.hideKnown = (e.target as HTMLInputElement).checked;
        this.persist();
        return;
      }
      if (act === 'warmup') {
        this.save.warmup = (e.target as HTMLInputElement).checked;
        this.persist();
        return;
      }
      if (act === 'cloud-connect' || act === 'cloud-sync') {
        const msgEl = node.querySelector<HTMLElement>('.cloud-msg')!;
        let cfg = loadCloud();
        if (act === 'cloud-connect') {
          const token = node.querySelector<HTMLInputElement>('.cloud-token')!.value.trim();
          if (!/^(ghp_|github_pat_)\w{20,}/.test(token)) {
            msgEl.textContent = 'Il token non sembra valido: deve iniziare con ghp_ (classico) o github_pat_ (a grana fine).';
            return;
          }
          cfg = { token };
        }
        if (!cfg) return;
        msgEl.textContent = 'Sincronizzazione in corso...';
        void this.syncNow(false, { ...cfg, lastError: undefined }).then((m) => {
          if (this.screen !== 'settings') return;
          this.showSettings();
          const el2 = this.root.querySelector<HTMLElement>('.cloud-msg');
          if (el2) el2.textContent = m;
          this.root.querySelector('.cloud')?.scrollIntoView({ block: 'start' });
        });
        return;
      }
      if (act === 'cloud-off') {
        if (!confirm('Scollegare questo dispositivo dal salvataggio nel cloud? I progressi restano sia qui sia su GitHub.')) return;
        saveCloud(null);
        this.showSettings();
        return;
      }
      const a11y = (e.target as HTMLElement).dataset?.a11y as 'contrast' | 'motion' | 'readable' | undefined;
      if (a11y) {
        this.save.a11y = { ...(this.save.a11y ?? {}), [a11y]: (e.target as HTMLInputElement).checked };
        this.applyFx();
        this.persist();
      }
      if (act === 'sound') {
        this.save.sound = (e.target as HTMLInputElement).checked;
        setSound(this.save.sound);
        this.persist();
        play('ok');
      }
      if (act === 'effects') {
        this.save.effects = (e.target as HTMLInputElement).checked;
        this.persist();
        this.applyFx();
        return;
      }
      const box = node.querySelector<HTMLTextAreaElement>('.backup-box')!;
      const msg = node.querySelector<HTMLElement>('.backup-msg')!;
      if (act === 'stats-open') return this.showStats();
      if (act === 'rep-copy' || act === 'rep-share') {
        const text = reportsText(this.save.reports ?? []);
        const msg = node.querySelector<HTMLElement>('.rep-msg');
        if (act === 'rep-share' && navigator.share) navigator.share({ title: 'Segnalazioni', text }).catch(() => {});
        else
          navigator.clipboard?.writeText(text).then(
            () => msg && (msg.textContent = 'Copiate negli appunti.'),
            () => msg && (msg.textContent = 'Copia non riuscita: tieni premuto sul testo per selezionarlo.'),
          );
        return;
      }
      if (act === 'rep-clear') {
        if (!confirm('Cancellare tutte le segnalazioni?')) return;
        this.save.reports = [];
        this.persist();
        return this.showSettings();
      }
      if (act === 'backup-show') {
        this.persistDeck();
        const code = makeBackup(this.save, this.deckData() ?? loadDeck());
        box.value = code;
        box.select();
        let copied = false;
        try {
          navigator.clipboard?.writeText(code)?.catch(() => {});
          copied = !!navigator.clipboard;
        } catch {
          copied = false;
        }
        msg.textContent = copied ? 'Codice copiato negli appunti. Incollalo in un posto sicuro.' : 'Seleziona tutto il testo e copialo in un posto sicuro.';
        return;
      }
      if (act === 'backup-restore') {
        const parsed = parseBackup(box.value);
        if (!parsed) {
          msg.textContent = 'Codice non valido: incollalo per intero, deve iniziare con NCB1:';
          return;
        }
        if (!confirm(`Ripristinare il backup di «${parsed.save.handle ?? '?'}» (${parsed.save.xp} XP, ${parsed.save.completed.length} missioni)? I progressi attuali verranno sostituiti.`)) return;
        this.save = migrateProgress(parsed.save);
        this.persist();
        if (parsed.deck && typeof parsed.deck === 'object') saveDeck(parsed.deck);
        this.shell = null;
        this.term = null;
        this.applyFont();
        this.showMap();
        return;
      }
      if (act === 'skip-to') {
        const upTo = node.querySelector<HTMLSelectElement>('.skip-select')!.value;
        const camps = chaptersOf(campaignOf(upTo));
        const idx = camps.findIndex((c) => c.id === upTo);
        const missions = camps.slice(0, idx + 1).flatMap((c) => c.missions).filter((m) => !this.save.completed.includes(m.id));
        if (!missions.length) {
          msg.textContent = 'Quei capitoli risultano già completati.';
          return;
        }
        if (!confirm(`Segnare come completate ${missions.length} missioni? Riceverai ${missions.reduce((a, m) => a + m.xp, 0)} XP.`)) return;
        for (const m of missions) {
          this.save.completed.push(m.id);
          this.save.xp += m.xp;
          delete this.save.progress[m.id];
        }
        this.persist();
        this.showMap();
        return;
      }
      if (act === 'font+' || act === 'font-') {
        const v = Math.round((this.save.fontScale + (act === 'font+' ? 0.1 : -0.1)) * 10) / 10;
        this.save.fontScale = Math.min(1.6, Math.max(0.8, v));
        this.persist();
        this.applyFont();
        node.querySelector('.font-val')!.textContent = `${Math.round(this.save.fontScale * 100)}%`;
      } else if (act === 'reset') {
        const cloudOn = !!loadCloud();
        if (confirm(`Vuoi davvero cancellare tutti i progressi? Non si può annullare.${cloudOn ? '\n\nQuesto dispositivo verrà anche scollegato dal salvataggio nel cloud (che resta su GitHub): se lo ricolleghi, i progressi del cloud torneranno.' : ''}`)) {
          if (cloudOn) saveCloud(null);
          clearSave();
          clearDeck();
          this.save = loadSave();
          this.shell = null;
          this.term = null;
          this.applyFont();
          this.showTitle();
        }
      }
    });
  }
}
