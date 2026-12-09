// Obiettivi d'esame delle certificazioni di riferimento, con i capitoli del corso che li coprono.
// I titoli sono parafrasi in italiano degli obiettivi pubblici; l'app non è affiliata agli enti
// certificatori. Un obiettivo senza capitoli è una lacuna dichiarata (vedi ROADMAP.md, fase 12).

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
  id: 'secplus' | 'ejpt';
  name: string;
  short: string;
  /** campagna del corso che lo prepara di più */
  campaign: 'cyber' | 'eh';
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
];
