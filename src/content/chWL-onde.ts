// Campagna CYBER SECURITY · capitolo WL · Onde e oggetti.
// L'Hotel Kessler di Porto Vetro: reti Wi-Fi, un gemello cattivo nella hall, telecamere e
// serrature con la password di fabbrica, un'app "torcia" che legge gli SMS. Wireless,
// IoT e dispositivi mobili, sempre dal lato di chi difende e con file di laboratorio.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { Chapter } from '../game/types';

const ROGUE = 'F0:9F:C2:66:13:37';
const GUEST = 'A4:2B:8C:10:00:02';
const POS = '7A:3E:11:C0:00:C1';
const CLIENTS: [string, string][] = [
  [POS, 'POS-RECEPTION  terminale dei pagamenti alla reception'],
  ['7A:3E:11:C0:00:C2', 'TAB-CONCIERGE  tablet del concierge'],
  ['7A:3E:11:C0:00:C3', 'TEL-DIREZIONE  telefono della direttrice'],
  ['5C:CF:7F:00:10:44', 'ospite camera 204'],
  ['5C:CF:7F:00:10:51', 'ospite camera 311'],
];

/** Il registro del sensore wireless (WIDS) nella sera dell'attacco. */
export function buildWidsLog(): string {
  const out: string[] = [];
  const t0 = 21 * 3600 + 14 * 60;
  const hms = (s: number) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');
  out.push(`2045-12-02T${hms(t0 - 600)} BEACON bssid=${ROGUE} essid=Kessler-Ospiti ch=6 NUOVO`);
  // 40 pacchetti di disconnessione falsificati a nome dell'AP vero: 22 al POS, 12 al tablet, 6 al telefono
  const plan = [...Array(22).fill(POS), ...Array(12).fill('7A:3E:11:C0:00:C2'), ...Array(6).fill('7A:3E:11:C0:00:C3')];
  const order: string[] = [];
  for (let i = 0; plan.length; i++) order.push(plan.splice((i * 7) % plan.length, 1)[0]);
  order.forEach((c, i) => out.push(`2045-12-02T${hms(t0 + i * 3)} DEAUTH bssid=${GUEST} client=${c} motivo=7`));
  const after = t0 + 130;
  out.push(`2045-12-02T${hms(after)} ASSOC bssid=${ROGUE} client=7A:3E:11:C0:00:C2`);
  out.push(`2045-12-02T${hms(after + 4)} ASSOC bssid=${GUEST} client=5C:CF:7F:00:10:44`);
  out.push(`2045-12-02T${hms(after + 9)} ASSOC bssid=${ROGUE} client=${POS}`);
  out.push(`2045-12-02T${hms(after + 15)} ASSOC bssid=${ROGUE} client=5C:CF:7F:00:10:51`);
  out.push(`2045-12-02T${hms(after + 22)} ASSOC bssid=${GUEST} client=7A:3E:11:C0:00:C3`);
  out.push(`2045-12-02T${hms(after + 40)} PROBE client=5C:CF:7F:00:10:44 essid=CasaMia-5G`);
  return out.join('\n') + '\n';
}

export function addWirelessFiles(sh: Shell): void {
  const mine = { owner: sh.user, group: sh.user };
  const w = (rel: string, text: string | string[]) => sh.localFs.writeFile(`${sh.home}/onde/${rel}`, Array.isArray(text) ? text.join('\n') + '\n' : text, mine);
  w('LEGGIMI.txt', [
    'CONTRATTO · Hotel Kessler, Porto Vetro · verifica delle reti senza fili e dei dispositivi',
    '',
    'Ieri sera il terminale dei pagamenti della reception si è scollegato più volte.',
    'Due ospiti dicono che la rete "Kessler-Ospiti" chiedeva di nuovo la password della camera.',
    'La direzione autorizza la verifica di Wi-Fi, dispositivi connessi e telefoni aziendali (lettera nel fascicolo).',
    '',
    'scan.txt            le reti che si sentono nella hall (ricevitore in ascolto, nessun pacchetto inviato)',
    'ap_autorizzati.txt  gli access point installati dall\'hotel',
    'wids.log            il sensore wireless: disconnessioni, associazioni, richieste',
    'clienti.txt         i dispositivi dell\'hotel per indirizzo MAC',
    'ap_ospiti.conf      la configurazione della rete ospiti',
    'iot.csv             l\'inventario dei dispositivi "intelligenti"',
    'app/                l\'app installata sui telefoni della reception',
    'mdm.csv             lo stato dei telefoni aziendali, dalla console di gestione',
  ]);
  w('scan.txt', [
    'BSSID              PWR  CH  ENC   CIPHER  AUTH  ESSID',
    'A4:2B:8C:10:00:01  -41   1  WPA2  CCMP    PSK   Kessler-Staff',
    `${GUEST}  -44   6  OPN                 Kessler-Ospiti`,
    'A4:2B:8C:10:00:03  -60  11  WPA3  CCMP    SAE   Kessler-Direzione',
    'A4:2B:8C:10:00:04  -72   1  WEP   WEP           Magazzino-Kessler',
    `${ROGUE}  -38   6  OPN                 Kessler-Ospiti`,
    '3C:84:6A:21:9E:02  -80  11  WPA2  CCMP    PSK   NightNet-4G-7712',
    '9C:53:22:0A:44:10  -58   6  WPA2  CCMP    MGT   Kessler-Staff-ENT',
    'B8:27:EB:51:00:9A  -66   3  OPN                 CAM-PARK-01-SETUP',
  ]);
  w('ap_autorizzati.txt', [
    '# access point installati dall\'hotel (aggiornato a novembre)',
    'A4:2B:8C:10:00:01  Kessler-Staff       reception',
    `${GUEST}  Kessler-Ospiti      hall`,
    'A4:2B:8C:10:00:03  Kessler-Direzione   primo piano',
    'A4:2B:8C:10:00:04  Magazzino-Kessler   magazzino (vecchio, da sostituire)',
    '9C:53:22:0A:44:10  Kessler-Staff-ENT   reception (nuovo, con certificati)',
  ]);
  w('wids.log', buildWidsLog());
  w('clienti.txt', ['# dispositivi conosciuti', ...CLIENTS.map(([m, d]) => `${m}  ${d}`)]);
  w('ap_ospiti.conf', [
    '# Kessler-Ospiti · configurazione',
    'essid=Kessler-Ospiti',
    'sicurezza=aperta',
    'portale_captive=si',
    'client_isolation=off',
    'vlan=10',
    '# la vlan 10 è la stessa dei PC della reception',
  ]);
  w('iot.csv', [
    'nome,ip,produttore,modello,firmware,password_predefinita,rete',
    'CAM-HALL-01,10.20.30.11,CamVision,CV-200,1.2.0,si,iot',
    'CAM-HALL-02,10.20.30.12,CamVision,CV-200,2.1.4,no,iot',
    'CAM-PARK-01,10.20.30.13,CamVision,CV-210,1.9.9,si,iot',
    'TERMO-SALA,10.20.30.21,Climatek,T-5,4.0.1,no,iot',
    'TV-LOBBY,10.20.10.40,Visiomax,VX-55,7.3,no,uffici',
    'SERRATURA-101,10.20.30.31,LockNet,LN-3,3.3.2,si,iot',
    'STAMPANTE-REC,10.20.10.50,Printwell,P-90,5.0,no,uffici',
    'FRIGO-BAR,10.20.10.61,Kryo,K-1,0.9,si,uffici',
  ]);
  w('app/AndroidManifest.xml', [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<manifest package="nc.torciaplus.app" android:versionName="3.1">',
    '  <uses-permission android:name="android.permission.CAMERA"/>',
    '  <uses-permission android:name="android.permission.READ_SMS"/>',
    '  <uses-permission android:name="android.permission.RECORD_AUDIO"/>',
    '  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>',
    '  <uses-permission android:name="android.permission.READ_CONTACTS"/>',
    '  <uses-permission android:name="android.permission.INTERNET"/>',
    '  <application android:label="TorciaPlus" android:usesCleartextTraffic="true">',
    '    <activity android:name=".Torcia"/>',
    '  </application>',
    '</manifest>',
  ]);
  w('app/fonte.txt', [
    'TorciaPlus 3.1 · installata da un file .apk scaricato da un forum, non dallo store ufficiale.',
    'L\'ha messa la reception "perché la torcia del telefono era scomoda".',
  ]);
  w('mdm.csv', [
    'dispositivo,utente,sistema,patch,root,cifratura,blocco_schermo',
    'TEL-01,a.weber,NightOS 15,2045-11,no,si,si',
    'TEL-02,l.okafor,NightOS 15,2045-11,no,si,si',
    'TEL-03,reception,NightOS 13,2045-02,no,si,no',
    'TEL-04,m.santos,NightOS 15,2045-10,si,si,si',
    'TEL-05,direzione,NightOS 15,2045-11,no,si,si',
    'TAB-06,concierge,NightOS 14,2045-08,no,no,si',
  ]);
}

const readOf = (rel: string) => (ev: ShellEvent, sh: Shell) => ev.type === 'read' && ev.path === `${sh.home}/onde/${rel}`;

export const CHWL: Chapter = {
  id: 'chWL',
  code: 'WL',
  title: 'Onde e oggetti',
  subtitle: 'Wi-Fi, dispositivi intelligenti e telefoni: la rete che non passa dai cavi',
  missions: [
    // ------------------------------------------------------------------ WL.1
    {
      id: 'chWL-m1',
      title: 'Cosa c\'è nell\'aria',
      tagline: 'SSID, BSSID, canali e cifrature: leggere una scansione Wi-Fi.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Una rete che attraversa i muri',
          body: `@rook: Lavoro all'Hotel Kessler, a Porto Vetro. Il terminale dei pagamenti si scollega, gli ospiti vedono richieste di password strane. La direzione ha firmato: possiamo guardare tutto quello che vola nell'aria.

@nyx: Il Wi-Fi è una rete come le altre, con una differenza enorme: **non serve un cavo per entrarci**. Il segnale esce dalle finestre, arriva in strada, nel parcheggio, nell'appartamento di fronte. Chiunque abbia un'antenna lo sente.

@nyx: Tre parole da sapere subito:
- **SSID** (o ESSID): il **nome** della rete, quello che vedi nel telefono. Lo sceglie chi la installa, e quindi **chiunque può copiarlo**
- **BSSID**: l'indirizzo MAC dell'**access point**, cioè dell'antenna che trasmette. Una rete grande ha più antenne con lo stesso nome e BSSID diversi
- **canale**: la "corsia" radio usata. Due reti sullo stesso canale si disturbano

?? Ascoltare le reti (scansione passiva) non invia niente: il ricevitore sente i **beacon**, i messaggi con cui ogni access point annuncia il suo nome più volte al secondo. È il primo passo di ogni verifica wireless.`,
        },
        {
          kind: 'task',
          title: 'Il fascicolo',
          body: `Leggi le istruzioni del contratto, con l'elenco dei file.`,
          objective: 'Leggi onde/LEGGIMI.txt.',
          hints: ['cat legge un file.', 'cat onde/LEGGIMI.txt'],
          check: readOf('LEGGIMI.txt'),
          success: `Il ricevitore è stato **solo in ascolto**: nessun pacchetto inviato. In una verifica wireless anche questo va scritto, perché disturbare le reti degli altri (anche quelle dei vicini) non è autorizzato da nessun contratto.`,
        },
        {
          kind: 'lesson',
          title: 'Quattro generazioni di lucchetti',
          body: `@nyx: La colonna **ENC** della scansione dice come è protetta una rete. Dalla peggiore alla migliore:
- **OPN** (aperta): nessuna cifratura. Tutto ciò che non è già cifrato (HTTPS, VPN) viaggia leggibile per chiunque ascolti
- **WEP**: lo standard del secolo scorso. Si rompe in pochi minuti, con qualunque password. **Va spento**, non "migliorato"
- **WPA2**: lo standard più diffuso. Con **PSK** (una password condivisa) è sicuro quanto quella password: chi cattura l'inizio di una connessione può provare milioni di password **offline**, senza farsi vedere
- **WPA3**: il più recente. Con **SAE** ogni tentativo richiede di parlare con l'access point, quindi niente prove offline; e i messaggi di gestione sono protetti

@nyx: La colonna **AUTH** dice come si entra: PSK e SAE sono password condivise; **MGT** (o "Enterprise", 802.1X) vuol dire che ognuno entra con le **proprie credenziali** o con un certificato, controllati da un server. È la scelta giusta per il personale: quando qualcuno se ne va, si disattiva il suo account, non si cambia la password a tutti.`,
        },
        {
          kind: 'task',
          title: 'Il lucchetto rotto',
          body: `Guarda tutta la scansione:

\`\`\`
cat onde/scan.txt
\`\`\`

Poi cerca la rete che usa ancora WEP:

\`\`\`
grep WEP onde/scan.txt
\`\`\`

Invia il suo nome (ESSID).`,
          objective: 'Trova la rete protetta con WEP.',
          hints: ['grep WEP onde/scan.txt', 'L\'ultimo campo della riga è il nome: flag Magazzino-Kessler'],
          answer: ['Magazzino-Kessler'],
          success: `**Magazzino-Kessler**: la rete del magazzino, con un lucchetto che si apre in pochi minuti. E dal magazzino, spesso, si arriva al resto della rete. Raccomandazione: spegnerla e spostare i dispositivi su WPA2/WPA3.`,
        },
        {
          kind: 'task',
          title: 'Le reti senza lucchetto',
          body: `Conta le reti **aperte**, quelle con \`OPN\`:

\`\`\`
grep -c OPN onde/scan.txt
\`\`\`

Invia il numero.`,
          objective: 'Conta le reti aperte nella scansione.',
          hints: ['grep -c conta le righe che contengono il testo.', 'grep -c OPN onde/scan.txt: flag 3'],
          answer: ['3', 'tre'],
          success: `**Tre**. Una è la rete ospiti (aperta per scelta, con un portale di accesso). Una è \`CAM-PARK-01-SETUP\`: una telecamera che, dopo l'installazione, ha lasciato acceso il suo Wi-Fi di configurazione. E la terza... ha lo stesso nome della rete ospiti. Guardiamola meglio.`,
        },
        {
          kind: 'task',
          title: 'Due reti con lo stesso nome',
          body: `Cerca tutte le antenne che si chiamano \`Kessler-Ospiti\`:

\`\`\`
grep Kessler-Ospiti onde/scan.txt
\`\`\`

Poi confronta i BSSID con quelli che l'hotel ha davvero installato:

\`\`\`
cat onde/ap_autorizzati.txt
\`\`\`

Invia il BSSID che **non** è dell'hotel.`,
          objective: 'Trova l\'access point non autorizzato che si finge la rete ospiti.',
          hints: ['grep Kessler-Ospiti onde/scan.txt, poi cat onde/ap_autorizzati.txt', `Il BSSID che non compare tra gli autorizzati: flag ${ROGUE}`],
          answer: [ROGUE],
          success: `**${ROGUE}**: un access point che nessuno dell'hotel ha installato, con lo stesso nome della rete ospiti e un **segnale più forte** (-38 contro -44). È un **evil twin**, un gemello cattivo: i telefoni si collegano all'antenna che sentono meglio, cioè alla sua.

!! Un SSID non prova niente: chiunque può chiamare la propria rete "Kessler-Ospiti". Per questo l'elenco degli access point autorizzati (e un sensore che lo controlla) è la base della difesa wireless.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché una rete WPA2 con password condivisa (PSK) è rischiosa se la password è debole?',
          options: ['Perché la password viaggia in chiaro a ogni connessione', 'Perché chi cattura una connessione può provare password offline', 'Perché WPA2 non cifra il traffico', 'Perché ogni telefono ha una password diversa'],
          correct: 1,
          explain: `La password non viaggia, ma dall'inizio di una connessione catturata si possono provare milioni di password su un computer qualsiasi, senza più toccare la rete. Con una password lunga e casuale non funziona; con "Kessler2045" sì. WPA3-SAE chiude questa strada.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'L\'hotel vuole che chi lascia il lavoro perda subito l\'accesso al Wi-Fi del personale. Cosa scegli?',
          options: ['WPA2 con una password cambiata ogni anno', 'Una rete aperta con portale captive', 'WPA2/WPA3 Enterprise, con un account per persona', 'Nascondere il nome della rete'],
          correct: 2,
          explain: `Con l'autenticazione Enterprise (802.1X) ognuno entra con le proprie credenziali o il proprio certificato: si disattiva l'account e basta. Nascondere l'SSID non protegge: i telefoni lo cercano per nome e lo rivelano.`,
        },
      ],
      recap: [
        ['SSID / BSSID', 'il nome della rete / l\'indirizzo dell\'antenna che la trasmette'],
        ['OPN, WEP, WPA2, WPA3', 'dalla rete senza lucchetto a quella più robusta'],
        ['PSK, SAE, MGT', 'password condivisa, password con scambio sicuro, credenziali personali'],
        ['evil twin', 'un access point falso con lo stesso nome di quello vero'],
        ['grep -c', 'contare le righe che contengono un testo'],
      ],
    },

    // ------------------------------------------------------------------ WL.2
    {
      id: 'chWL-m2',
      title: 'Il gemello cattivo',
      tagline: 'Disconnessioni forzate, access point falsi e la rete ospiti che vede tutto.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Come si ruba una connessione',
          body: `@nyx: L'evil twin da solo non basta: i telefoni già collegati all'antenna vera ci restano. Allora l'attaccante li **butta fuori**.

@nyx: In WPA2 i messaggi di gestione, come la **deautenticazione** ("sei disconnesso"), non sono firmati. Chiunque può mandarne uno fingendosi l'access point. Il telefono si scollega, cerca di nuovo "Kessler-Ospiti", trova il gemello con il segnale più forte... e ci si collega.

@nyx: Da lì l'attaccante è **in mezzo** (man-in-the-middle): vede il traffico non cifrato, può mostrare una pagina "inserisci di nuovo la password della camera", può spingere aggiornamenti falsi.

?? La difesa si chiama **PMF** (Protected Management Frames, 802.11w): i messaggi di gestione vengono firmati e quelli falsi ignorati. In WPA3 è obbligatoria. Un **WIDS** (wireless IDS) sente comunque le raffiche di disconnessioni e gli access point sconosciuti, e dà l'allarme.`,
        },
        {
          kind: 'task',
          title: 'La raffica',
          body: `L'hotel ha un sensore wireless. Conta i messaggi di disconnessione registrati ieri sera:

\`\`\`
grep -c DEAUTH onde/wids.log
\`\`\`

Invia il numero.`,
          objective: 'Conta i messaggi DEAUTH nel registro del sensore.',
          hints: ['grep -c DEAUTH onde/wids.log', 'flag 40'],
          answer: ['40', 'quaranta'],
          success: `**Quaranta** disconnessioni in due minuti, tutte "firmate" dall'access point vero della rete ospiti. Un access point non butta fuori i suoi clienti a raffica: è un attacco.`,
        },
        {
          kind: 'task',
          title: 'Il bersaglio',
          body: `L'attaccante non ha colpito tutti allo stesso modo. Conta le disconnessioni per dispositivo (il quarto campo è il client):

\`\`\`
grep DEAUTH onde/wids.log | cut -d " " -f 4 | sort | uniq -c | sort -rn
\`\`\`

Poi scopri di chi è il dispositivo più colpito:

\`\`\`
grep ${POS} onde/clienti.txt
\`\`\`

Invia il nome del dispositivo (la prima parola dopo il MAC).`,
          objective: 'Trova il dispositivo più bersagliato e il suo nome.',
          hints: ['grep DEAUTH onde/wids.log | cut -d " " -f 4 | sort | uniq -c | sort -rn', `grep ${POS} onde/clienti.txt: flag POS-RECEPTION`],
          answer: ['POS-RECEPTION'],
          success: `**POS-RECEPTION**: 22 disconnessioni su 40. Il bersaglio era il **terminale dei pagamenti**. Ecco perché si scollegava: qualcuno voleva che si ricollegasse altrove.`,
        },
        {
          kind: 'task',
          title: 'Chi è cascato',
          body: `Ora guarda chi si è **associato** (collegato) al gemello cattivo:

\`\`\`
grep ASSOC onde/wids.log | grep ${ROGUE}
\`\`\`

Quanti dispositivi diversi? Invia il numero.`,
          objective: 'Conta i dispositivi collegati all\'access point falso.',
          hints: [`grep ASSOC onde/wids.log | grep ${ROGUE}`, 'Tre righe, tre client diversi: flag 3'],
          answer: ['3', 'tre'],
          success: `**Tre**: il tablet del concierge, il terminale dei pagamenti e l'ospite della 311. Il POS cifra le transazioni da sé (dovrebbe: va verificato col fornitore), ma il tablet e l'ospite hanno navigato per minuti attraverso l'antenna di qualcun altro.

Le azioni: trovare fisicamente l'antenna (segue il segnale più forte, -38: è vicina), attivare la **PMF** sugli access point, spostare il POS su una rete cablata o dedicata.`,
        },
        {
          kind: 'task',
          title: 'La rete ospiti',
          body: `C'è un secondo problema, anche senza attaccanti. Leggi la configurazione della rete ospiti:

\`\`\`
cat onde/ap_ospiti.conf
\`\`\`

Quale impostazione permette agli ospiti di vedere i dispositivi **degli altri ospiti** sulla stessa rete? Invia il suo nome (la parte prima del \`=\`).`,
          objective: 'Trova l\'impostazione che lascia comunicare tra loro i client della rete ospiti.',
          hints: ['cat onde/ap_ospiti.conf', 'Isolare i client vuol dire impedire che si parlino: flag client_isolation'],
          answer: ['client_isolation', 'client_isolation=off'],
          success: `**client_isolation=off**: ogni ospite può raggiungere i telefoni e i portatili degli altri. Va accesa: ognuno parla solo con Internet.

E guarda la riga sotto: la rete ospiti è nella **stessa VLAN dei PC della reception**. Un ospite qualunque è nella rete dei computer dell'hotel. Va messa in una VLAN separata, che esce solo verso Internet: è la **segmentazione** che hai visto con il firewall, applicata all'aria.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Quale contromisura rende inutili le disconnessioni falsificate?',
          options: ['Cambiare canale all\'access point', 'Abbassare la potenza del segnale', 'Firmare i messaggi di gestione (PMF)', 'Nascondere il nome della rete'],
          correct: 2,
          explain: `Con la PMF i messaggi di gestione sono firmati: una deautenticazione che non viene davvero dall'access point viene scartata. In WPA3 è obbligatoria, in WPA2 si può attivare se tutti i dispositivi la supportano.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un ospite si collega a una rete aperta con il nome dell\'hotel. Cosa lo protegge anche se la rete è un evil twin?',
          options: ['Il nome della rete corretto', 'Il traffico cifrato da sé: HTTPS e VPN', 'Il portale captive con il numero di camera', 'La distanza dall\'access point'],
          correct: 1,
          explain: `Chi controlla l'access point vede tutto ciò che non è già cifrato. HTTPS (con il lucchetto senza avvisi) e una VPN mantengono riservati i contenuti anche su una rete ostile. Il portale captive non cifra niente.`,
        },
      ],
      recap: [
        ['deautenticazione', 'il messaggio "sei disconnesso", falsificabile in WPA2'],
        ['PMF / 802.11w', 'firma i messaggi di gestione: obbligatoria in WPA3'],
        ['WIDS', 'il sensore che sente access point sconosciuti e raffiche di disconnessioni'],
        ['client isolation', 'i client della stessa rete non si vedono tra loro'],
        ['cut | sort | uniq -c | sort -rn', 'chi compare più volte in un registro'],
      ],
    },

    // ------------------------------------------------------------------ WL.3
    {
      id: 'chWL-m3',
      title: 'Oggetti che parlano',
      tagline: 'Telecamere, serrature, frigoriferi: l\'Internet delle cose e i suoi difetti di fabbrica.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Computer travestiti',
          body: `@nyx: Una telecamera, una serratura elettronica, un termostato, una TV: sono **computer**. Piccoli, con un sistema operativo ridotto, un server web per la configurazione e spesso un Wi-Fi tutto loro. È l'**IoT**, l'Internet delle cose.

@nyx: Hanno sempre gli stessi difetti:
- **password di fabbrica** uguali per tutti gli esemplari, scritte nel manuale che chiunque scarica
- **firmware** (il loro software) che nessuno aggiorna, e che il produttore smette di correggere dopo pochi anni
- **servizi accesi** che non servono: Telnet, pagine di configurazione, il Wi-Fi di installazione
- e, peggio di tutto, **stanno nella stessa rete dei computer importanti**

@rook: Una telecamera da quaranta eddies nella rete dei pagamenti è una porta sul retro. Le botnet più grandi della storia sono fatte di telecamere e router con la password di fabbrica.

?? Le regole europee stanno cambiando le cose: il Cyber Resilience Act chiede ai produttori di non vendere dispositivi con password predefinite uguali per tutti e di correggere le vulnerabilità per tutta la vita del prodotto.`,
        },
        {
          kind: 'task',
          title: 'Le password di fabbrica',
          body: `Apri l'inventario dei dispositivi:

\`\`\`
cat onde/iot.csv
\`\`\`

Conta quelli che hanno ancora la **password predefinita** (sesto campo uguale a \`si\`):

\`\`\`
awk -F, '$6 == "si"' onde/iot.csv | wc -l
\`\`\`

Invia il numero.`,
          objective: 'Conta i dispositivi con la password di fabbrica.',
          hints: ['awk -F, separa i campi con la virgola; $6 è il sesto campo.', `awk -F, '$6 == "si"' onde/iot.csv | wc -l: flag 4`],
          answer: ['4', 'quattro'],
          success: `**Quattro su otto**: due telecamere, una serratura delle camere e il frigorifero del bar. Ognuno si apre con la password stampata nel manuale.`,
        },
        {
          kind: 'task',
          title: 'Nel posto sbagliato',
          body: `I dispositivi IoT dovrebbero stare nella rete \`iot\`, separata. Cerca quello che ha la password di fabbrica **e** sta nella rete degli uffici:

\`\`\`
awk -F, '$6 == "si" && $7 == "uffici"' onde/iot.csv
\`\`\`

Invia il suo nome.`,
          objective: 'Trova il dispositivo con password di fabbrica nella rete degli uffici.',
          hints: [`awk -F, '$6 == "si" && $7 == "uffici"' onde/iot.csv`, 'flag FRIGO-BAR'],
          answer: ['FRIGO-BAR'],
          success: `**FRIGO-BAR**: un frigorifero "intelligente" con firmware 0.9 e password di fabbrica, nella stessa rete dei computer della reception. È il genere di oggetto che nessuno controlla mai, e da cui si arriva dappertutto.

Soluzione: rete **iot** separata, che parla solo con i server che le servono (e mai con gli uffici).`,
        },
        {
          kind: 'task',
          title: 'Firmware vecchio',
          body: `Le telecamere CamVision hanno firmware diversi. Guardale:

\`\`\`
grep CamVision onde/iot.csv
\`\`\`

E controlla le vulnerabilità note per la versione più vecchia, e per quella di mezzo:

\`\`\`
cve camvision 1.2.0
cve camvision 1.9.9
\`\`\`

Quante telecamere sono vulnerabili? Invia il numero.`,
          objective: 'Conta le telecamere con firmware vulnerabile.',
          hints: ['grep CamVision onde/iot.csv, poi cve camvision con ogni versione', 'Sono vulnerabili le versioni sotto la 2.0: la 1.2.0 e la 1.9.9. flag 2'],
          answer: ['2', 'due'],
          success: `**Due**: CAM-HALL-01 e CAM-PARK-01. La vulnerabilità permette di eseguire comandi senza password: quelle due telecamere sono, in pratica, computer a disposizione di chiunque le raggiunga.

L'ordine delle azioni: aggiornare il firmware (o spegnere, se il produttore non lo corregge più), cambiare le password, spegnere il Wi-Fi di installazione di CAM-PARK-01, spostare tutto nella rete iot.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Il produttore di una telecamera non rilascia più aggiornamenti. La telecamera serve ancora. Cosa fai?',
          options: ['La lasci com\'è, finché funziona bene', 'La isoli e ne pianifichi la sostituzione', 'Le cambi solo il nome sulla rete', 'La sposti nella rete degli uffici'],
          correct: 1,
          explain: `Un dispositivo senza supporto (end of life) non verrà più corretto. Se non si può sostituire subito si applica un **controllo compensativo**: isolarlo, limitare chi lo raggiunge, sorvegliarlo. E si mette la sostituzione nel piano.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché le botnet di dispositivi IoT sono così grandi?',
          options: ['Sono più potenti dei normali PC', 'Milioni di esemplari, stessa password', 'Usano solo il Wi-Fi, mai i cavi', 'Il loro traffico è sempre cifrato'],
          correct: 1,
          explain: `Un programma automatico prova le password di fabbrica su tutti i dispositivi raggiungibili da Internet. Con milioni di esemplari identici e mai configurati, ne trova a centinaia di migliaia.`,
        },
      ],
      recap: [
        ['IoT', 'dispositivi "intelligenti": piccoli computer con firmware e servizi propri'],
        ['password di fabbrica', 'uguale per tutti gli esemplari: va cambiata all\'installazione'],
        ['firmware e fine supporto', 'si aggiorna; senza aggiornamenti si isola e si sostituisce'],
        ['awk -F, \'$6 == "si" && $7 == "uffici"\'', 'filtrare un CSV su più condizioni'],
        ['cve prodotto versione', 'vulnerabilità note per una versione'],
      ],
    },

    // ------------------------------------------------------------------ WL.4
    {
      id: 'chWL-m4',
      title: 'Il telefono in tasca',
      tagline: 'Permessi delle app, installazioni fuori dallo store e gestione dei telefoni aziendali.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Un computer che va dappertutto',
          body: `@nyx: Il telefono della reception riceve i codici di verifica della banca dell'hotel, le email della direzione, le chiamate dei clienti. E va dappertutto: si perde, si presta, si collega a reti sconosciute.

@nyx: I rischi principali:
- **app con troppi permessi**: una torcia non ha bisogno di leggere gli SMS. Se lo chiede, vuole qualcosa
- **sideloading**: installare app da file scaricati invece che dallo store. Si salta il controllo, e le app modificate con dentro un malware girano proprio così
- **root / jailbreak**: togliere le protezioni del sistema. Un'app malevola diventa onnipotente
- **sistema non aggiornato**, **niente blocco schermo**, **memoria non cifrata**: un telefono perso diventa una fuga di dati

@nyx: Le aziende li gestiscono con un **MDM** (Mobile Device Management): una console che vede lo stato di ogni telefono, impone il blocco schermo e la cifratura, installa le app approvate e, se il telefono si perde, lo cancella da remoto.

?? Con il **BYOD** (Bring Your Own Device, il telefono personale usato anche per lavoro) si separano i dati: un "profilo di lavoro" gestito dall'azienda, e il resto che resta privato.`,
        },
        {
          kind: 'task',
          title: 'Cosa chiede la torcia',
          body: `Sul telefono della reception c'è un'app torcia. Leggi da dove arriva:

\`\`\`
cat onde/app/fonte.txt
\`\`\`

Poi conta i permessi che chiede, nel suo manifesto (il file che dichiara cosa l'app vuole fare):

\`\`\`
grep -c uses-permission onde/app/AndroidManifest.xml
\`\`\`

Invia il numero.`,
          objective: 'Conta i permessi richiesti dall\'app TorciaPlus.',
          hints: ['grep -c uses-permission onde/app/AndroidManifest.xml', 'flag 6'],
          answer: ['6', 'sei'],
          success: `**Sei permessi** per accendere una luce, e un'installazione da un file trovato su un forum. Per una torcia ne basterebbe uno (la fotocamera, per il flash).`,
        },
        {
          kind: 'task',
          title: 'Il permesso che ruba i codici',
          body: `Guarda i permessi uno per uno:

\`\`\`
grep uses-permission onde/app/AndroidManifest.xml
\`\`\`

La banca dell'hotel manda i **codici di verifica** per SMS al telefono della reception. Quale permesso permette all'app di leggerli? Invia il nome (la parte dopo \`android.permission.\`).`,
          objective: 'Trova il permesso che consente di leggere gli SMS.',
          hints: ['grep uses-permission onde/app/AndroidManifest.xml', 'flag READ_SMS'],
          answer: ['READ_SMS', 'android.permission.READ_SMS'],
          success: `**READ_SMS**: con quello l'app legge i codici di verifica appena arrivano, e con INTERNET li manda fuori. Insieme a RECORD_AUDIO e ACCESS_FINE_LOCATION è il profilo di uno **spyware**, non di una torcia.

E c'è \`usesCleartextTraffic="true"\`: l'app può parlare con i suoi server anche **senza cifratura**.

Azioni: disinstallare, cambiare le credenziali usate su quel telefono, passare a una verifica in due passaggi che non usa gli SMS (un'app di autenticazione o una chiave fisica), e via MDM **vietare le installazioni fuori dallo store**.`,
        },
        {
          kind: 'task',
          title: 'Il telefono sbloccato',
          body: `Apri lo stato dei telefoni aziendali, dalla console MDM:

\`\`\`
cat onde/mdm.csv
\`\`\`

Un telefono ha i permessi di **root** (quinto campo uguale a \`si\`). Trovalo:

\`\`\`
awk -F, '$5 == "si"' onde/mdm.csv
\`\`\`

Invia il nome del dispositivo.`,
          objective: 'Trova il telefono con root.',
          hints: [`awk -F, '$5 == "si"' onde/mdm.csv`, 'flag TEL-04'],
          answer: ['TEL-04'],
          success: `**TEL-04**, di m.santos. Con il root le protezioni del sistema non valgono più: va tolto dall'accesso ai dati aziendali finché non torna allo stato originale.

E già che ci sei, guarda gli altri: TEL-03 ha il sistema fermo a febbraio e **nessun blocco schermo**, il tablet del concierge **non è cifrato**. La console MDM serve a questo: un criterio (patch recenti, cifratura, blocco schermo, niente root) e l'accesso alla posta solo per chi lo rispetta.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un telefono aziendale viene perso in metropolitana. Quale funzione dell\'MDM usi per prima?',
          options: ['Aggiorna il sistema operativo', 'Blocca e cancella i dati da remoto', 'Installa una nuova app', 'Cambia lo sfondo'],
          correct: 1,
          explain: `Si blocca e, se non si ritrova in fretta, si cancella da remoto. Poi si revocano le sessioni e i certificati di quel telefono. Se la memoria era cifrata e c'era il blocco schermo, il rischio è già molto basso.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché il sideloading (installare app da file .apk scaricati) è vietato sui telefoni aziendali?',
          options: ['Le app dello store sono sempre gratuite', 'Salta i controlli che lo store fa sulle app', 'Le app così installate consumano più batteria', 'Le app così installate non usano Internet'],
          correct: 1,
          explain: `Lo store non è perfetto, ma controlla le app e le ritira quando sono malevole. Un .apk preso da un forum può essere l'app originale con un malware aggiunto, e nessuno l'ha mai verificato.`,
        },
      ],
      recap: [
        ['permessi delle app', 'si confrontano con quello che l\'app deve fare davvero'],
        ['sideloading', 'installare fuori dallo store: niente controlli'],
        ['root / jailbreak', 'protezioni del sistema tolte: niente dati aziendali'],
        ['MDM', 'la console che impone regole ai telefoni e li cancella da remoto'],
        ['BYOD', 'telefono personale usato per lavoro, con un profilo separato'],
      ],
    },
  ],
};
