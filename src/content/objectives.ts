// Obiettivi d'esame delle certificazioni di riferimento, con i capitoli del corso che li coprono.
// I titoli sono parafrasi in italiano degli obiettivi pubblici; l'app non è affiliata agli enti
// certificatori. Un obiettivo senza capitoli è una lacuna dichiarata (vedi ROADMAP.md, fase 12).

import type { CampaignId } from '../game/types';

export type CertId = 'secplus' | 'ejpt' | 'aplus';

/** La certificazione che ogni campagna prepara di più. */
export const CERT_OF: Record<CampaignId, CertId> = { cyber: 'secplus', eh: 'ejpt', it: 'aplus' };

export interface Objective {
  id: string;
  title: string;
  /** radici di parole (minuscole) per riconoscere le domande che lo riguardano */
  kw: string[];
  /** capitoli del corso che lo trattano, dal più centrale */
  chapters: string[];
}

export interface Domain {
  id: string;
  name: string;
  /** peso nell'esame, in percentuale */
  weight: number;
  objectives: Objective[];
}

export interface Cert {
  id: CertId;
  name: string;
  short: string;
  /** campagna del corso che lo prepara di più */
  campaign: CampaignId;
  blurb: string;
  /** i pesi sono ufficiali o indicativi */
  weightsNote: string;
  domains: Domain[];
}

const o = (id: string, title: string, chapters: string[], kw: string[]): Objective => ({ id, title, chapters, kw });

export const CERTS: Cert[] = [
  {
    id: 'secplus',
    name: 'CompTIA Security+ (SY0-701)',
    short: 'Security+',
    campaign: 'cyber',
    blurb: 'La certificazione d\'ingresso più richiesta negli annunci per ruoli di sicurezza: teoria ampia, domande a scelta e domande pratiche, 90 minuti.',
    weightsNote: 'Pesi dei domini come negli obiettivi pubblici dell\'esame.',
    domains: [
      {
        id: '1',
        name: 'Concetti generali di sicurezza',
        weight: 12,
        objectives: [
          o('1.1', 'Tipi e categorie di controlli di sicurezza', ['chF', 'ch11'], ['controll', 'preventiv', 'correttiv', 'deterrent', 'compensativ', 'difesa in profondità']),
          o('1.2', 'Concetti fondamentali: CIA, AAA, non ripudio, zero trust, inganno', ['chF', 'chIA', 'ch11'], ['riservatezza', 'integrità', 'disponibilità', 'triade', 'autenticazion', 'autorizzazion', 'tracciament', 'non ripudio', 'zero trust', 'honeypot', 'honeytoken', 'esca']),
          o('1.3', 'Gestione delle modifiche e loro impatto sulla sicurezza', ['chGV'], ['modific', 'change', 'approvazion', 'manutenzion', 'rollback']),
          o('1.4', 'Soluzioni crittografiche', ['ch06', 'chPY', 'ch09'], ['cifra', 'chiave', 'hash', 'impronta', 'sha', 'aes', 'rsa', 'certificat', 'firma', 'sale', 'tls', 'https', 'base64', 'codific']),
        ],
      },
      {
        id: '2',
        name: 'Minacce, vulnerabilità e mitigazioni',
        weight: 22,
        objectives: [
          o('2.1', 'Attori della minaccia e motivazioni', ['chF', 'chIA', 'chEH'], ['attor', 'criminal', 'insider', 'hacktivis', 'gruppo', 'motivazion', 'gang', 'black hat', 'grey hat']),
          o('2.2', 'Vettori di minaccia e superfici d\'attacco', ['chF', 'ch08', 'ch10', 'ch02', 'chWL', 'chDS'], ['phishing', 'vettor', 'superficie', 'allegat', 'supply chain', 'catena di fornitura', 'ingegneria sociale', 'esposto', 'email', 'evil twin', 'access point', 'dipendenz', 'pipeline']),
          o('2.3', 'Tipi di vulnerabilità', ['ch07', 'chH3', 'ch11', 'chSJ', 'chDS', 'chWL'], ['vulnerabilit', 'injection', 'sql', 'xss', 'idor', 'configurazion', 'predefinit', 'obsolet', 'cve', 'directory listing']),
          o('2.4', 'Indicatori di attività malevola', ['ch04', 'ch08', 'chIA', 'chSOC'], ['brute force', 'spraying', 'beacon', 'malware', 'ransomware', 'cryptominer', 'tentativ', 'failed password', 'anomal', 'indicator', 'ioc', 'agente']),
          o('2.5', 'Tecniche di mitigazione', ['ch11', 'ch09', 'chIA', 'chSJ'], ['segmentazion', 'patch', 'aggiornament', 'hardening', 'minimo privilegio', 'isola', 'blocc', 'mfa', 'rate limit', 'disattiv']),
        ],
      },
      {
        id: '3',
        name: 'Architettura della sicurezza',
        weight: 18,
        objectives: [
          o('3.1', 'Modelli di architettura: cloud, virtualizzazione, IoT', ['ch13', 'chWL'], ['cloud', 'iaas', 'paas', 'saas', 'responsabilità condivisa', 'virtual', 'container', 'bucket', 'iot', 'firmware', 'scada']),
          o('3.2', 'Infrastruttura aziendale sicura', ['ch09', 'ch02', 'ch11'], ['dmz', 'vpn', 'ids', 'ips', 'proxy', 'firewall', 'segment', 'porta', 'ssh', 'subnet', 'sottoret', '/24']),
          o('3.3', 'Protezione dei dati', ['ch06', 'chIA', 'chH5', 'ch05'], ['dati personali', 'dati sanitari', 'classificazion', 'anonimizz', 'esfiltrazion', 'mascher', 'gdpr', 'riservat']),
          o('3.4', 'Resilienza e ripristino', ['chGV', 'ch11', 'chAM'], ['backup', '3-2-1', 'ripristin', 'continuità', 'ridondan', 'disco pieno', 'rto', 'rpo', 'bia']),
        ],
      },
      {
        id: '4',
        name: 'Operazioni di sicurezza',
        weight: 28,
        objectives: [
          o('4.1', 'Tecniche di sicurezza per sistemi e dispositivi', ['ch11', 'ch03', 'chAM', 'chSJ', 'ch01', 'chWL', 'chDS'], ['hardening', 'baseline', 'permessi', 'sudo', 'servizi', 'permitrootlogin', 'chmod', 'suid', 'wpa', 'wi-fi', 'wireless', 'mdm', 'telefon', 'sideloading']),
          o('4.2', 'Gestione degli asset', ['chF', 'ch10'], ['asset', 'inventari', 'dismission', 'dimenticat']),
          o('4.3', 'Gestione delle vulnerabilità', ['ch10', 'chSJ', 'chPT', 'ch02'], ['scansion', 'cvss', 'kev', 'epss', 'priorit', 'nmap', 'riverific', 'retest', 'scanner']),
          o('4.4', 'Allarmi e monitoraggio', ['ch08', 'chSOC', 'ch04', 'chAM'], ['siem', 'allarm', 'monitor', 'regola', 'falso positivo', 'falsi positivi', 'journal', 'tail -f', 'log']),
          o('4.5', 'Rafforzare le difese aziendali', ['ch08', 'ch10', 'ch09'], ['spf', 'dkim', 'dmarc', 'filtro', 'edr', 'dns', 'posta', 'regole del firewall']),
          o('4.6', 'Gestione di identità e accessi', ['chF', 'ch12', 'chSJ', 'ch03', 'ch06'], ['account', 'mfa', 'password', 'ruolo', 'privilegi', 'kerberos', 'active directory', 'domain admin', 'joiner', 'leaver', 'orfan', 'credenzial']),
          o('4.7', 'Automazione e orchestrazione', ['ch05', 'chPY', 'chAM', 'chH4', 'ch01'], ['script', 'automat', 'bash', 'python', 'cron', 'playbook', 'awk', 'sed', 'terminale', 'comand', '&&']),
          o('4.8', 'Risposta agli incidenti', ['ch04', 'ch08', 'chSOC'], ['incident', 'contenim', 'eradicazion', 'lezion', 'escalation', 'triage', 'persistenza', 'consegne']),
          o('4.9', 'Fonti di dati per un\'indagine', ['chDF', 'ch12', 'ch04', 'ch09'], ['forense', 'prove', 'custodia', 'linea del tempo', 'timeline', 'ram', 'metadat', 'registro eventi', 'event id', 'tcpdump', 'bash_history']),
        ],
      },
      {
        id: '5',
        name: 'Gestione e supervisione del programma di sicurezza',
        weight: 20,
        objectives: [
          o('5.1', 'Governance: politiche, standard, procedure', ['chGV', 'chF'], ['politic', 'procedur', 'standard', 'governance', 'nist', 'iso']),
          o('5.2', 'Gestione del rischio', ['chGV', 'chF', 'chSJ'], ['rischio', 'probabilità', 'impatto', 'registro dei rischi', 'accettar', 'trasferir']),
          o('5.3', 'Rischio delle terze parti e dei fornitori', ['chGV'], ['fornitor', 'terze parti', 'contratt', 'sla', 'audit', 'due diligence']),
          o('5.4', 'Conformità e privacy', ['chF', 'chIA', 'chGV'], ['gdpr', 'conformità', 'garante', 'notific', '72 ore', 'legge', 'privacy', '615-ter']),
          o('5.5', 'Audit e valutazioni: pentest, verifiche', ['chPT', 'chEH'], ['penetration test', 'pentest', 'audit', 'perimetro', 'regole d\'ingaggio', 'report', 'black box', 'grey box', 'white box']),
          o('5.6', 'Consapevolezza e formazione del personale', ['ch08', 'chF'], ['formazion', 'consapevolezza', 'phishing', 'simulazion']),
        ],
      },
    ],
  },
  {
    id: 'ejpt',
    name: 'eJPT · Junior Penetration Tester',
    short: 'eJPT',
    campaign: 'eh',
    blurb: 'Certificazione pratica d\'ingresso al penetration testing: un laboratorio vero da esplorare, con domande sulle scoperte fatte.',
    weightsNote: 'Pesi indicativi delle aree d\'esame: l\'esame è pratico e le aree si intrecciano.',
    domains: [
      {
        id: 'A',
        name: 'Metodologie di valutazione',
        weight: 25,
        objectives: [
          o('A.1', 'Raccolta di informazioni e OSINT', ['ch10', 'chH2'], ['osint', 'whois', 'dns', 'sottodomini', 'crt', 'metadat', 'passiva', 'fonti']),
          o('A.2', 'Footprinting e scansione degli host', ['ch02', 'chH2', 'chPT'], ['nmap', 'ping', 'porte', 'porta', 'scansion', 'host', 'filtered']),
          o('A.3', 'Enumerazione dei servizi', ['chH2', 'chPT', 'ch12'], ['banner', 'versione', '-sv', 'servizio', 'smb', 'ftp', 'enumera', '-sc']),
          o('A.4', 'Valutazione delle vulnerabilità', ['ch10', 'chPT', 'chH5'], ['cve', 'vulnerabilit', 'cvss', 'kev', 'versione']),
        ],
      },
      {
        id: 'B',
        name: 'Audit di host e reti',
        weight: 25,
        objectives: [
          o('B.1', 'Audit di sistemi Linux e Windows', ['ch03', 'chH1', 'ch11', 'ch12', 'ch01', 'chH0'], ['permessi', 'utenti', 'uid', 'sudo', 'servizi', 'passwd', 'powershell', 'gruppi']),
          o('B.2', 'Analisi del traffico e della rete', ['ch09', 'ch02'], ['tcpdump', 'arp', 'mac', 'traffico', 'pacchett', 'subnet', 'sottoret']),
          o('B.3', 'Credenziali e file interessanti', ['chH1', 'chH0', 'ch06'], ['password', 'chiave', 'config', 'nascost', 'history', 'credenzial', 'ls -a']),
        ],
      },
      {
        id: 'C',
        name: 'Penetration test di host e reti',
        weight: 35,
        objectives: [
          o('C.1', 'Attacchi a servizi e password', ['ch06', 'chH2', 'chPT'], ['brute force', 'dizionario', 'hash', 'predefinit', 'default', 'credential stuffing']),
          o('C.2', 'Sfruttamento delle vulnerabilità', [], ['exploit', 'metasploit', 'payload', 'shell inversa', 'reverse shell']),
          o('C.3', 'Post-sfruttamento: privilegi e persistenza', ['ch11', 'ch04'], ['escalation', 'privilegi', 'suid', 'sudo -l', 'gtfobins', 'persistenza', 'cron']),
          o('C.4', 'Pivoting e movimento laterale', [], ['pivot', 'laterale', 'tunnel', 'port forwarding']),
        ],
      },
      {
        id: 'D',
        name: 'Penetration test di applicazioni web',
        weight: 15,
        objectives: [
          o('D.1', 'HTTP ed enumerazione web', ['ch07', 'chH3'], ['http', 'curl', 'intestazion', 'robots', 'directory', '403', '404', 'get', 'post']),
          o('D.2', 'Attacchi web: injection, XSS, sessioni, accessi', ['ch07', 'chH3', 'chH5'], ['sql', 'xss', 'cookie', 'sessione', 'idor', 'injection', 'prompt injection']),
          o('D.3', 'Strumenti per il test web', ['chH3'], ['burp', 'zap', 'proxy', 'intercett']),
        ],
      },
    ],
  },
  {
    id: 'aplus',
    name: 'CompTIA A+ Core 2 (220-1202)',
    short: 'A+',
    campaign: 'it',
    blurb: 'La certificazione d\'ingresso del supporto tecnico: sistemi operativi, sicurezza delle postazioni, risoluzione dei problemi e procedure. Il primo passo per lavorare all\'help desk.',
    weightsNote: 'Pesi dei domini come negli obiettivi pubblici della prova Core 2. La prova Core 1 (hardware, reti, dispositivi mobili) non è simulata qui.',
    domains: [
      {
        id: '1',
        name: 'Sistemi operativi',
        weight: 28,
        objectives: [
          o('1.1', 'Tipi di sistema operativo, file system e ciclo di vita', ['chW1', 'ch01', 'ch03', 'chW6'], ['ntfs', 'fat32', 'exfat', 'file system', 'fine del supporto', 'end of life', 'sistema operativo', 'ext4']),
          o('1.2', 'Installare e aggiornare il sistema operativo', ['chW6'], ['installazion', 'avvio da usb', 'partizion', 'gpt', 'mbr', 'aggiornamento sul posto', 'installazione pulita', 'immagine', 'uefi', 'secure boot', 'tpm', 'requisiti']),
          o('1.3', 'Le edizioni di Windows e le loro differenze', ['chW1', 'chW6'], ['home', 'pro', 'enterprise', 'edizion', 'bitlocker', 'gpedit', 'dominio', 'winver']),
          o('1.4', 'Strumenti e console di Windows', ['chW1', 'chW2', 'chW5', 'ch12', 'chW6', 'chW7', 'chW8'], ['gestione attività', 'taskmgr', 'msc', 'gestione dispositivi', 'msconfig', 'affidabilità', 'console', 'visualizzatore eventi', 'eventvwr', 'gestione computer', 'msinfo32', 'servizi', 'gpresult']),
          o('1.5', 'Comandi di Windows da prompt', ['chW1', 'chW2', 'chW3', 'chW4', 'chW5', 'ch12', 'chW6', 'chW7', 'chW8'], ['powershell', 'cmdlet', 'sfc', 'chkdsk', 'dism', 'bcdedit', 'net user', 'icacls', 'ipconfig', 'tasklist', 'taskkill', 'systeminfo', 'dir', 'prompt', 'cmd', 'whoami', 'hostname', 'shutdown', 'gpupdate', 'nltest', 'w32tm']),
          o('1.6', 'Impostazioni e Pannello di controllo', ['chW1', 'chW6'], ['impostazioni', 'pannello di controllo', 'ms-settings', 'control', 'avvio rapido', 'app di avvio']),
          o('1.7', 'Rete in Windows', ['chW4', 'ch02', 'chW8'], ['ipconfig', 'gateway', 'dns', 'dhcp', 'apipa', '169.254', 'ping']),
          o('1.8', 'Strumenti e funzioni di macOS', ['chW9'], ['macos', 'finder', 'time machine', 'spotlight', 'keychain', 'filevault', 'portachiavi', 'monitoraggio attività', 'mac']),
          o('1.9', 'Strumenti e comandi di Linux', ['ch01', 'ch03', 'chAM'], ['linux', 'sudo', 'chmod', 'apt', 'grep', 'systemctl', 'df ']),
          o('1.10', 'Installare e gestire le applicazioni', ['chW1', 'chW6'], ['installare', 'applicazion', 'requisiti', 'licenz', 'app di avvio', 'disinstall', 'winget', 'gestore di pacchetti']),
          o('1.11', 'Strumenti di produttività nel cloud', ['ch13'], ['cloud', 'sincronizz', 'saas', 'condivision', 'onedrive']),
        ],
      },
      {
        id: '2',
        name: 'Sicurezza',
        weight: 28,
        objectives: [
          o('2.1', 'Misure di sicurezza fisiche e logiche', ['chF', 'chW3', 'ch12', 'ch11', 'chW7', 'chW8'], ['minimo privilegio', 'badge', 'mfa', 'controllo degli accessi', 'active directory', 'gruppi', 'serratur', 'dominio', 'unità organizzativ', 'criteri di gruppo', 'gpo', 'gruppi di sicurezza']),
          o('2.2', 'Impostazioni di sicurezza di Windows', ['chW3', 'ch12', 'ch11', 'chW6', 'chW7', 'chW8'], ['defender', 'firewall', 'uac', 'bitlocker', 'amministrator', 'ntfs', 'condivision', 'criteri di gruppo']),
          o('2.3', 'Sicurezza delle reti wireless', ['chWL'], ['wpa2', 'wpa3', 'wi-fi', 'wireless', 'radius', 'evil twin', 'gemello']),
          o('2.4', 'Tipi di malware e come si riconoscono', ['ch08', 'chDF', 'ch04'], ['malware', 'ransomware', 'trojan', 'keylogger', 'rootkit', 'spyware', 'virus']),
          o('2.5', 'Strumenti e metodi contro il malware', ['ch08', 'ch12', 'chDF', 'chW8'], ['antivirus', 'defender', 'quarantena', 'edr', 'modalità provvisoria', 'ripristin']),
          o('2.6', 'Ingegneria sociale e attacchi comuni', ['chF', 'ch08', 'ch10', 'chW7', 'chW9'], ['phishing', 'vishing', 'ingegneria sociale', 'tailgating', 'pretesto', 'spoofing', 'richiam', 'help desk']),
          o('2.7', 'Proteggere la postazione di lavoro', ['chW3', 'ch11', 'ch06', 'chF', 'chW6', 'chW7'], ['password', 'blocco schermo', 'autorun', 'account', 'aggiornament', 'patch', 'blocco dell\'account', 'reimposta']),
          o('2.8', 'Sicurezza dei dispositivi mobili', ['chWL'], ['telefono', 'mdm', 'mobile', 'smartphone', 'blocco remoto', 'app']),
          o('2.9', 'Distruzione e smaltimento dei dati', ['chGV', 'chDF', 'chW6'], ['smaltiment', 'cancellazion', 'distruzion', 'sovrascri', 'wipe', 'certificato di distruzione']),
          o('2.10', 'Sicurezza della rete domestica e del piccolo ufficio', ['chW4', 'ch09', 'ch02'], ['router', 'firewall', 'porta', 'upnp', 'password predefinit', 'firmware']),
          o('2.11', 'Sicurezza del browser', ['ch07', 'ch08'], ['browser', 'estension', 'certificat', 'https', 'popup', 'cookie']),
        ],
      },
      {
        id: '3',
        name: 'Risoluzione dei problemi software',
        weight: 23,
        objectives: [
          o('3.1', 'Problemi di Windows: lentezza, avvio, blocchi', ['chW1', 'chW5', 'chAM', 'ch12', 'chW6'], ['modalità provvisoria', 'driver', 'file di sistema', 'lento', 'lentezza', 'blocc', 'non risponde', 'riavvi', 'avvio', 'cpu', 'memoria', 'schermata blu']),
          o('3.2', 'Problemi di app e sistemi dei dispositivi mobili', ['chWL'], ['telefono', 'batteria', 'app', 'aggiornament', 'mobile']),
          o('3.3', 'Problemi di sicurezza dei dispositivi mobili', ['chWL'], ['telefono', 'permessi', 'spyware', 'traffico', 'app']),
          o('3.4', 'Sintomi di un PC compromesso', ['ch08', 'ch04', 'ch12', 'chW5', 'chW6', 'chW8'], ['scareware', 'popup', 'reindirizz', 'certificat', 'processo sconosciut', 'antivirus disattivat', 'infett']),
        ],
      },
      {
        id: '4',
        name: 'Procedure operative',
        weight: 21,
        objectives: [
          o('4.1', 'Documentazione e sistemi di ticket', ['chW1', 'chSOC', 'chSJ', 'chW7', 'chW9'], ['ticket', 'documenta', 'inventario', 'base di conoscenza', 'priorità', 'livello', 'escalation']),
          o('4.2', 'Gestione delle modifiche', ['chGV', 'chW9'], ['modifica', 'change', 'approvazion', 'piano di rollback', 'finestra']),
          o('4.3', 'Backup e ripristino', ['chGV', 'chAM', 'chW6'], ['backup', '3-2-1', 'ripristin', 'rto', 'rpo', 'copia', 'incrementale', 'differenziale', 'robocopy']),
          o('4.4', 'Sicurezza fisica del tecnico', ['chW1', 'chW6'], ['scarica elettrostatica', 'esd', 'antistatic', 'sicurezza elettrica', 'sollevare']),
          o('4.5', 'Ambiente e smaltimento', ['chW6'], ['ups', 'temperatura', 'umidità', 'batterie', 'raee', 'smaltiment', 'polvere', 'sovratension']),
          o('4.6', 'Contenuti vietati, licenze e privacy', ['chGV', 'chF', 'chW9'], ['licenz', 'gdpr', 'privacy', 'dati personali', 'catena di custodia', 'contenuti']),
          o('4.7', 'Comunicazione e professionalità', ['chW1', 'chSOC', 'chSJ', 'chW7', 'chW9'], ['cliente', 'utente', 'ascolta', 'gergo', 'professional', 'comunica', 'riservat']),
          o('4.8', 'Le basi dello scripting', ['chW2', 'ch05', 'chPY', 'ch12', 'chW8'], ['script', 'variabil', 'ciclo', '.ps1', '.bat', 'bash', 'python']),
          o('4.9', 'Accesso remoto', ['chW1', 'ch09', 'ch12', 'chW8', 'chW9'], ['remoto', 'rdp', 'ssh', 'assistenza remota', 'vpn', 'desktop remoto']),
          o('4.10', 'Le basi dell\'intelligenza artificiale', ['chIA', 'chH5'], ['ia', 'llm', 'allucinazion', 'prompt', 'intelligenza artificiale']),
        ],
      },
    ],
  },
];
