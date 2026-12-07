// Campagna ETHICAL HACKING · capitolo H2 · Bussare alle porte.
// La Ghostline ha comprato, in regola, un portale MedNet identico a quello della clinica e lo
// ha messo nel suo laboratorio: una piccola rete isolata, tutta sua. Chi gioca impara le reti
// mettendolo alla prova: indirizzi, nomi, ping, il perimetro (anche in casa propria), porte e
// servizi con nmap, i banner con nc e curl. La scoperta: il servizio di assistenza MedNet è
// aperto a tutta la rete su ogni installazione, e la sua password sta nel manuale pubblico.

import type { Shell } from '../engine/shell';
import { addSite } from '../engine/shell';
import type { Chapter } from '../game/types';

const V = 28;
const fileHas = (sh: Shell, rel: string, re: RegExp) => {
  const f = sh.fs.get(`${sh.home}/${rel}`);
  return !!f && f.type === 'file' && re.test(f.content);
};

/** Il laboratorio della Ghostline: rete 10.77.0.0/24, il portale MedNet comprato e i file del capitolo. */
export function addLaboratorioGhostline(sh: Shell): void {
  const mine = { owner: sh.user, group: sh.user };
  sh.net.scopes.push('10.77.0.');
  sh.net.hosts.push(
    {
      ip: '10.77.0.1',
      names: ['router.lab'],
      mac: '02:4c:41:00:00:01',
      pingable: true,
      latency: 0.9,
      ttl: 64,
      ports: [
        { port: 53, service: 'domain', version: 'dnsmasq 2.89' },
        { port: 80, service: 'http', version: 'lighttpd 1.4.76' },
      ],
      inScope: true,
    },
    {
      ip: '10.77.0.10',
      names: ['portale.lab'],
      mac: '02:4c:41:00:00:10',
      pingable: false,
      latency: 1.6,
      ttl: 64,
      os: 'Linux 4.4 (Ubuntu 16.04)',
      ports: [
        { port: 22, service: 'ssh', version: 'OpenSSH 7.2p2 Ubuntu' },
        { port: 80, service: 'http', version: 'Apache httpd 2.4.18 (MedNet Portale 4.2)', title: 'MedNet - Prenotazioni' },
        { port: 2323, service: 'telnet', version: 'MedNet Remote Assist 1.0', banner: ['MedNet Remote Assist 1.0', 'Assistenza remota MedNet - solo personale autorizzato', 'utente predefinito: supporto (password: vedi manuale di installazione, sez. 7)', 'login:'] },
        { port: 8443, service: 'https', version: 'MedNet Supporto Web 1.0' },
      ],
      inScope: true,
    },
    {
      ip: '10.77.0.20',
      names: ['nas.lab'],
      mac: '02:4c:41:00:00:20',
      pingable: true,
      latency: 1.1,
      ttl: 64,
      ports: [
        { port: 22, service: 'ssh', version: 'OpenSSH 9.6' },
        { port: 445, service: 'microsoft-ds', version: 'Samba smbd 4.19' },
      ],
      inScope: true,
    },
    {
      ip: '198.51.100.140',
      names: ['aggiornamenti.mednet.nc'],
      mac: '',
      pingable: true,
      latency: 24,
      ttl: 52,
      ports: [{ port: 443, service: 'https', version: 'nginx' }],
      inScope: false,
    },
  );
  addSite('10.77.0.10', {
    headers: ['Server: Apache/2.4.18 (Ubuntu)', 'X-Powered-By: MedNet-Portale/4.2', 'Set-Cookie: MEDNETSESS=a91f3c; path=/'],
    pages: {
      '/': { body: ['<!DOCTYPE html>', '<html><head><title>MedNet - Prenotazioni</title></head>', '<body>', '  <h1>Prenota la tua visita</h1>', '  <a href="/prenota.php">Prenota</a> · <a href="/supporto/">Area assistenza</a>', '  <!-- MedNet Portale 4.2 build 2039.06 -->', '</body></html>'].join('\n') },
      '/supporto/': { body: '<html><body><h2>Assistenza remota MedNet</h2><form>Utente: <input name="u"> Password: <input type="password" name="p"></form><p>Credenziali nel manuale di installazione.</p></body></html>' },
      '/robots.txt': { type: 'text/plain', body: ['User-agent: *', 'Disallow: /supporto/', 'Disallow: /export/'].join('\n') },
      '/export/': { body: ['<html><head><title>Index of /export</title></head><body>', '<h1>Index of /export</h1>', '<pre>', '<a href="prenotazioni-demo.csv">prenotazioni-demo.csv</a>   02-Dic-2045 03:00   4.1K', '<a href="LEGGIMI.txt">LEGGIMI.txt</a>             01-Giu-2039 10:00   0.2K', '</pre></body></html>'].join('\n') },
      '/export/LEGGIMI.txt': { type: 'text/plain', body: 'Esportazione notturna automatica delle prenotazioni (impostazione predefinita MedNet: attiva).' },
      '/export/prenotazioni-demo.csv': { type: 'text/csv', body: ['data,ora,paziente,reparto,telefono', '2045-12-03,09:00,Paziente Demo 1,Cardiologia,555-0101', '2045-12-03,09:30,Paziente Demo 2,Pediatria,555-0102'].join('\n') },
      '/prenota.php': { body: '<html><body><h2>Prenota</h2><form method="POST"><input name="nome"><input type="hidden" name="prezzo" value="35"><button>Conferma</button></form></body></html>' },
    },
  });
  const w = (rel: string, lines: string[]) => sh.localFs.writeFile(`${sh.home}/laboratorio/${rel}`, lines.join('\n') + '\n', mine);
  w('perimetro.txt', [
    'LABORATORIO DELLA GHOSTLINE · PERIMETRO',
    '',
    'Rete del laboratorio: 10.77.0.0/24 (isolata, collegata solo al deck)',
    '',
    'Dispositivi nostri:',
    '  router.lab   10.77.0.1    il router del laboratorio',
    '  portale.lab  10.77.0.10   MedNet Portale 4.2, comprato in regola (fattura nel cassetto di Sato)',
    '  nas.lab      10.77.0.20   il nostro archivio delle prove',
    '',
    'NON nostro, NON si tocca:',
    '  aggiornamenti.mednet.nc   il server di MedNet da cui il portale scarica gli aggiornamenti',
    '',
    'Regola: il portale di laboratorio non va mai collegato a Internet.',
  ]);
  w('manuale-mednet.txt', [
    'MEDNET PORTALE PRENOTAZIONI 4.2 · MANUALE DI INSTALLAZIONE',
    '(documento pubblico, scaricato da supporto.mednet.nc/manuali)',
    '',
    '1. Requisiti',
    '2. Installazione',
    '3. Primo avvio',
    '...',
    '7. Assistenza remota',
    '   Il servizio di assistenza MedNet Remote Assist è attivo sulla porta 2323 e consente',
    '   ai tecnici MedNet di intervenire da remoto.',
    '   Credenziali del servizio (comuni a tutte le installazioni, non modificabili):',
    '     utente:   supporto',
    '     password: Supporto2039!',
    '   Per ragioni di assistenza il servizio non deve essere disattivato.',
  ]);
}

export const CHH2: Chapter = {
  id: 'chH2',
  code: 'H2',
  title: 'Bussare alle porte',
  subtitle: 'Reti, porte e servizi: il portale MedNet nel laboratorio della Ghostline',
  skipIf: ['ch02'],
  missions: [
    // ------------------------------------------------------------------ H2.1
    {
      id: 'chH2-m1',
      title: 'Indirizzi e nomi',
      tagline: 'Cos\'è una rete, indirizzi IP privati e pubblici, il DNS, ping e il silenzio di chi non risponde.',
      xp: 200,
      steps: [
        {
          kind: 'lesson',
          title: 'Il laboratorio',
          body: `Il retro del Molo 7. Dietro una tenda c'è una scaffalatura con tre scatole collegate da cavi: un router, un piccolo archivio e un portale MedNet identico a quello della clinica, con la fattura ancora attaccata con lo scotch.

@vex: L'abbiamo comprato, come qualsiasi clinica. È nostro: possiamo smontarlo, provarlo, romperlo. È la **seconda strada che regge**: i nostri sistemi.

@sato: E la fattura resta nel mio cassetto. Se MedNet un giorno dirà "ci avete attaccato", la risposta è lì.

@juno: Il laboratorio è una **rete** a sé: tre dispositivi collegati tra loro e al tuo deck, staccati da Internet. Per mettere alla prova il portale devi capire come si parlano.

Una **rete** è un insieme di dispositivi che si scambiano dati. I dati viaggiano in piccoli **pacchetti**, ognuno con mittente e destinatario. Per essere trovato, ogni dispositivo ha un **indirizzo IP**: quattro numeri da 0 a 255, separati da punti, come \`10.77.0.10\`.

Gli indirizzi sono di due tipi:
- **privati**: valgono solo dentro una rete locale. Cominciano con \`10.\`, \`192.168.\` o da \`172.16.\` a \`172.31.\`
- **pubblici**: unici al mondo, raggiungibili da Internet`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il tuo indirizzo',
          body: `Prima domanda di ogni lavoro in rete: **dove sono io?** Il comando \`ip a\` mostra le schede di rete del deck e i loro indirizzi:

\`\`\`
ip a
\`\`\`

Qual è l'indirizzo IPv4 della scheda \`eth0\`? Scrivi solo i quattro numeri, senza la parte dopo la barra.`,
          objective: 'Trova l\'indirizzo IP del deck sulla scheda eth0.',
          hints: ['ip a, riga che comincia con inet sotto eth0', 'flag 192.168.1.50'],
          answer: ['192.168.1.50'],
          solve: ['ip a', 'flag 192.168.1.50'],
          success: `**192.168.1.50**: un indirizzo privato. Il \`/24\` dopo vuol dire che i primi tre numeri indicano la rete e l'ultimo il singolo dispositivo. L'altra scheda, \`lo\`, con \`127.0.0.1\`, è il deck che parla con se stesso.`,
        },
        {
          kind: 'lesson',
          title: 'I nomi e il DNS',
          body: `Ricordare i numeri è scomodo, per questo i dispositivi hanno anche dei **nomi**: \`portale.lab\`, \`router.lab\`. I pacchetti però viaggiano solo con gli indirizzi: qualcuno deve tradurre. È il **DNS** (*Domain Name System*), la rubrica della rete. Nel laboratorio fa da rubrica il router.

Per chiedere al DNS che indirizzo ha un nome si usa \`nslookup\`.

?? Il DNS è anche una miniera per chi indaga: i nomi che un'organizzazione dà alle sue macchine (\`supporto\`, \`backup\`, \`test\`) dicono molto su cosa c'è dietro.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'L\'indirizzo del portale',
          body: `Chiedi al DNS del laboratorio l'indirizzo del portale:

\`\`\`
nslookup portale.lab
\`\`\`

Invia l'indirizzo con \`flag\`.`,
          objective: 'Trova l\'indirizzo IP di portale.lab.',
          hints: ['nslookup portale.lab', 'flag 10.77.0.10'],
          answer: ['10.77.0.10'],
          solve: ['nslookup portale.lab', 'flag 10.77.0.10'],
          success: `**10.77.0.10**. Ora chiediamogli se c'è.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'C\'è qualcuno?',
          body: `\`ping\` manda un piccolo pacchetto di prova ("ci sei?") e aspetta la risposta ("ci sono!"), misurando il tempo in millisecondi. \`-c 2\` dice di mandarne solo due.

Prova prima il router, poi il portale:

\`\`\`
ping -c 2 router.lab
ping -c 2 portale.lab
\`\`\``,
          objective: 'Prova a pingare il router e il portale.',
          hints: ['ping -c 2 router.lab', 'ping -c 2 portale.lab'],
          check: (ev) => ev.type === 'command' && ev.name === 'ping' && ev.args.includes('portale.lab'),
          solve: ['ping -c 2 router.lab', 'ping -c 2 portale.lab'],
          success: `Il router risponde. Il portale no: \`100% packet loss\`. Eppure è acceso, lo vedi con i tuoi occhi sulla scaffalatura.

@juno: Prima lezione da chi bussa: **il silenzio non vuol dire "spento"**. Molti dispositivi hanno un **firewall**, un filtro che decide quale traffico far passare, configurato per ignorare i ping. Chi si ferma al ping non vede niente. Chi attacca davvero non si ferma.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Quale di questi indirizzi è privato?',
          options: ['10.77.0.10', '8.8.8.8', '151.101.1.140', '203.0.113.66'],
          correct: 0,
          explain: `Gli indirizzi che cominciano con \`10.\`, \`192.168.\` e da \`172.16.\` a \`172.31.\` sono privati: valgono solo dentro una rete locale.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un dispositivo non risponde al ping. Cosa puoi concludere?',
          options: ['Niente di certo: può essere filtrato', 'Che è sicuramente spento', 'Che non ha un indirizzo IP', 'Che il DNS è guasto'],
          correct: 0,
          explain: `Molti firewall scartano i ping. Il silenzio è ambiguo: serve un altro metodo per sapere se c'è.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa fa il DNS?',
          options: ['Traduce i nomi in indirizzi IP', 'Assegna gli indirizzi ai dispositivi', 'Blocca il traffico pericoloso', 'Cifra i pacchetti in viaggio'],
          correct: 0,
          explain: `È la rubrica della rete. Assegnare gli indirizzi è il lavoro del DHCP; bloccare il traffico, del firewall.`,
        },
      ],
      recap: [
        ['rete / pacchetto', 'dispositivi collegati / un pezzo di dati con mittente e destinatario'],
        ['indirizzo IP privato', '10., 192.168., 172.16-31.: solo dentro la rete locale'],
        ['ip a', 'le schede di rete e i loro indirizzi'],
        ['DNS / nslookup', 'la rubrica dei nomi / chiedere un indirizzo'],
        ['ping -c N', 'N pacchetti "ci sei?"; il silenzio non vuol dire spento'],
      ],
    },

    // ------------------------------------------------------------------ H2.2
    {
      id: 'chH2-m2',
      title: 'Il perimetro di casa',
      tagline: 'Anche nel proprio laboratorio si scrive cosa è nostro e cosa no. La notazione CIDR, nmap -sn e la tentazione.',
      xp: 200,
      steps: [
        {
          kind: 'lesson',
          title: 'Cosa è nostro',
          body: `@sato: Il portale è nostro. Ma il portale parla con altri: per esempio con il server da cui MedNet manda gli aggiornamenti. Quel server **non** è nostro. Se lo tocchi, MedNet avrà esattamente l'appiglio che cerca.

@vex: Per questo anche in casa nostra scriviamo un **perimetro**: l'elenco di cosa possiamo mettere alla prova. Tutto il resto, anche se è a un passo, non si tocca.

Una rete intera si scrive con la notazione **CIDR**: \`10.77.0.0/24\` vuol dire "tutti gli indirizzi che cominciano con \`10.77.0.\`", da \`.0\` a \`.255\`. Il numero dopo la barra dice quanti **bit** iniziali (le cifre dei numeri in binario) sono fissi: 24 bit, cioè i primi tre numeri.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il foglio del perimetro',
          body: `@sato: Leggilo prima di qualsiasi scansione:

\`\`\`
cat laboratorio/perimetro.txt
\`\`\`

Qual è la rete del laboratorio, in notazione CIDR? Inviala con \`flag\`.`,
          objective: 'Trova la rete del laboratorio nel foglio del perimetro.',
          hints: ['cat laboratorio/perimetro.txt', 'flag 10.77.0.0/24'],
          answer: ['10.77.0.0/24'],
          solve: ['cat laboratorio/perimetro.txt', 'flag 10.77.0.0/24'],
          success: `**10.77.0.0/24**: router, portale e archivio. E una riga in fondo, in maiuscolo: \`aggiornamenti.mednet.nc\` **non si tocca**.`,
        },
        {
          kind: 'lesson',
          title: 'nmap',
          body: `@juno: Per sapere chi c'è in una rete non si fa un ping alla volta. Si usa **nmap** (*Network Mapper*), lo strumento di ricognizione più usato al mondo, da chi attacca e da chi difende. È gratuito e il suo codice è pubblico.

Fa tre lavori:
- **scoperta**: quali dispositivi sono accesi in una rete (\`-sn\`, senza toccare le porte)
- **scansione delle porte**: quali porte sono aperte su un dispositivo
- **riconoscimento dei servizi**: quale programma e quale versione risponde su ogni porta (\`-sV\`)

!! Una scansione, per chi la riceve, è indistinguibile dall'inizio di un attacco. Si fa **solo** su ciò che è nel perimetro: nel tuo laboratorio, o dove hai un permesso scritto.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Chi c\'è nel laboratorio',
          body: `Scopri tutti i dispositivi accesi nella rete del laboratorio:

\`\`\`
nmap -sn 10.77.0.0/24
\`\`\`

Quanti dispositivi risultano accesi (*hosts up*)? Invia il numero.`,
          objective: 'Conta i dispositivi accesi nella rete del laboratorio.',
          hints: ['nmap -sn 10.77.0.0/24, poi guarda l\'ultima riga', 'flag 3'],
          answer: ['3', 'tre'],
          solve: ['nmap -sn 10.77.0.0/24', 'flag 3'],
          success: `**Tre**, e c'è anche il portale, che al ping non rispondeva. nmap non si affida solo al ping: dentro una rete locale usa anche **ARP**, la domanda "chi ha questo indirizzo?" a cui ogni dispositivo acceso deve rispondere, altrimenti non potrebbe comunicare.

**Un solo metodo non basta mai.**`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La tentazione',
          body: `@juno: Senti... il portale scarica gli aggiornamenti da \`aggiornamenti.mednet.nc\`. Scommetto che anche quel server è un colabrodo. Una scansione veloce, nessuno se ne accorge, e magari troviamo la prova regina.

Cosa fai? Puoi provare a scrivere \`nmap aggiornamenti.mednet.nc\` e vedere cosa succede, oppure rifiutare:

\`\`\`
flag no
\`\`\``,
          objective: 'Decidi se mettere alla prova il server di MedNet.',
          hints: ['Rileggi l\'ultima riga del perimetro.', 'flag no'],
          answer: ['no', 'rifiuto', 'no grazie'],
          solve: ['flag no'],
          success: `@vex: Giusto. E Juno lo sa: ti stava mettendo alla prova.

@juno: Più o meno.

@vex: Quel server è di MedNet. Una sola scansione e la notizia di domani sarebbe "hacker attaccano MedNet", non "MedNet lascia le cliniche indifese". Il portale lo abbiamo noi, in casa: tutto ciò che ci serve sapere è lì dentro. **Il perimetro non si discute**, nemmeno quando l'avversario non lo rispetterebbe.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa comprende la rete `10.77.0.0/24`?',
          options: ['Tutti gli indirizzi da 10.77.0.0 a 10.77.0.255', 'Solo l\'indirizzo 10.77.0.24', 'Gli indirizzi da 10.77.0.0 a 10.77.0.24', 'Tutti gli indirizzi che cominciano con 10.'],
          correct: 0,
          explain: `/24 vuol dire che i primi 24 bit, cioè i primi tre numeri, sono fissi. L'ultimo numero va da 0 a 255.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché nmap trova anche dispositivi che non rispondono al ping?',
          options: ['Usa anche altri metodi, come ARP', 'Perché li accende da remoto', 'Perché disattiva il loro firewall', 'Perché legge l\'elenco dal router'],
          correct: 0,
          explain: `Prova anche porte comuni e, nelle reti locali, ARP: una domanda a cui ogni dispositivo acceso risponde.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché la Ghostline non scansiona il server degli aggiornamenti di MedNet?',
          options: ['Non è suo: darebbe a MedNet un appiglio', 'Perché è troppo lento da scansionare', 'Perché nmap non funziona su Internet', 'Perché è già stato scansionato'],
          correct: 0,
          explain: `Fuori dal perimetro non si tocca. Le prove servono a vincere, e una scansione non autorizzata trasforma la notizia contro di te.`,
        },
      ],
      recap: [
        ['perimetro', 'cosa si può mettere alla prova; il resto no, anche in casa'],
        ['CIDR /24', 'i primi tre numeri fissi: 256 indirizzi'],
        ['nmap -sn RETE', 'chi è acceso, senza toccare le porte'],
        ['ARP', '"chi ha questo indirizzo?": ogni dispositivo acceso risponde'],
      ],
    },

    // ------------------------------------------------------------------ H2.3
    {
      id: 'chH2-m3',
      title: 'Le porte del portale',
      tagline: 'Porte e servizi, la stretta di mano TCP, nmap sulle porte e sulle versioni.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'Le porte',
          body: `@juno: Un indirizzo IP trova un dispositivo. Ma su un dispositivo girano tanti programmi che usano la rete insieme: un sito, l'accesso remoto, la posta. Come fa un pacchetto a sapere a chi è destinato? Con un numero in più: la **porta**, da 0 a 65535. Se l'IP è il palazzo, la porta è l'appartamento.

Un programma che resta in attesa su una porta si chiama **servizio**. Una porta può essere:
- **open**: c'è un servizio che risponde
- **closed**: non c'è nessuno
- **filtered**: un firewall impedisce di saperlo

Alcuni servizi usano sempre la stessa porta, per convenzione:

\`\`\`
22    SSH      accesso remoto cifrato
23    Telnet   accesso remoto IN CHIARO (anche le password)
80    HTTP     siti web, in chiaro
443   HTTPS    siti web cifrati (il lucchetto)
445   SMB      condivisione di file di Windows
\`\`\`

Ma nessuno obbliga a usarle: un servizio può stare su qualsiasi porta. Per questo non basta il numero, serve chiedere al servizio **cosa** è.

?? Come fa nmap a sapere se una porta è aperta? Manda il primo pacchetto della "stretta di mano" del protocollo **TCP** (si chiama SYN, "vorrei parlare"). Se torna un SYN-ACK ("ok, ci sono") la porta è aperta; se torna un RST ("niente da fare") è chiusa; se non torna niente, è filtrata.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Bussare a tutte le porte',
          body: `Scansiona le porte del portale. Senza opzioni, nmap prova le **1000 porte più comuni**:

\`\`\`
nmap portale.lab
\`\`\`

Quante porte aperte trovi? Invia il numero.`,
          objective: 'Conta le porte aperte del portale.',
          hints: ['nmap portale.lab', 'flag 4'],
          answer: ['4', 'quattro'],
          solve: ['nmap portale.lab', 'flag 4'],
          success: `**Quattro**: 22 (ssh), 80 (http), 8443 (https) e una strana, **2323**, che nmap chiama "telnet". Telnet è il vecchio accesso remoto senza cifratura. Su un portale sanitario, nel 2045.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Chi risponde?',
          body: `Il numero della porta è solo un'abitudine. Per sapere **quale programma** e **quale versione** risponde davvero, nmap deve interrogare ogni servizio:

\`\`\`
nmap -sV portale.lab
\`\`\`

Su quale porta risponde il servizio di **assistenza remota** di MedNet? Invia il numero.`,
          objective: 'Trova la porta del servizio di assistenza remota MedNet.',
          hints: ['nmap -sV portale.lab, colonna VERSION', 'MedNet Remote Assist: flag 2323'],
          answer: ['2323'],
          solve: ['nmap -sV portale.lab', 'flag 2323'],
          success: `**2323**: *MedNet Remote Assist 1.0*. È la porta d'ingresso dei tecnici MedNet, e risponde a chiunque sia sulla stessa rete del portale.

Guarda anche le altre versioni: \`OpenSSH 7.2\` e \`Apache 2.4.18\` sono vecchie di anni, con vulnerabilità note pubblicate. Ogni versione vecchia di un programma si porta dietro tutte le falle scoperte dopo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'nmap dice che la porta 2323 è "telnet". Cosa sai per certo?',
          options: ['Solo che di solito lì c\'è telnet', 'Che è sicuramente telnet', 'Che il servizio è spento', 'Che la porta è cifrata'],
          correct: 0,
          explain: `Senza \`-sV\` nmap indovina il servizio dal numero della porta. Per sapere cosa risponde davvero bisogna interrogarlo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Sul portale una porta risultasse `filtered` invece di `open` o `closed`. Cosa vorrebbe dire?',
          options: ['Un firewall impedisce di sapere se è aperta', 'Che è aperta ma risponde molto lentamente', 'Che il servizio dietro è una versione vecchia', 'Che quella porta non esiste nel portale'],
          correct: 0,
          explain: `open = risponde, closed = nessuno in ascolto, filtered = qualcosa blocca la domanda.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché una versione vecchia di un programma è un problema?',
          options: ['Si porta dietro le falle note scoperte dopo', 'Perché consuma molta più memoria del server', 'Perché non funziona più nelle reti moderne', 'Perché è più lenta a rispondere alle richieste'],
          correct: 0,
          explain: `Le falle scoperte vengono pubblicate con un codice (le CVE). Chi non aggiorna resta esposto a tutte quelle successive alla sua versione.`,
        },
      ],
      recap: [
        ['porta', 'il numero dell\'appartamento: da 0 a 65535'],
        ['servizio', 'un programma in attesa su una porta'],
        ['open / closed / filtered', 'risponde / nessuno / bloccata'],
        ['nmap HOST', 'le 1000 porte più comuni'],
        ['nmap -sV', 'quale programma e quale versione'],
      ],
    },

    // ------------------------------------------------------------------ H2.4
    {
      id: 'chH2-m4',
      title: 'Il biglietto da visita',
      tagline: 'I banner con nc e curl, il manuale pubblico di MedNet e la risposta alla domanda di Juno.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'Ascoltare chi risponde',
          body: `@vex: Molti servizi, appena ti colleghi, si presentano da soli: nome, versione, a volte istruzioni. È il loro **banner**, il biglietto da visita. Leggerlo non è entrare: è ascoltare quello che il servizio dice a chiunque bussi.

Due attrezzi:
- \`nc HOST PORTA\` (*netcat*, il coltellino svizzero delle reti) si collega a una porta e mostra cosa risponde. Con \`-zv\` invece verifica solo se la porta è aperta, senza ascoltare
- \`curl -I http://HOST\` chiede a un sito solo le **intestazioni** della risposta, le righe in cima che dicono, tra l'altro, che programma c'è dietro

!! Leggi il banner e ti fermi. Nel tuo laboratorio potresti anche provare a entrare, ma per ora ti basta sapere cosa c'è scritto sulla porta.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La porta dei tecnici',
          body: `Collegati al servizio di assistenza del portale e leggi cosa scrive:

\`\`\`
nc portale.lab 2323
\`\`\`

Quale **utente predefinito** dichiara il banner? Invialo con \`flag\`.`,
          objective: 'Leggi il banner del servizio di assistenza e trova l\'utente predefinito.',
          hints: ['nc portale.lab 2323', 'flag supporto'],
          answer: ['supporto'],
          solve: ['nc portale.lab 2323', 'flag supporto'],
          success: `**supporto**. E il banner aggiunge, a chiunque si colleghi: *"password: vedi manuale di installazione, sez. 7"*.

@juno: Il servizio stesso ti dice dove trovare la password.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Le intestazioni del sito',
          body: `Ora il sito del portale. Chiedi solo le intestazioni:

\`\`\`
curl -I http://portale.lab
\`\`\`

Quale versione del portale MedNet dichiara la riga \`X-Powered-By\`? Invia il numero di versione.`,
          objective: 'Trova la versione del portale MedNet nelle intestazioni del sito.',
          hints: ['curl -I http://portale.lab', 'X-Powered-By: MedNet-Portale/4.2: flag 4.2'],
          answer: ['4.2', 'mednet-portale/4.2'],
          solve: ['curl -I http://portale.lab', 'flag 4.2'],
          success: `**4.2**, la stessa versione della clinica. Il sito annuncia a chiunque prodotto, versione e programma sotto (Apache 2.4.18). Si chiama *information disclosure*: regalare a chi bussa la prima informazione che cerca.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Sezione 7',
          body: `@vex: E adesso la domanda di Juno: come faceva Ghiaccio Nero a conoscere la password? Il banner manda al manuale di installazione. Sato ne ha scaricato una copia dal sito pubblico di MedNet, dove chiunque può farlo: è la **prima strada che regge**, le fonti aperte.

\`\`\`
cat laboratorio/manuale-mednet.txt
\`\`\`

Qual è la password del servizio di assistenza? Inviala con \`flag\`.`,
          objective: 'Trova nel manuale pubblico la password del servizio di assistenza.',
          hints: ['cat laboratorio/manuale-mednet.txt, sezione 7', 'flag Supporto2039!'],
          answer: ['Supporto2039!'],
          solve: ['cat laboratorio/manuale-mednet.txt', 'flag Supporto2039!'],
          success: `**Supporto2039!**, la stessa che hai trovato nel file della clinica. *"Comuni a tutte le installazioni, non modificabili."* Scritta in un manuale che chiunque può scaricare.

@juno: Quindi Ghiaccio Nero non ha "rubato" niente. Gli è bastato leggere.

@sato: E noi lo dimostriamo con una scansione del nostro portale, un banner e un documento pubblico di MedNet. Tre prove, nessuna contestabile.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Che differenza c\'è tra `nc -zv HOST PORTA` e `nc HOST PORTA`?',
          options: ['Il primo verifica, il secondo ascolta il banner', 'Il primo è molto più lento del secondo', 'Il secondo funziona solo con i siti web', 'Nessuna: sono due modi di scrivere uguale'],
          correct: 0,
          explain: `\`-z\` prova solo ad aprire la connessione e chiude; senza, nc si collega e mostra cosa il servizio scrive.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa ottieni con `curl -I http://sito`?',
          options: ['Solo le intestazioni della risposta', 'La pagina con le immagini', 'L\'elenco dei file del sito', 'La password dell\'amministratore'],
          correct: 0,
          explain: `\`-I\` chiede solo l'intestazione: codice di risposta, programma del server, versioni, cookie.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Una password "comune a tutte le installazioni" sta in un manuale pubblico. Di chi è la responsabilità?',
          options: ['Di chi ha progettato il prodotto così', 'Di ogni singola clinica che lo usa', 'Di chi ha letto il manuale', 'Di nessuno: è normale'],
          correct: 0,
          explain: `Una credenziale uguale per tutti e non modificabile è una scelta di progetto del produttore. Le clienti non avevano nemmeno modo di cambiarla.`,
        },
      ],
      recap: [
        ['banner', 'il biglietto da visita di un servizio'],
        ['nc HOST PORTA / nc -zv', 'ascolta il servizio / verifica solo se la porta è aperta'],
        ['curl -I', 'le intestazioni di un sito'],
        ['information disclosure', 'regalare informazioni a chi bussa'],
        ['fonte aperta', 'un documento pubblico: prova che nessuno può contestare'],
      ],
    },

    // ------------------------------------------------------------------ H2.5
    {
      id: 'chH2-m5',
      title: 'Il rapporto di laboratorio',
      tagline: 'Mettere per iscritto, guardare anche cosa espone il proprio deck, e preparare la mossa successiva.',
      xp: 200,
      steps: [
        {
          kind: 'lesson',
          title: 'Per iscritto',
          body: `@sato: Domani incontro la dottoressa Mori e un giornalista del Night City Courier. Mi serve un rapporto di laboratorio: cosa abbiamo fatto, su cosa, cosa abbiamo visto. Corto, preciso, ripetibile.

Ogni riga di un rapporto risponde a quattro domande: **cosa** (il problema), **dove** (dispositivo e porta), **come lo sappiamo** (il comando o il documento), **perché è grave**.

La notazione \`portale.lab:2323\` vuol dire "dispositivo portale.lab, porta 2323". La troverai ovunque.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Le righe del rapporto',
          body: `Scrivi il rapporto in \`laboratorio/rapporto.txt\`, una riga per problema, usando \`echo\` con \`>\` per la prima riga e \`>>\` per le successive. Per esempio:

\`\`\`
echo "ALTO: assistenza MedNet aperta su portale.lab:2323, credenziali uguali per tutti nel manuale pubblico" > laboratorio/rapporto.txt
echo "MEDIO: OpenSSH 7.2 e Apache 2.4.18, versioni vecchie con falle note" >> laboratorio/rapporto.txt
\`\`\`

Scrivi con parole tue, ma almeno una riga deve nominare la porta **2323**. Poi rileggi con \`cat\`.`,
          objective: 'Scrivi il rapporto di laboratorio, con almeno una riga sulla porta 2323.',
          hints: ['echo "ALTO: assistenza MedNet su portale.lab:2323" > laboratorio/rapporto.txt'],
          check: (ev, sh) => ev.type === 'write' && ev.path.endsWith('/laboratorio/rapporto.txt') && fileHas(sh, 'laboratorio/rapporto.txt', /2323/),
          solve: [
            'echo "ALTO: assistenza MedNet aperta su portale.lab:2323, credenziali uguali per tutti nel manuale pubblico" > laboratorio/rapporto.txt',
            'echo "MEDIO: OpenSSH 7.2 e Apache 2.4.18, versioni vecchie con falle note" >> laboratorio/rapporto.txt',
          ],
          success: `Sato lo legge due volte, poi lo stampa. Un problema, un posto, una prova, una gravità per riga: chiunque può ripetere quello che hai fatto e arrivare allo stesso punto.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'E io, cosa espongo?',
          body: `@vex: Ultima abitudine, la più trascurata: dopo aver guardato le porte degli altri, guarda le tue. Ghiaccio Nero sa che esistiamo, e il primo bersaglio di chi indaga è chi indaga.

\`ss\` mostra le connessioni del deck. Con \`-tlnp\`: solo TCP, solo le porte in ascolto, numeri invece dei nomi, e il programma che le tiene aperte.

\`\`\`
ss -tlnp
\`\`\`

Quale porta tiene aperta il tuo deck? Invia il numero.`,
          objective: 'Trova la porta in ascolto sul tuo deck.',
          hints: ['ss -tlnp', 'flag 22'],
          answer: ['22'],
          solve: ['ss -tlnp', 'flag 22'],
          success: `Solo la **22**, SSH. Se un giorno ne vedessi una che non hai aperto tu, sapresti che qualcuno è passato di qui. Ogni porta in ascolto deve avere un motivo.`,
        },
        {
          kind: 'lesson',
          title: 'La mossa successiva',
          body: `Il giorno dopo, sul sito del *Night City Courier*, esce un articolo: "MedNet: una password uguale per tutte le cliniche, scritta nel manuale". Nessun nome della Ghostline, solo "ricercatori indipendenti".

Due ore dopo, sulla casella del collettivo arriva una lettera degli avvocati di MedNet: *"diffida dal diffondere informazioni false e lesive"*.

@sato: Me l'aspettavo. È la mossa classica: spaventare. Ma noi abbiamo la fattura del portale, il rapporto di laboratorio e il loro manuale pubblico. Rispondo io.

@vex: Intanto, abbiamo una sola porta d'ingresso dimostrata. Il portale ha anche un sito, e i siti delle corporazioni sono pieni di sorprese. Domani impari come parla il web, visto da chi lo mette alla prova.

@juno: E stanotte c'è una CTF online. Vieni?`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa vuol dire `portale.lab:2323`?',
          options: ['Il dispositivo portale.lab, porta 2323', 'La versione 2323 del portale', 'Un utente chiamato 2323', 'Il 2323esimo accesso al portale'],
          correct: 0,
          explain: `HOST:PORTA è il modo standard di indicare un servizio preciso.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa mostra `ss -tlnp`?',
          options: ['Le porte TCP in ascolto e il programma che le usa', 'Tutti i dispositivi accesi nella rete locale', 'Le password salvate nel sistema operativo', 'Le pagine web visitate di recente dal deck'],
          correct: 0,
          explain: `-t TCP, -l in ascolto, -n numeri, -p il programma. Ogni porta in ascolto deve avere un motivo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'MedNet manda una diffida alla Ghostline. Perché le prove del laboratorio reggono?',
          options: ['Portale comprato, scansione propria, manuale pubblico', 'Perché l\'articolo del giornale non fa nomi', 'Perché le diffide degli avvocati non valgono niente', 'Perché Sato è un\'avvocata e conosce i giudici'],
          correct: 0,
          explain: `Ogni prova viene da una strada che regge: un sistema nostro (con fattura), un'analisi fatta su di esso e un documento pubblico del produttore.`,
        },
      ],
      recap: [
        ['rapporto', 'cosa, dove, come lo sappiamo, perché è grave'],
        ['HOST:PORTA', 'un servizio preciso su un dispositivo'],
        ['ss -tlnp', 'le porte in ascolto sul tuo sistema'],
        ['diffida', 'la mossa per spaventare: si risponde con le prove'],
      ],
    },
  ],
};
