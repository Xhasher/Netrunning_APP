// Campagna ETHICAL HACKING · capitolo H1 · Il terminale di chi indaga.
// La clinica di Little Europe, colpita dal ransomware, affida alla Ghostline (con il consenso firmato
// della direttrice) la copia del suo server. Chi gioca impara Linux indagando: percorsi,
// manuale, utenti e permessi, ricerca nei file e nei log, pipe, e un quaderno d'indagine.
// La scoperta: MedNet installa su ogni portale un account di supporto con i poteri di root
// e la stessa password per tutti i clienti. È da lì che è entrato Ghiaccio Nero.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { Chapter } from '../game/types';
import { CHAIN_EH, chainMission } from './chain';

const V = 27;
const isCmd = (name: string) => (ev: ShellEvent) => ev.type === 'command' && ev.name === name && ev.ok;
const fileHas = (sh: Shell, rel: string, re: RegExp) => {
  const f = sh.fs.get(`${sh.home}/${rel}`);
  return !!f && f.type === 'file' && re.test(f.content);
};

/** La copia del server della clinica, nella cartella clinica/ della home. */
export function addClinicaFiles(sh: Shell): void {
  const mine = { owner: sh.user, group: sh.user };
  const w = (rel: string, lines: string[], perms?: string) => sh.localFs.writeFile(`${sh.home}/clinica/${rel}`, lines.join('\n') + '\n', { ...mine, perms });
  w('LEGGIMI.txt', [
    'CLINICA DI KABUKI · AUTORIZZAZIONE',
    '',
    'Io sottoscritta, dott.ssa Ayumi Mori, direttrice della Clinica di Little Europe, affido al Collettivo Ghostline una copia completa del server della clinica, fatta il giorno dopo l\'attacco.',
    '',
    'Scopo: capire come sono entrati e cosa hanno toccato.',
    'Perimetro: solo questa copia. Il server vero resta spento, in mano alla Polizia Postale.',
    'Nota del tecnico: i file di configurazione sono stati esportati come testo (passwd.txt è /etc/passwd).',
    'I dati dei pazienti non si leggono, non si copiano, non si portano fuori.',
    '',
    'Firmato: Ayumi Mori',
  ]);
  w('etc/passwd.txt', [
    'root:x:0:0:root:/root:/bin/bash',
    'daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin',
    'www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin',
    'syslog:x:104:110::/home/syslog:/usr/sbin/nologin',
    'ayumi:x:1000:1000:Ayumi Mori:/home/ayumi:/bin/bash',
    'reception:x:1001:1001:Reception:/home/reception:/bin/bash',
    'mednet:x:0:0:MedNet supporto remoto:/opt/mednet:/bin/bash',
  ]);
  w('opt/mednet/config.ini', [
    '# MedNet Portale Prenotazioni 4.2 - configurazione',
    '[portale]',
    'admin_user=admin',
    'admin_pass=mednet123',
    '',
    '[supporto]',
    '# account di assistenza remota MedNet: NON MODIFICARE',
    '# (stessa password su tutte le installazioni, per comodità dei tecnici)',
    'utente=mednet',
    'password=Supporto2039!',
  ], 'rw-rw-rw-');
  w('opt/mednet/README.txt', ['MedNet Portale Prenotazioni 4.2', 'Assistenza: supporto@mednet.nc', 'Installazione standard eseguita dal tecnico MedNet.']);
  w('opt/mednet/backup/config.ini.old', ['# copia di config.ini prima dell\'aggiornamento', 'admin_pass=mednet123', 'password=Supporto2039!'], 'rw-r--r--');
  w('home/ayumi/promemoria.txt', ['Chiedere a MedNet perché il portale è così lento.', 'Rinnovare il contratto di assistenza (scade a dicembre).']);
  w('home/reception/turni.txt.old', ['Turni reception di novembre (copia)']);
  const log: string[] = [];
  const t = (h: number, m: number, s: number) => `[02/Dic/2045:${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} +0100]`;
  const req = (ip: string, h: number, m: number, s: number, path: string, code: number) => log.push(`${ip} - - ${t(h, m, s)} "GET ${path} HTTP/1.1" ${code} ${code === 200 ? 2048 : 312}`);
  req('10.30.0.21', 9, 2, 11, '/', 200);
  req('10.30.0.21', 9, 2, 40, '/prenota.php', 200);
  req('10.30.0.35', 10, 15, 2, '/', 200);
  req('10.30.0.22', 11, 30, 9, '/prenota.php', 200);
  const scan = ['/admin', '/.env', '/backup/', '/mednet/', '/supporto/', '/config.ini', '/phpmyadmin/', '/api/', '/login.php', '/install/', '/test.php', '/old/', '/server-status'];
  scan.forEach((p, i) => req('203.0.113.66', 2, 51, 10 + i * 2, p, p === '/supporto/' || p === '/login.php' ? 200 : 404));
  req('10.30.0.35', 18, 40, 1, '/', 200);
  req('203.0.113.66', 2, 58, 3, '/supporto/', 200);
  req('203.0.113.66', 2, 58, 40, '/supporto/sessione.php', 200);
  w('var/log/portale.log', log);
  w('var/log/auth.log', [
    'Dec  2 08:58:12 portale sshd[810]: Accepted password for ayumi from 10.30.0.21 port 51210 ssh2',
    'Dec  2 12:30:44 portale sshd[912]: session closed for user ayumi',
    'Dec  3 03:01:17 portale sshd[1402]: Failed password for root from 203.0.113.66 port 40112 ssh2',
    'Dec  3 03:01:29 portale sshd[1403]: Failed password for admin from 203.0.113.66 port 40114 ssh2',
    'Dec  3 03:02:02 portale sshd[1404]: Accepted password for mednet from 203.0.113.66 port 40118 ssh2',
    'Dec  3 03:02:03 portale sshd[1404]: pam_unix(sshd:session): session opened for user mednet (uid=0)',
    'Dec  3 03:12:40 portale CRON[1500]: (root) CMD (/tmp/.k/locker --cifra /srv)',
  ]);
  w('ps.txt', [
    'USER       PID %CPU %MEM COMMAND',
    'root         1  0.0  0.1 /sbin/init',
    'root       455  0.0  0.2 /usr/sbin/sshd -D',
    'root       612  0.0  0.1 /usr/sbin/cron -f',
    'www-data   720  0.4  1.8 php-fpm: pool mednet',
    'root      1511 98.7  6.2 /tmp/.k/locker --cifra /srv',
    'root      1602  0.0  0.0 ps aux',
  ]);
}

export const CHH1: Chapter = {
  id: 'chH1',
  code: 'H1',
  title: 'Il terminale di chi indaga',
  subtitle: 'Linux per cercare ciò che altri nascondono: la copia del server della clinica',
  skipIf: ['ch01', 'ch03'],
  missions: [
    // ------------------------------------------------------------------ H1.1
    {
      id: 'chH1-m1',
      title: 'La copia della clinica',
      tagline: 'Un\'autorizzazione firmata, l\'albero delle cartelle di Linux, percorsi assoluti e relativi, il formato lungo e il manuale.',
      xp: 200,
      steps: [
        {
          kind: 'lesson',
          title: 'Una chiavetta e una firma',
          body: `La mattina dopo, al Molo 7 entra una donna con il camice ancora addosso e gli occhi di chi non dorme da due notti: la dottoressa **Ayumi Mori**, direttrice della clinica di Little Europe.

@vex: La Polizia Postale ha sequestrato il server, e farà il suo lavoro. Ma MedNet sta già dicendo ai giornali che "la clinica non ha seguito le procedure". Se vogliamo dimostrare il contrario, ci serve la verità prima di loro.

La dottoressa posa sul tavolo una chiavetta e un foglio firmato: una **copia** del server, fatta dal suo tecnico prima del sequestro, e l'**autorizzazione** ad analizzarla.

@sato: Questa è la strada numero tre: il **consenso di chi è colpito**. La copia è della clinica, la clinica ce la affida, per iscritto. Tutto quello che troveremo qui dentro reggerà.

@juno: E i dati dei pazienti non li guarda nessuno. Cerchiamo come sono entrati, non chi si cura di cosa.

Il tuo deck ha già la copia, nella cartella \`clinica\`. Dentro c'è un intero server Linux in miniatura. Per indagarci devi sapere come è fatto.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'L\'autorizzazione',
          body: `@sato: Prima di aprire qualsiasi cosa, si legge l'autorizzazione. Sempre. Ti dice cosa puoi fare e, soprattutto, cosa no.

\`\`\`
cat clinica/LEGGIMI.txt
\`\`\`

Chi ha firmato? Invia il cognome con \`flag\`.`,
          objective: 'Leggi l\'autorizzazione e trova chi l\'ha firmata.',
          hints: ['cat clinica/LEGGIMI.txt', 'L\'ha firmata la direttrice: flag Mori'],
          answer: ['mori', 'ayumi mori', 'dott.ssa ayumi mori', 'dottoressa mori'],
          solve: ['cat clinica/LEGGIMI.txt', 'flag Mori'],
          success: `**Ayumi Mori**, la direttrice: chi ha l'autorità sul server. Ricorda le tre righe che contano:
- **scopo**: capire come sono entrati
- **perimetro**: solo questa copia
- **limite**: i dati dei pazienti non si leggono e non escono da qui`,
        },
        {
          kind: 'lesson',
          title: 'L\'albero di Linux',
          body: `@vex: Su Linux tutto sta dentro un unico grande albero di cartelle. In cima c'è la **radice**, che si scrive \`/\`. Ogni server Linux del mondo ha più o meno le stesse cartelle, ed è questo che lo rende leggibile a chi indaga:

\`\`\`
/             la radice: contiene tutto
├── etc/      le impostazioni: utenti, servizi, password (le loro impronte)
├── home/     le cartelle delle persone
├── opt/      i programmi installati a parte (qui: il portale MedNet)
├── tmp/      file temporanei: chiunque può scriverci
└── var/log/  i registri (log): chi è entrato, cosa è successo, quando
\`\`\`

Nella copia della clinica, queste cartelle stanno dentro \`clinica/\`: \`clinica/etc\`, \`clinica/var/log\` e così via.

Due modi di indicare la strada:
- **percorso assoluto**: comincia con \`/\` (o con \`~\`, la tua home). Funziona da qualsiasi punto: \`~/clinica/var/log\`
- **percorso relativo**: parte dalla cartella in cui sei. Se sei nella home, \`clinica/var/log\` porta nello stesso posto`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il formato lungo',
          body: `@juno: Prima di entrare, un'occhiata d'insieme. Con l'opzione \`-l\` (*long*), \`ls\` mostra per ogni file molte più informazioni: chi lo possiede, chi può fare cosa, quanto è grande, quando è stato modificato.

\`\`\`
ls -l clinica
\`\`\``,
          objective: 'Elenca la cartella clinica in formato lungo.',
          hints: ['Scrivi: ls -l clinica (una elle minuscola, non il numero uno)'],
          check: (ev) => ev.type === 'command' && ev.name === 'ls' && ev.args.some((a) => /^-[a-zA-Z]*l/.test(a)) && ev.args.some((a) => a.replace(/\/$/, '').endsWith('clinica')),
          solve: ['ls -l clinica'],
          success: `Ogni riga comincia con dieci caratteri: il primo dice il **tipo** (\`d\` cartella, \`-\` file), gli altri nove i **permessi**. Poi il **proprietario**, il **gruppo**, la **dimensione**, la **data** e il **nome**. Li leggerai uno per uno tra poco: in un'indagine dicono moltissimo.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Dove stanno i registri',
          body: `@juno: I registri sono la memoria del server. Vai nella cartella dei log della copia, usando un **percorso assoluto** che parte dalla tua home con \`~\`:

\`\`\`
cd ~/clinica/var/log
\`\`\`

Poi controlla con \`pwd\` dove sei, e guarda cosa c'è con \`ls\`.`,
          objective: 'Entra nella cartella clinica/var/log con un percorso che parte da ~.',
          hints: ['cd ~/clinica/var/log', 'Poi pwd e ls'],
          check: (ev, sh) => ev.type === 'cd' && ev.path === `${sh.home}/clinica/var/log`,
          solve: ['cd ~/clinica/var/log', 'pwd', 'ls'],
          success: `Due registri: \`portale.log\` (le visite al portale delle prenotazioni) e \`auth.log\` (gli accessi al server). Sono le prove principali di questo caso. Prima di leggerli, però, impara a cercare aiuto da solo.

Torna a casa con \`cd\`.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il manuale',
          body: `@vex: Nessuno ricorda tutte le opzioni di tutti i comandi. Chi è brava non ricorda: sa **dove guardare**. Su Linux il manuale è dentro il computer: \`man\` seguito dal nome del comando.

\`\`\`
man ls
\`\`\`

Nella sezione delle opzioni, quale lettera fa ordinare i file per **data di modifica**, dal più recente? Invia l'opzione con il trattino, con \`flag\`.`,
          objective: 'Trova nel manuale di ls l\'opzione che ordina per data.',
          hints: ['man ls, poi cerca "data" tra le opzioni', 'È -t: flag -t'],
          answer: ['-t', 't'],
          solve: ['cd', 'man ls', 'flag -t'],
          success: `**-t** (*time*). In un'indagine \`ls -lt\` mette in cima i file toccati più di recente: quelli che l'attaccante potrebbe aver creato o modificato. Nessuno te l'ha insegnato: l'hai trovato tu.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'In quale cartella di un server Linux cerchi i registri degli accessi?',
          options: ['/var/log', '/etc', '/home', '/opt'],
          correct: 0,
          explain: `\`/var/log\` raccoglie i registri: accessi, servizi, errori. \`/etc\` contiene le impostazioni, \`/home\` le cartelle delle persone, \`/opt\` i programmi installati a parte.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Juno ti detta quattro percorsi per la copia della clinica. Quale funziona da qualunque cartella tu sia?',
          options: ['~/clinica/etc', 'clinica/etc', '../etc', 'etc/passwd'],
          correct: 0,
          explain: `\`~\` è la tua home, quindi \`~/clinica/etc\` funziona da qualsiasi punto. Gli altri partono dalla cartella in cui ti trovi.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché la Ghostline può analizzare la copia del server della clinica?',
          options: ['La direttrice l\'ha autorizzato per iscritto', 'Perché la clinica è stata attaccata', 'Perché i dati sono ormai pubblici', 'Perché MedNet non lo vieta'],
          correct: 0,
          explain: `Il consenso scritto di chi ha l'autorità sul sistema è ciò che rende l'analisi legittima, e le prove valide. Essere vittima di un attacco, da solo, non autorizza nessuno.`,
        },
      ],
      recap: [
        ['consenso scritto', 'chi ha l\'autorità affida il sistema: le prove reggono'],
        ['/etc, /home, /opt, /tmp, /var/log', 'impostazioni, persone, programmi, temporanei, registri'],
        ['percorso assoluto / relativo', 'da / o ~ / dalla cartella in cui sei'],
        ['ls -l', 'tipo, permessi, proprietario, dimensione, data, nome'],
        ['man COMANDO', 'il manuale dentro il computer'],
      ],
    },

    chainMission(CHAIN_EH),

    // ------------------------------------------------------------------ H1.2
    {
      id: 'chH1-m2',
      title: 'Chi abita il server',
      tagline: 'Utenti, gruppi, /etc/passwd, cut e un account che non dovrebbe esserci.',
      xp: 200,
      steps: [
        {
          kind: 'lesson',
          title: 'Gli abitanti',
          body: `@vex: Ogni cosa su Linux appartiene a qualcuno: ogni file, ogni programma che gira. Per capire come sono entrati, la prima domanda è: **chi esiste su questo server?**

Ogni **utente** ha un nome, un numero (**UID**), una cartella personale e una **shell**, il programma che parte quando entra. Gli utenti si raccolgono in **gruppi**. Molti non sono persone ma programmi: \`www-data\` per il server web, \`syslog\` per i registri. Si chiamano **utenti di servizio**.

L'elenco sta in un file di testo: \`/etc/passwd\`. Una riga per utente, sette campi separati da due punti:

\`\`\`
ayumi:x:1000:1000:Ayumi Mori:/home/ayumi:/bin/bash
 1    2  3    4      5           6          7
\`\`\`

1 nome · 2 \`x\` (la password non è qui) · 3 **UID** · 4 GID, il gruppo · 5 descrizione · 6 home · 7 shell

!! Una regola da tatuarsi: l'utente con **UID 0** è **root**, l'amministratore con tutti i poteri. **Qualunque nome abbia.**`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il registro degli abitanti',
          body: `@juno: Leggi l'elenco degli utenti del server della clinica:

\`\`\`
cat clinica/etc/passwd.txt
\`\`\`

Qual è l'UID di Ayumi Mori? Invialo con \`flag\`.`,
          objective: 'Trova l\'UID dell\'utente ayumi.',
          hints: ['cat clinica/etc/passwd.txt', 'È il terzo campo della sua riga: flag 1000'],
          answer: ['1000'],
          solve: ['cat clinica/etc/passwd.txt', 'flag 1000'],
          success: `**1000**: su molti Linux è il primo utente "umano" creato. Ma su un file di cento righe contare i campi a occhio è un incubo. C'è un attrezzo che taglia le colonne per te.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Solo i nomi',
          body: `\`cut\` taglia ogni riga in pezzi e tiene solo quelli che vuoi. Con \`-d ":"\` gli dici che il separatore sono i due punti, con \`-f 1\` che vuoi il primo campo:

\`\`\`
cut -d ":" -f 1 clinica/etc/passwd.txt
\`\`\``,
          objective: 'Estrai solo i nomi degli utenti della clinica.',
          hints: ['cut -d ":" -f 1 clinica/etc/passwd.txt'],
          check: (ev) => ev.type === 'command' && ev.name === 'cut' && ev.ok,
          solve: ['cut -d ":" -f 1 clinica/etc/passwd.txt'],
          success: `Sette nomi. Tre persone o reparti (root, ayumi, reception), tre utenti di servizio... e uno che non ti aspetti: \`mednet\`.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Un secondo re',
          body: `@vex: Guarda bene la riga di \`mednet\`. Prova a tenere solo nome e UID, campi 1 e 3:

\`\`\`
cut -d ":" -f 1,3 clinica/etc/passwd.txt
\`\`\`

Quanti utenti hanno UID **0**, cioè i poteri di root? Invia il numero con \`flag\`.`,
          objective: 'Conta gli utenti con UID 0 sul server della clinica.',
          hints: ['cut -d ":" -f 1,3 clinica/etc/passwd.txt e guarda i numeri', 'root e mednet: flag 2'],
          answer: ['2', 'due'],
          solve: ['cut -d ":" -f 1,3 clinica/etc/passwd.txt', 'flag 2'],
          success: `**Due**: \`root\` e \`mednet\`. La descrizione dice "MedNet supporto remoto": è un account installato da MedNet, con i poteri di root e una shell vera.

@sato: Un fornitore che si tiene una chiave da padrone di casa in ogni clinica che serve. La clinica lo sapeva?

@vex: Lo scopriremo. Per ora annotalo: è il primo pezzo.

?? Nella sicurezza difensiva un secondo utente con UID 0 è uno dei segni classici di un'intrusione (un attaccante se lo crea per tornare). Qui è peggio: è arrivato con l'installazione.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'In `/etc/passwd` trovi `assist:x:0:0::/opt/assist:/bin/bash`. Cosa significa?',
          options: ['Un utente con tutti i poteri di root', 'Un utente senza password', 'Un utente disattivato', 'Un utente di servizio senza shell'],
          correct: 0,
          explain: `UID 0 = root, qualunque sia il nome. E \`/bin/bash\` vuol dire che può aprire un terminale.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa fa `cut -d ":" -f 1,3 file`?',
          options: ['Tiene i campi 1 e 3, separati da ":"', 'Cancella le righe da 1 a 3', 'Divide il file in tre parti', 'Conta i ":" in ogni riga'],
          correct: 0,
          explain: `\`-d\` dice il separatore, \`-f\` quali campi tenere: si possono elencare con le virgole.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa vuol dire `/usr/sbin/nologin` nell\'ultimo campo di una riga di passwd?',
          options: ['Quell\'utente non può aprire un terminale', 'L\'utente ha dimenticato la password', 'L\'utente è root', 'L\'account è scaduto'],
          correct: 0,
          explain: `È normale per gli utenti di servizio. Un utente di servizio con \`/bin/bash\` invece merita una domanda.`,
        },
      ],
      recap: [
        ['utente / UID / gruppo', 'nome, numero, insieme di utenti'],
        ['/etc/passwd', 'un utente per riga, sette campi separati da :'],
        ['UID 0', 'root, qualunque nome abbia'],
        ['utenti di servizio', 'programmi, di solito con nologin'],
        ['cut -d ":" -f 1,3', 'tiene solo i campi che chiedi'],
      ],
    },

    // ------------------------------------------------------------------ H1.3
    {
      id: 'chH1-m3',
      title: 'Chiavi sotto lo zerbino',
      tagline: 'Permessi rwx e in numeri, il file di configurazione di MedNet e le copie dimenticate con find.',
      xp: 200,
      steps: [
        {
          kind: 'lesson',
          title: 'Chi può fare cosa',
          body: `@vex: I nove caratteri dei permessi sono **tre gruppi da tre**: il **proprietario**, il **gruppo**, **tutti gli altri**. In ogni gruppo:
- \`r\` (*read*) leggere
- \`w\` (*write*) modificare
- \`x\` (*execute*) eseguire un programma, o entrare in una cartella
- \`-\` "questo no"

Chi amministra i sistemi li scrive in **numeri**: \`r\` vale 4, \`w\` 2, \`x\` 1, e si sommano per ogni gruppo:

\`\`\`
rw-r--r--  = 644   il proprietario modifica, tutti leggono
rw-------  = 600   solo il proprietario: chiavi e password
rwxr-xr-x  = 755   programmi
rw-rw-rw-  = 666   chiunque legge e modifica: quasi sempre un errore
\`\`\`

@juno: Quando trovi una password in un file leggibile da tutti, è come trovare la chiave sotto lo zerbino. Il problema non è solo chi l'ha lasciata lì: è chi ha deciso che lo zerbino era il posto giusto.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La configurazione del portale',
          body: `@juno: Il portale MedNet è installato in \`clinica/opt/mednet\`. Guarda i permessi dei suoi file:

\`\`\`
ls -l clinica/opt/mednet
\`\`\`

Quali sono i nove caratteri dei permessi di \`config.ini\`? Inviali con \`flag\` (va bene anche il numero).`,
          objective: 'Leggi i permessi di config.ini del portale MedNet.',
          hints: ['ls -l clinica/opt/mednet', 'rw-rw-rw-, cioè 666: flag rw-rw-rw-'],
          answer: ['rw-rw-rw-', '-rw-rw-rw-', '666'],
          solve: ['ls -l clinica/opt/mednet', 'flag rw-rw-rw-'],
          success: `**rw-rw-rw-**, 666: qualsiasi utente del server lo può leggere e modificare, anche \`www-data\`, l'utente del sito. Vediamo cosa contiene.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Uguale per tutti',
          body: `@vex: Leggilo. Non contiene dati di pazienti: è la configurazione del programma.

\`\`\`
cat clinica/opt/mednet/config.ini
\`\`\`

Come si chiama l'utente dell'account di **supporto** di MedNet? Invialo con \`flag\`.`,
          objective: 'Trova il nome dell\'account di supporto nella configurazione MedNet.',
          hints: ['cat clinica/opt/mednet/config.ini', 'Sezione [supporto]: flag mednet'],
          answer: ['mednet'],
          solve: ['cat clinica/opt/mednet/config.ini', 'flag mednet'],
          success: `**mednet**: lo stesso utente con UID 0 di \`/etc/passwd\`. E guarda il commento: *"stessa password su tutte le installazioni, per comodità dei tecnici"*.

@juno: Su **tutte** le installazioni. Mezza Night City ha un account da padrone con la stessa password. Chi la conosce in una clinica, la conosce in tutte.

@sato: Questa riga, in un file della copia che la clinica ci ha affidato, vale più di cento comunicati stampa di MedNet. Non toccarla, non modificarla: annotala.

!! È la radice del problema. Gli errori che hai imparato a cercare (password scritte in chiaro, file leggibili da tutti, account con troppi poteri) non sono distrazioni della clinica: li ha installati il fornitore, uguali per tutti i suoi clienti.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Le copie dimenticate',
          body: `@juno: Dove c'è una configurazione, spesso ce n'è una copia dimenticata: di solito il nome finisce con \`.bak\` o \`.old\`. Il comando \`find\` cerca file per nome, partendo da una cartella e scendendo in tutte le sottocartelle:

\`\`\`
find clinica -name "*.old"
\`\`\`

(L'asterisco \`*\` vuol dire "qualsiasi testo".) Quanti file \`.old\` trovi? Invia il numero con \`flag\`.`,
          objective: 'Conta i file .old nella copia della clinica.',
          hints: ['find clinica -name "*.old"', 'Due: la copia della configurazione e i turni: flag 2'],
          answer: ['2', 'due'],
          solve: ['find clinica -name "*.old"', 'flag 2'],
          success: `**Due**: i turni della reception, innocui, e una copia di \`config.ini\` con le stesse password, dimenticata in \`backup\`. Anche se qualcuno avesse corretto il file principale, la copia le avrebbe tenute lì.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Quale numero corrisponde a `rw-r-----`?',
          options: ['640', '644', '600', '460'],
          correct: 0,
          explain: `Proprietario \`rw-\` = 6, gruppo \`r--\` = 4, altri \`---\` = 0: 640.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un file con una password ha permessi 666. Cosa vuol dire?',
          options: ['Chiunque sul server può leggerla e cambiarla', 'Solo root può leggerla, gli altri no', 'Nessuno può modificarla, neanche root', 'Si può solo eseguire come un programma'],
          correct: 0,
          explain: `6 = rw- per proprietario, gruppo e altri. Per un file con una password il valore giusto è 600: solo il proprietario.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché la stessa password di supporto "su tutte le installazioni" è così grave?',
          options: ['Chi la scopre in una clinica entra in tutte', 'Perché è troppo corta per essere sicura', 'Perché contiene un anno e un punto esclamativo', 'Perché scade troppo presto e va cambiata'],
          correct: 0,
          explain: `Una password condivisa tra tutti i clienti trasforma un singolo furto in un accesso a tutto. Ogni installazione dovrebbe avere credenziali proprie, da cambiare al primo avvio.`,
        },
      ],
      recap: [
        ['rwx', 'leggere, modificare, eseguire (o entrare)'],
        ['proprietario / gruppo / altri', 'i tre gruppi di permessi'],
        ['644 / 600 / 755 / 666', 'documenti / privati / programmi / tutti tutto'],
        ['find DOVE -name "*.old"', 'cerca per nome in tutte le sottocartelle'],
        ['password condivisa', 'un furto solo apre tutte le installazioni'],
      ],
    },

    // ------------------------------------------------------------------ H1.4
    {
      id: 'chH1-m4',
      title: 'Il registro non mente',
      tagline: 'wc, grep, la pipe, sort e uniq: la notte dell\'attacco ricostruita dai log.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'Una catena di montaggio',
          body: `@vex: Hai il sospetto. Ora servono le prove: i registri. Su un server vero sono migliaia di righe, e non si leggono tutte: si **filtrano**.

L'idea più potente di Linux è la **pipe**, il simbolo \`|\`: collega due comandi, e ciò che esce dal primo entra nel secondo, come una catena di montaggio. Ogni comando fa una cosa sola:
- \`grep TESTO\` tiene solo le righe che contengono il testo
- \`wc -l\` conta le righe
- \`cut\` taglia le colonne
- \`sort\` mette in ordine
- \`uniq -c\` raggruppa le righe uguali vicine e dice quante sono

Una riga di \`portale.log\` è fatta così:

\`\`\`
203.0.113.66 - - [03/Dic/2045:02:51:10 +0100] "GET /admin HTTP/1.1" 404 312
\`\`\`

il primo pezzo è l'**indirizzo IP** di chi ha fatto la richiesta; poi data e ora, cosa ha chiesto, e il **codice di risposta** (200 trovato, 404 non esiste).

@vex: Ma cosa cerchi, esattamente? Un registro non ti dice mai "qui c'è un attacco". Ti dà migliaia di righe normali e, in mezzo, qualche riga **diversa**. Il lavoro è sapere com'è il normale, così il diverso salta fuori. Le domande che mi faccio sempre:
- **Chi?** Gli IP che iniziano con \`10.\` sono dentro la clinica. Uno da fuori, mai visto prima, è il primo sospettato.
- **Quanto?** Una persona apre tre o quattro pagine. Un programma che cerca punti deboli ne chiede decine in pochi secondi.
- **Cosa?** Chi prenota una visita chiede \`/\` e \`/prenota.php\`. Chi chiede \`/admin\`, \`/.env\`, \`/backup/\` sta cercando file di configurazione e pannelli nascosti.
- **Con che esito?** Una raffica di 404 vuol dire che sta tirando a indovinare. Il 200 in mezzo ai 404 è la porta che ha trovato aperta.
- **Quando?** Alle tre di notte la clinica è chiusa: chi lavora a quell'ora sul portale?

Nel registro degli accessi al server (\`auth.log\`) le domande sono le stesse, con due parole chiave: \`Failed\` (tentativo fallito) e \`Accepted\` (entrato). Tanti \`Failed\` e poi un \`Accepted\` vogliono dire una password indovinata; un \`Accepted\` al primo colpo, da un IP sconosciuto, vuol dire una password che qualcuno **conosceva già**.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Quanto è lungo?',
          body: `Prima di filtrare, misura. Conta le righe del registro del portale:

\`\`\`
wc -l clinica/var/log/portale.log
\`\`\`

Invia il numero con \`flag\`.`,
          objective: 'Conta le righe di portale.log.',
          hints: ['wc -l clinica/var/log/portale.log', 'flag 20'],
          answer: ['20', 'venti'],
          solve: ['wc -l clinica/var/log/portale.log', 'flag 20'],
          success: `**20** righe: poche, perché la copia è stata fatta in fretta. Su un portale vero sarebbero centinaia di migliaia. Il metodo però è lo stesso.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Chi bussa più forte',
          body: `@juno: La catena dell'analista: prendi solo gli indirizzi, mettili in ordine, contali, metti in cima il più frequente.

\`\`\`
cut -d " " -f 1 clinica/var/log/portale.log | sort | uniq -c | sort -rn
\`\`\`

(\`sort -rn\` ordina per numero, dal più grande.) Quale IP ha fatto più richieste? Invialo con \`flag\`.`,
          objective: 'Trova l\'indirizzo IP con più richieste nel registro del portale.',
          hints: ['cut -d " " -f 1 clinica/var/log/portale.log | sort | uniq -c | sort -rn', 'flag 203.0.113.66'],
          answer: ['203.0.113.66'],
          solve: ['cut -d " " -f 1 clinica/var/log/portale.log | sort | uniq -c | sort -rn', 'flag 203.0.113.66'],
          success: `**203.0.113.66**: 15 richieste, tutte di notte, quasi tutte su indirizzi che non esistono (\`/admin\`, \`/.env\`, \`/backup/\`). È uno **scanner**: un programma che bussa a decine di porte nascoste. Due hanno risposto 200: \`/login.php\` e \`/supporto/\`.

Sapeva dove cercare. \`/supporto/\` non è un nome da tentare a caso: chi conosce il portale MedNet sa che c'è.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La porta di servizio',
          body: `@vex: Ora gli accessi al server. Cerca nel registro le righe con \`Accepted\`, gli accessi **riusciti**:

\`\`\`
grep Accepted clinica/var/log/auth.log
\`\`\`

Con quale account è entrato l'indirizzo dell'attaccante? Invialo con \`flag\`.`,
          objective: 'Trova l\'account usato dall\'attaccante per entrare nel server.',
          hints: ['grep Accepted clinica/var/log/auth.log', 'La riga con 203.0.113.66: flag mednet'],
          answer: ['mednet'],
          solve: ['grep Accepted clinica/var/log/auth.log', 'flag mednet'],
          success: `**mednet**. Alle 03:02 l'indirizzo dello scanner entra al primo colpo con l'account di supporto MedNet, quello con UID 0 e la password uguale per tutti. Prima aveva provato \`root\` e \`admin\`, a caso; con \`mednet\` non ha sbagliato nemmeno una volta. La password la conosceva già.

@sato: Ecco perché MedNet ha fretta di dare la colpa alla clinica.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'L\'ultima riga',
          body: `@juno: E dopo? Le ultime righe di un registro sono le più recenti. \`tail -n 2\` mostra le ultime due:

\`\`\`
tail -n 2 clinica/var/log/auth.log
\`\`\`

A che ora è partito il programma che ha cifrato i file? Invia l'ora nel formato ore:minuti.`,
          objective: 'Trova l\'ora in cui è partito il ransomware.',
          hints: ['tail -n 2 clinica/var/log/auth.log', 'La riga di CRON con locker: flag 03:12'],
          answer: ['03:12', '3:12', '03:12:40'],
          solve: ['tail -n 2 clinica/var/log/auth.log', 'flag 03:12'],
          success: `**03:12**: dieci minuti dopo l'accesso con l'account MedNet, un programma da \`/tmp/.k/locker\` comincia a cifrare i file della clinica.

La **timeline**, l'elenco in ordine di tempo, è completa:
- **02:51** lo scanner bussa alle porte del portale e trova \`/supporto/\`
- **03:01** due tentativi a caso su root e admin
- **03:02** accesso al primo colpo con l'account di supporto MedNet (UID 0)
- **03:12** parte il ransomware`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Nella catena del registro del portale, cosa succederebbe togliendo `sort` prima di `uniq -c`?',
          options: ['Lo stesso IP verrebbe contato a pezzi', 'uniq non funzionerebbe più del tutto', 'Si vedrebbero solo i numeri', 'Non cambierebbe niente'],
          correct: 0,
          explain: `\`uniq\` confronta ogni riga con quella prima: senza ordinare, lo stesso IP sparso nel file verrebbe contato a pezzi.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa racconta un accesso riuscito al primo tentativo, con un account che nessuno della clinica usava?',
          options: ['Che la password era già nota a chi attaccava', 'Che era un tecnico della clinica di turno', 'Che il server in quel momento era spento', 'Niente di utile: succede spesso di notte'],
          correct: 0,
          explain: `Prima tentativi a caso su root e admin, poi l'account giusto al primo colpo: la password non è stata indovinata, era già conosciuta.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa fa il simbolo `|` (pipe)?',
          options: ['Passa l\'output di un comando al successivo', 'Salva l\'output in un file', 'Esegue due comandi in parallelo', 'Commenta il resto della riga'],
          correct: 0,
          explain: `Ciò che esce da un comando entra nel successivo: piccoli comandi semplici, collegati, fanno lavori complessi.`,
        },
      ],
      recap: [
        ['wc -l', 'conta le righe'],
        ['grep TESTO', 'tiene le righe che lo contengono'],
        ['| (pipe)', 'l\'output di un comando diventa l\'input del successivo'],
        ['sort | uniq -c | sort -rn', 'conta i valori uguali, dal più frequente'],
        ['tail -n N', 'le ultime N righe: le più recenti'],
        ['timeline', 'gli eventi in ordine di tempo'],
      ],
    },

    // ------------------------------------------------------------------ H1.5
    {
      id: 'chH1-m5',
      title: 'Il quaderno d\'indagine',
      tagline: 'Processi, mkdir, echo e le redirezioni, cp e history: mettere in ordine le prove.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'Ciò che gira',
          body: `@vex: Un programma salvato sul disco è un file. Quando parte diventa un **processo**: ha un numero (**PID**), un utente che lo esegue, un consumo di processore (**CPU**) e di memoria.

Il tecnico della clinica, prima di spegnere tutto, ha salvato l'elenco dei processi in \`clinica/ps.txt\`: è l'output del comando \`ps aux\`, che sul tuo deck mostra i processi veri.

?? Un processo che consuma quasi tutto il processore, gira come root e parte da \`/tmp\` (dove chiunque può scrivere), magari da una cartella nascosta, è un **indicatore di compromissione**: un segno concreto che il sistema è stato violato.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il colpevole',
          body: `@juno: Leggi l'elenco dei processi salvato dal tecnico:

\`\`\`
cat clinica/ps.txt
\`\`\`

Qual è il **PID** del ransomware? Invialo con \`flag\`.`,
          objective: 'Trova il PID del ransomware nell\'elenco dei processi.',
          hints: ['cat clinica/ps.txt', 'La riga di /tmp/.k/locker: flag 1511'],
          answer: ['1511'],
          solve: ['cat clinica/ps.txt', 'flag 1511'],
          success: `**1511**: \`/tmp/.k/locker\`, come root, al 98,7% della CPU. Una cartella nascosta dentro \`/tmp\`, il nome di un programma che "blocca": tutti gli indicatori insieme.`,
        },
        {
          kind: 'lesson',
          title: 'Il quaderno',
          body: `@sato: Adesso la parte che separa un'indagine da un'opinione: **scrivere**. Un quaderno d'indagine con cosa hai visto, dove, quando. Se un giorno un giudice o un giornalista ti chiede "come lo sapete?", la risposta è lì.

@vex: Ti servono quattro attrezzi:
- \`mkdir NOME\` crea una cartella nuova
- \`echo "testo"\` scrive un testo
- \`>\` manda l'output in un file invece che sullo schermo: lo **crea o lo riscrive da capo**
- \`>>\` lo **aggiunge in fondo**, senza cancellare quello che c'era

E \`cp ORIGINE DESTINAZIONE\` copia un file: prima cosa copiare, poi dove.

!! Un solo \`>\` su un file importante lo svuota senza chiedere. Prima di premere Invio, conta i \`>\`.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La prima pagina',
          body: `Crea la cartella dell'indagine e scrivi la prima nota. Due comandi:

\`\`\`
mkdir indagine
echo "Accesso alle 03:02 con l'account di supporto mednet, UID 0" > indagine/note.txt
\`\`\`

La nota la puoi scrivere con parole tue, ma deve contenere la parola **mednet**. Poi controlla con \`cat indagine/note.txt\`.`,
          objective: 'Crea indagine/note.txt con una nota che nomina mednet.',
          hints: ['mkdir indagine', 'echo "accesso con l\'account mednet" > indagine/note.txt'],
          check: (ev, sh) => ev.type === 'write' && ev.path.endsWith('/indagine/note.txt') && fileHas(sh, 'indagine/note.txt', /mednet/i),
          solve: ['mkdir indagine', 'echo "Accesso alle 03:02 con l\'account di supporto mednet, UID 0" > indagine/note.txt'],
          success: `Prima pagina scritta. Aggiungi le altre righe con \`>>\` quando vuoi: lo scanner delle 02:51, il ransomware delle 03:12, il commento sulla password uguale per tutti.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La prova accanto alla nota',
          body: `@sato: Una nota dice cosa hai visto. Accanto ci va la prova. Copia nella cartella dell'indagine il file di configurazione con il commento di MedNet:

\`\`\`
cp clinica/opt/mednet/config.ini indagine/prova-config.ini
\`\`\`

La copia originale non si tocca: si lavora sempre sulle copie.`,
          objective: 'Copia config.ini nella cartella indagine con il nome prova-config.ini.',
          hints: ['cp clinica/opt/mednet/config.ini indagine/prova-config.ini'],
          check: (ev, sh) => ev.type === 'command' && ev.name === 'cp' && ev.ok && fileHas(sh, 'indagine/prova-config.ini', /Supporto2039/),
          solve: ['cp clinica/opt/mednet/config.ini indagine/prova-config.ini'],
          success: `Prova copiata. Più avanti imparerai a calcolarne l'**impronta** (un codice che cambia se cambia anche un solo carattere) e a tenere il registro di chi l'ha toccata e quando: la **catena di custodia**. Per ora hai una cartella con la nota e la prova, una accanto all'altra.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Le tracce che lasci',
          body: `@vex: Ultima cosa. Anche tu lasci tracce: il terminale ricorda ogni comando che scrivi.

\`\`\`
history
\`\`\``,
          objective: 'Guarda la cronologia dei tuoi comandi.',
          hints: ['Scrivi: history'],
          check: isCmd('history'),
          solve: ['history'],
          success: `La tua indagine, comando per comando. Nel lavoro vero è una risorsa (ritrovi il comando di ieri, dimostri cosa hai fatto) e un rischio: la cronologia si salva in un file, \`.bash_history\`, e chi la legge vede tutto. Per questo **non si scrive mai una password dentro un comando**.`,
        },
        {
          kind: 'lesson',
          title: 'Il primo pezzo',
          body: `La sera, al Molo 7, sugli schermi c'è la tua timeline.

@vex: Riassumi tu.

Lo fai: MedNet installa su ogni portale un account di supporto con i poteri di root. La password è la stessa per tutti i clienti, scritta in chiaro in un file che chiunque sul server può leggere. Ghiaccio Nero sapeva dove bussare e conosceva quella password. Dieci minuti dopo, i file della clinica erano cifrati.

@sato: Ed è tutto in una copia che la clinica ci ha affidato, con una nota per ogni prova. Domani scrivo alla dottoressa Mori: questo non è "la clinica non ha seguito le procedure".

@juno: Ma come faceva Ghiaccio Nero a conoscere la password?

@vex: Questa è la domanda giusta. Ce lo dirà il portale stesso: ne abbiamo comprato uno, in regola, ed è nel nostro laboratorio. Domani impari a bussare alle sue porte.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un processo gira come root da `/tmp/.k/` e usa il 98% della CPU. Cosa ti dice?',
          options: ['È un forte indicatore di compromissione', 'È un normale aggiornamento automatico', 'È il server web del portale MedNet', 'Che il disco della clinica è quasi pieno'],
          correct: 0,
          explain: `\`/tmp\` è scrivibile da tutti, la cartella è nascosta, il consumo è enorme: i programmi legittimi non stanno lì.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Che differenza c\'è tra `>` e `>>`?',
          options: ['> riscrive il file, >> aggiunge in fondo', '> aggiunge in fondo, >> riscrive il file', 'Nessuna: sono due modi di scrivere uguale', '>> crea una cartella, > crea un file'],
          correct: 0,
          explain: `Un solo \`>\` svuota il file e lo riscrive da capo. Su un quaderno d'indagine si aggiunge con \`>>\`.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché non si scrive mai una password dentro un comando?',
          options: ['Resta nella cronologia, leggibile da altri', 'Perché il comando diventa molto più lento', 'Perché Linux rifiuta le password nei comandi', 'Perché viene cancellata subito dal sistema'],
          correct: 0,
          explain: `\`history\` e \`.bash_history\` conservano ogni comando. Chi accede alla tua cronologia, legge anche le password scritte lì.`,
        },
      ],
      recap: [
        ['processo / PID', 'un programma in esecuzione / il suo numero'],
        ['indicatore di compromissione', 'segno concreto di un\'intrusione'],
        ['mkdir, echo, > e >>', 'crea cartelle, scrive, riscrive, aggiunge'],
        ['cp ORIGINE DESTINAZIONE', 'copia: si lavora sempre sulle copie'],
        ['history', 'i comandi che hai scritto: utile e rischioso'],
      ],
    },
  ],
};
