# Piano del corso: dall'inizio al primo lavoro da junior

Obiettivo del progetto: chi finisce il corso deve poter fare un colloquio per un ruolo **junior** in
cybersecurity (analista SOC L1, junior pentester, sistemista con focus sicurezza) e svolgere le attività
di base. Questo file tiene traccia di cosa è già coperto e cosa manca.

## Già coperto (v1.2)

| Area | Stato |
|---|---|
| Linux da riga di comando | 13 capitoli di terminale simulato; **Manuale** con ~85 schede (opzioni complete, esempi verificati) |
| Analisi di log (grep, awk, sed, sort/uniq, cut) | missioni + simulazioni + operazioni |
| Reti (IP, DNS, porte, nmap, tcpdump, sottoreti) | capitoli 02 e 09 |
| Web (HTTP, SQLi, XSS, path traversal dal lato log) | capitolo 07 |
| Blue Team (SIEM, MITRE, IOC, threat hunting, incident response) | capitoli 04 e 08, operazioni 02/04/05/08 |
| Hardening e privilegi (dal lato difesa) | capitolo 11 |
| Windows e Active Directory (Event ID) | capitolo 12 |
| Cloud, strumenti, laboratorio, report, carriera | capitolo 13 |
| Crittografia, hash, password | capitolo 06 |

## Da aggiungere (in ordine di priorità)

1. **Fondamenti di sicurezza** (nuovo capitolo, prima dei comandi): triade CIA, minacce/vulnerabilità/rischio,
   tipi di attaccanti e malware (virus, worm, trojan, ransomware, RAT, rootkit), tipi di controlli
   (preventivi, di rilevamento, correttivi), difesa in profondità, privacy e GDPR, NIS2, ISO 27001 e NIST CSF.
2. **Lezioni riscritte con esempi diversi dagli esercizi** per tutti i capitoli (fatto per i 5 casi più evidenti;
   da estendere a tutte le missioni, partendo dai capitoli 01-04).
3. **OWASP Top 10 completa** (oggi coperte solo injection, XSS, path traversal, esposizione di informazioni):
   controllo accessi, autenticazione e sessioni, SSRF, componenti vulnerabili, deserializzazione, configurazioni errate.
4. **Analisi del phishing in profondità**: header delle email, SPF/DKIM/DMARC letti da un messaggio, URL sospetti,
   allegati, indicatori; playbook del SOC L1.
5. **Ciclo di vita del SOC**: ticketing, severità e priorità, escalation, playbook, metriche (MTTD/MTTR), turni.
6. **Reti avanzate**: DHCP, NAT, firewall e regole (iptables/ufw), VPN, Wi-Fi e sue minacce, IDS con regole Suricata.
7. **Penetration testing (in laboratorio autorizzato)**: metodologia (PTES), enumerazione, vulnerabilità note,
   uso di Metasploit e Burp in ambiente di laboratorio, report di pentest.
8. **Forensics di base**: catena di custodia, acquisizione, timeline, memoria, artefatti Windows e Linux.
9. **Scripting**: Python di base per la sicurezza (parsing di log, richieste HTTP, hashing).
10. **Esami simulati**: quiz a tempo in stile Security+ / CySA+ con domande a risposta multipla e a scenario.

## Come si lavora

Ogni capitolo nuovo segue lo stesso schema: lezioni con esempio diverso dall'esercizio, compiti con comandi
nascosti, quiz, almeno una Operazione, test automatici (partita completa) e voci nel Manuale.

## Aggiunto nella 1.3

- **Memoria** (pannello a parte): carte a ripetizione spaziata generate dal Manuale (nomi dei comandi, opzioni, esempi) e da mazzi di codici (porte, codici HTTP, Event ID, permessi, sottoreti, percorsi dei log, tattiche ATT&CK, CVSS). Tre livelli per carta: riconoscere, ricomporre, scrivere. Le carte si sbloccano avanzando nel corso; i comandi del Manuale non trattati in una missione entrano alla fine del capitolo più vicino.
- **Simulazioni con una storia**: ogni sfida casuale ha un committente e un motivo.

## Aggiunto nella 1.4

- **Schede di studio**: prima del primo esercizio che usa un comando (o un concetto come pipe, redirezioni, variabili) il corso inserisce una lezione completa presa dal Manuale: a cosa serve, sintassi, tutte le opzioni, esempi diversi dall'esercizio, errori comuni. L'esercizio che segue ha il comando sfocato. 45 schede in tutto il corso (`src/content/schede.ts`).
- **Capitolo F · Fondamenti di sicurezza** (dopo il capitolo 01): triade CIA e AAA, rischio e controlli, attori e tipi di attacco, Kill Chain, autenticazione e ciclo di vita degli account, legge, perimetro, GDPR, standard e ruoli. Tre nuovi mazzi di Memoria.
- Schede del Manuale approfondite per ssh, ssh-keygen, whois, exiftool, crtsh, cve, nano.

Restano da fare: riscrittura narrativa a mano delle lezioni 01–04, OWASP Top 10 completo, analisi del phishing, ciclo di vita del SOC, reti avanzate, pentest in laboratorio, forensics, Python, esami a tempo.

## Aggiunto nella 1.5

- **Coach** (`src/game/coach.ts`): diario dei comandi per missione e analisi automatica. Riconosce errori di battitura (con il comando giusto), percorsi sbagliati, errori ripetuti senza leggere il messaggio, catene riscrivibili (`cat | grep`, `grep | wc -l`, `sort | uniq`, `grep | head -n 1`), spostamenti inutili con `cd`, file enormi letti con `cat`, comandi lunghi riscritti a mano, `rm -r` senza guardare, `chmod 777`, `sudo` superfluo, scansioni fuori perimetro, troppi suggerimenti o risposte sbagliate; e segnala anche ciò che fai bene. Consigli a fine missione, debriefing a fine capitolo (anche dalla mappa).

## Aggiunto nella 1.6

- Coach anche nelle Simulazioni e nelle Operazioni (soglie di efficienza diverse per modalità; i complimenti solo se gli obiettivi sono stati raggiunti).
- **7.4 La Top 10**: tutte le categorie OWASP 2021 con esempi e cure. **7.5 Il negozio di Judy**: audit autorizzato su un sito simulato (IDOR, header e versioni, backup esposto, SSRF e password nei log), classificazione e struttura del report.
- **8.4 Anatomia di un phishing**: intestazioni (Received, Reply-To, Return-Path), SPF/DKIM/DMARC, lettura dei link, ricerca della campagna nei log di consegna e del proxy, procedura di risposta.
- Mazzi di Memoria: OWASP Top 10, analisi delle email.
- Le missioni già completate restano rigiocabili anche se ne vengono aggiunte di nuove prima.


## Aggiunto nella 1.7

- **8.5 L'incidente, dall'inizio alla fine**: ciclo NIST SP 800-61, evento/allarme/incidente, triage e gravità, timeline da più fonti (`cat *.log | sort`), web shell, persistenza via cron, contenimento senza spegnere, eradicazione, ripristino, report e lezioni apprese.
- **Capitolo DF · Analisi forense** (dopo il 12): copie forensi, write blocker, impronte e catena di custodia, ordine di volatilità; firme dei file (`file`, `xxd`), `strings`, IOC e bollettini; date MACB, timeline del filesystem, timestomping, `.bash_history`. Lo stesso caso (Kiroshi) collega incidente e forense.
- `file` riconosce anche JPEG, eseguibili Windows e immagini disco.
- Mazzo di Memoria: incidenti e forense.


## Aggiunto nella 1.8

- **Python nel terminale** (`src/engine/pyparse.ts`, `python.ts`, `pycmd.ts`): mini interprete Python 3 vero. Variabili, if/elif/else, for/while, funzioni e lambda, liste, tuple, dizionari, insiemi, comprehension, f-string con formato, slicing, try/except/finally, with open() in lettura e scrittura, sys.argv e stdin; moduli sys, os, os.path, re, hashlib (sha256), base64, json, collections (Counter, defaultdict), math, random, string, time. Errori e traceback come nel vero Python (con il suggerimento "Did you mean"). Niente classi né rete.
- **Capitolo PY · Python per la sicurezza** (dopo il 06): primo script e lettura degli errori; decisioni, liste, cicli, dizionari, funzioni (porte rischiose, scala CVSS); log con open, split, Counter, re, set, sys.argv; hashlib e verifica di firmware, os, JSON di configurazioni cloud, try/except.
- Sfide Python nelle Simulazioni (sempre diverse) e mazzo di Memoria "Python essenziale".
- Il codice in linea lungo va a capo invece di uscire dallo schermo.


## Aggiunto nella 1.9

- **Capitolo PT · Pentest guidato** (dopo l'11): incarico completo su un server di laboratorio (range.lan). Fasi PTES/NIST 800-115, black/grey/white box, regole d'ingaggio ed esclusioni; ricognizione con `nmap -sV`, robots.txt, directory listing e file di configurazione dimenticato; vulnerabilità note (`cve`), una sola prova di accesso con riuso della password, `sudo -l`, script di root modificabile, senza mai sfruttare né modificare; report con gravità; riverifica su range2.lan (risolto / parziale / aperto). Percorso di allenamento e certificazioni.
- Nuove voci CVE (Jenkins, MySQL) e mazzo di Memoria "Pentest".


## Aggiunto nella 1.10

- **Esami simulati** (pulsante Esami nella mappa e in Giochi): esame sui capitoli completati (30 domande, 30 minuti), esame finale junior (60 domande, 60 minuti), prova pratica nel terminale (8 sfide Difficile, 40 minuti, senza suggerimenti). Soglia 75%. Domande bilanciate per capitolo da quiz delle missioni, banca di 38 scenari in stile certificazione (`src/content/exam-bank.ts`) e carte di Memoria. Durante l'esame niente correzioni: griglia delle domande, "rivedi dopo", consegna o tempo scaduto; poi punteggio, dettaglio per capitolo, aree da ripassare e spiegazione di ogni errore. Storico degli ultimi tentativi e indicatore "pronto" dopo tre finali superati.


## Aggiunto nella 1.11

- **9.5 I guardiani della rete**: firewall (filtro, stateful, NGFW, WAF), DMZ, NAT, forward e reverse proxy, ispezione TLS, IDS/IPS (NIDS/HIDS, firme e anomalie, falsi positivi e negativi), lettura di una regola Suricata, Sigma, VPN (accesso remoto, sito-sito, split/full tunnel), ZTNA. Esercizi su log del proxy, allarmi Suricata e una regola locale.
- **Revisione per principianti** dei capitoli 01-04: definiti server, distribuzione, kernel, byte, log, sudo, CPU e RAM, router, cifrato e in chiaro, database, ARP, TTL, pool di mining; struttura comando/opzioni/argomenti con un esempio; distinzione tra opzioni ("flag") e flag delle CTF; spiegato il conteggio dei campi per `cut -f 11`; parole chiave do/done/then/else/fi. Corretti i rimandi a capitoli successivi presentati come già visti.
- **Glossario attivo**: 189 termini spiegati in parole semplici (`src/content/glossary.ts`). Nelle lezioni e nelle sfide la prima occorrenza di ogni termine è sottolineata e si tocca per leggere la definizione; nel Codex c'è il glossario completo con ricerca.

Il programma previsto in questo documento è completo. Prossimi passi possibili: approfondire i punti deboli che emergono dagli esami simulati.

## Aggiunto nella 1.12

- Effetti visivi con interruttore (classe `fx`, rispetta `prefers-reduced-motion`): transizione tra schermate con linea di scansione, comparsa a cascata, conteggio degli XP, riquadro "nuovo rango", obiettivo raggiunto che pulsa, risposta sbagliata che trema, logo che sfarfalla ogni tanto.
- Versione browser su GitHub Pages e salvataggio condiviso tramite Gist privato, con unione dei progressi tra dispositivi.

## Aggiunto nella 1.13 (riprogettazione didattica, fase 1)

- **Competenze** (`src/game/skills.ts`): ogni comando e concetto ha cinque stati calcolati da ciò che il giocatore fa davvero: introdotta (vista in una lezione), compresa (interpretazione, correzione o carta di Memoria salita), esercitata (un esercizio riuscito), acquisita (due situazioni diverse senza suggerimenti), consolidata (riusata senza aiuti almeno 7 giorni dopo). Pagina "Competenze" divisa per moduli; le prove si ricostruiscono dal diario delle missioni già giocate e si uniscono tra dispositivi.
- **Schede a livelli**: la prima scheda di un comando separa le opzioni che servono subito da quelle "per quando serviranno" (non si toglie nulla); quando un esercizio chiede un'opzione mai vista compare una scheda breve "Livello nuovo" con la sola opzione nuova, un esempio e le opzioni già note.
- **Aiuti che diminuiscono** (`src/game/hints.ts`): capitoli 01, F, 02, 03 suggerimenti liberi; 04, 05, 06, PY, 07 il suggerimento si sblocca dopo il primo tentativo; dal capitolo 08 si chiede con una conferma. Vale anche per il comando `hint`.
- **Palestra dei comandi** (`src/content/palestra.ts`): 57 esercizi brevi generati a caso su 27 competenze (navigazione, file, redirezioni, grep in 7 varianti, find, head/tail, wc, sort/uniq, cut, awk, sed, tr, diff, chmod, base64, sha256sum), in tre livelli. Serie su un comando (dal livello 1 al 3) o allenamento misto sulle competenze più deboli.
- **Interpreta l'output / correggi l'errore**: 29 esercizi nuovi nelle missioni dei capitoli 01-04, prima delle verifiche finali. Gli esercizi esistenti restano tutti.
- I progressi salvati con le versioni precedenti vengono spostati sullo stesso passo (`src/game/migrate.ts`), anche quando arrivano dal cloud o da un backup.

## Aggiunto nella 1.14 (riprogettazione didattica, fase 2)

- **Capitolo AM · Amministrare Linux** (dopo il 04, `src/content/chAM-amministrare.ts`): stato della macchina (uname, uptime, free, df, which); il servizio che non parte (systemctl --failed/status, journalctl -u e -g, chi ha cambiato il file, correzione con `sudo nano`, `nginx -t`, restart); il diario di sistema (priorità, --since/--until, last, lastb); il disco pieno (df, du | sort -h, ls -lhS, /etc/crontab, tar czf/tzf, togliere la causa senza buttare le prove). Gli scenari sono collegati: il backup fallisce perché /var è pieno, /var è pieno per un log di debug lanciato da cron.
- **Motore**: servizi e diario di sistema guidati da file del deck (`src/engine/sysinfo.ts`): stati active/failed/inactive, enabled, restart che fallisce finché la configurazione è sbagliata, voci con priorità e filtri reali; `df` per partizione; `sort -h`; comando `nginx -t`; sudo anche per systemctl, journalctl, lastb, nginx e nano sui file di /etc. Le modifiche ai file di sistema (/etc/nginx, /etc/crontab, servizi, diario) si salvano con il deck.
- **2.4 Diagnosi di rete**: la scala del troubleshooting (ip route, ping -c, nslookup, nc -zv, curl -I, traceroute, ss -tlnp).
- **5.4 Gli attrezzi del testo**: awk (campi, condizioni, -F), sed (sostituzioni, -E, anonimizzazione GDPR), tr -s, tee, xargs, diff.
- **Capitolo SO · Il turno al SOC** (dopo l'08, `src/content/chSOC-turno.ts`): coda degli allarmi, raggruppamento e priorità; vero/falso positivo, benigno, falso negativo, con le prove (VPN, trasferte, change, EDR, proxy); escalation con playbook e nota completa; passaggio di consegne e metriche MTTD/MTTR.
- Palestra: 12 esercizi nuovi (systemctl, journalctl, df, du, tar, crontab, tee, xargs). Glossario: 17 termini nuovi. Esami: 6 domande a scenario nuove.
- Le missioni aggiunte prima di quelle già completate restano aperte: chi è più avanti non viene bloccato.

## Aggiunto nella 1.15 (riprogettazione didattica, fase 3)

- **nmap a livelli** (`src/engine/shell.ts`): intervalli di porte e `-p-` (le porte sopra la 10000 restano nascoste alla scansione predefinita), `-O` dal TTL con obbligo di root, script NSE (`-sC`, `--script` http-title, ssh-hostkey, ftp-anon, mysql-info, banner, vuln con le CVE del deck), `-A`, `-oN`, `--open`; sudo consentito per nmap, sempre con i controlli di perimetro. Missione **PT.5 nmap fino in fondo** su due macchine di laboratorio (porta 27017 nascosta, FTP anonimo, Windows Server da riconoscere).
- **PowerShell simulato** (`src/engine/pwsh.ts`): `pwsh` apre la console (prompt `PS ...`, `exit` per uscire, `pwsh -c` per una riga); pipeline di oggetti con Get-ChildItem, Get-Content, Select-String, Where-Object (blocchi `{ $_.Prop -op valore }` con -and/-or), Select-Object, Sort-Object, Group-Object, Measure-Object, Format-List/Table; su Windows remoto (`Enter-PSSession`) Get-Process, Get-Service, Get-ScheduledTask, Get-NetTCPConnection, Get-LocalUser, Get-LocalGroupMember, Get-WinEvent -FilterHashtable, Get-FileHash, Stop-Process, Disable-ScheduledTask, Disable-LocalUser.
- **12.4 Oggetti, non testo** e **12.5 Risposta a distanza**: sul PC del phishing del capitolo SOC si raccolgono processi, connessione al C2, persistenza, backdoor, timeline degli eventi e hash, poi si contiene senza distruggere le prove.
- **Capitolo SJ · Una settimana da junior** (prima del 13): lunedì revisione degli accessi, martedì vulnerability assessment con priorità, mercoledì password spraying su un file server, giovedì hardening SSH, venerdì report settimanale in inglese con il lessico del mestiere. Diversi esercizi senza suggerimenti.
- Palestra: 6 esercizi nuovi (nmap avanzato, PowerShell). Glossario e banca degli esami ampliati.
- 1.15.1: completamento con Tab in PowerShell (cmdlet, alias, parametri, valori noti come -ComputerName/-TaskName/-Group/-LogName, percorsi con `\` su Windows); Tab ripetuto passa alla proposta successiva, come in PowerShell su Windows.

## Aggiunto nella 1.16 (più verifiche, controllo per principianti)

- **Verifica di fine capitolo** (`src/game/chaptertest.ts`): test cumulativo per ogni capitolo, 12 elementi del capitolo + 6 di ripasso dei precedenti scelti tra le carte più deboli; mescola domande a scelta, "ricomponi il comando" e "scrivi il comando"; gli errori tornano in coda (fino a 3 volte) e aggiornano la ripetizione spaziata di Memoria; soglia 80% al primo tentativo, +100 XP alla prima volta. Parte pratica: 4 esercizi nel terminale sulle competenze del capitolo (Palestra e sfide generate), validi solo senza suggerimenti. Risultati in mappa (due stelle per capitolo) e uniti tra dispositivi.
- **Ripasso lampo**: prima di ogni missione nuova, tre domande sulle missioni già completate (due carte di Memoria, prima quelle in scadenza, e una domanda); disattivabile in Opzioni.
- **89 domande di verifica nuove** (`src/content/quiz-extra.ts`) per le missioni che ne avevano una sola: ora ogni missione ne ha almeno due. Le opzioni di tutte le domande vengono mescolate in modo stabile: la risposta giusta non è più sempre la prima nelle domande recenti.
- **Controllo automatico per principianti**: nessun comando è richiesto prima di essere spiegato; 15 sigle senza spiegazione aggiunte al glossario (TTL, IT, DHCP, SMB, RDP, GET, POST, SANS, CRM, GPS, ZIP, PIN, SMS, GB, PDF); un suggerimento vago reso esplicito (5.3).

## Aggiunto nella 1.17 (lezioni sui comandi)

- Le "schede" inserite prima degli esercizi (una copia del Manuale) sono sostituite da **lezioni raccontate da Nyx** (`src/content/teach.ts`, 71 comandi e concetti, cioè tutti quelli che il corso introduce): perché serve, cosa fa, il comando smontato pezzo per pezzo, la risposta vera del terminale e come si legge, solo le opzioni che servono nell'esercizio seguente, gli errori tipici con il messaggio reale e il suo significato, la cosa da ricordare. Le altre opzioni restano in fondo, sotto "Per dopo".
- **Esempi dal vivo** (`src/content/live.ts`): i comandi degli esempi vengono eseguiti su un deck pulito quando la lezione viene mostrata, e sotto compare l'output vero. Un test esegue tutti gli esempi di tutte le lezioni e verifica che funzionino e che gli "errori tipici" producano davvero un errore.
- Gli esempi usano solo comandi già incontrati e non mostrano la risposta dell'esercizio che segue. Tolta la frase "Esempi (diversi dall'esercizio che ti aspetta)…".
- Le lezioni brevi per un'opzione nuova ("Un passo in più") mostrano l'opzione in azione, senza altre opzioni non ancora viste.

## Aggiunto nella 1.18 (riscrittura per principianti, capitolo 01)

- **Capitolo 01 riscritto da capo** con una trama: una notte sola, sopra il bar Lo Scantinato, per dimostrare a Nyx di poter lavorare per Rook; ogni missione è un'ora della notte, l'ultima è il primo contratto all'alba.
- **Si scrive subito**: nella prima missione il primo comando arriva dopo una schermata; la teoria (prompt, terminale e shell, Linux) viene dopo aver provato. La lezione sul primo comando è mostrata dopo l'esercizio (`lessonAfter`).
- Ogni termine è spiegato dove compare (comando, argomento, opzione, percorso, radice, home, permessi, byte, backup, log, flag, CTF); nuova lezione "Comando e argomento"; lo schema comando-opzioni-argomenti arriva solo quando serve.
- I compiti raccontano cosa fare e perché, senza ripetere la lezione di Nyx che li precede; tolte le mini-lezioni automatiche dove il compito spiega già l'opzione (`ownLesson`).
- I capitoli successivi verranno riscritti con lo stesso criterio, uno alla volta.

## Aggiunto nella 1.19 (riscrittura per principianti, capitoli F, 02, 03, 04, AM e 05)

- **Capitolo F riscritto** con una trama: il giorno dopo la notte del capitolo 01, alla scrivania di Rook nel retro di Lo Scantinato. Ogni missione è un'ora della giornata con un cliente diverso (la clinica, l'emporio Tanaka, Neon Ottica, lo studio dentistico di Little Europe, il contratto della sera); alla fine Rook ti manda da Mama Reyes, il capitolo 02.
- Si comincia dal terminale: prima si leggono le segnalazioni dei clienti con `cat`, poi arriva la teoria della triade CIA.
- Ogni termine spiegato dove compare (ransomware, cifrare, backup, BEC, IBAN, log, MFA, NIST, impronta della password, indirizzo IP); liste lunghe divise in lezioni più brevi, con esempi concreti.
- Nuove lezioni: "Cosa si fa con un rischio", "Non tutti i secondi fattori sono uguali", "Altri attacchi da riconoscere" (brute force, password spraying, credential stuffing, DoS, man in the middle, supply chain).
- Nuovi esercizi: leggere le segnalazioni del mattino; riconoscere la mail di phishing tra tre messaggi (`fondamenti/messaggi.txt`). La missione F.3 ora ha un esercizio pratico.
- Il caso dello studio commercialisti si chiude nella lezione sul GDPR (notifica entro 72 ore).
- **Capitolo 02 riscritto** con una trama: il primo lavoro per Mama Reyes. Il jukebox del bar si accende da solo alle tre di notte; scopri dove sei, chi c'è in rete, quali porte sono aperte, e che il "musicista" entra via telnet con la password di fabbrica. La missione 2.4 (la cassa che non va) è il giorno dopo.
- Nella 2.1 si scrive `ip a` subito, e la lezione sul comando viene dopo. Nuovi esercizi: privato o pubblico (2.1), l'indirizzo del jukebox (2.2), scrivere il primo rigo del report con `echo` (2.3). Nuova lezione "Le porte da conoscere a memoria" con cifrato/in chiaro e database spiegati; il perimetro richiama il capitolo F invece di ripeterlo; spiegati host, SYN/ACK, CIDR, server web, CVE e la notazione IP:porta.
- Mama ha la sua voce nelle lezioni.
- **Capitolo 03 riscritto** con una trama: Mama ti affida il vecchio server del bar, messo su "alla buona" anni fa. Impari come Linux sa chi è chi (3.1), fai l'audit dei permessi (3.2: la password della cassa leggibile da tutti, lo script notturno modificabile da chiunque) e cerchi le copie dimenticate (3.3). Il capitolo finisce con il messaggio di Mama alle sei del mattino che apre il capitolo 04.
- Nella 3.2 si guardano prima i file con `ls -la`, poi arriva la teoria dei permessi. Nuovi esercizi: la home di Mama in /etc/passwd (3.1), ricontrollare i permessi dopo chmod (3.2), trovare un processo con `ps aux | grep sshd` (3.3). Spiegati campo, sudo, audit, file di configurazione, script, compromesso, privilege escalation, PID, CPU, RAM, IoC; le lezioni non ripetono più quello che spiegano già le schede dei comandi; la lezione sulle password riprende l'impronta del capitolo F.
- **Capitolo 04 riscritto** con la trama che continua: le sei del mattino, il server di Mama urla. Si legge prima il messaggio di Mama, poi la teoria sui log. Nuovi esercizi: l'ora del login dell'intruso (4.1, primo punto della timeline), i tentativi contro l'utente inesistente `admin` (4.2: attacco automatico, ma il nome `mama` l'ha trovato altrove), mettere al sicuro le prove con `mkdir` e `cp` prima di agire (4.3, catena di custodia). Spiegati SIEM, Blue Team, analista; il finale porta al capitolo AM.
- **Capitolo AM rivisto** con la trama: una settimana dopo il capitolo 04, il sito del bar gira sul tuo deck e si spegne il giorno in cui Luca, il tecnico, parte per le ferie. Le istruzioni dei compiti non ripetono più le schede di Nyx sui comandi; la scheda su `journalctl` arriva prima del primo esercizio che lo usa. Spiegati demone, cache, direttiva, editor, binario, "in produzione", change management, le priorità più usate. Nuovi esercizi: il vero `ls` con `which` (indicatore di compromissione), la copia di sicurezza prima di modificare la configurazione, la verifica con `systemctl is-active`. Il finale porta al capitolo 05 sugli script.
- **Capitolo 05 rivisto** con la trama: Luca è in ferie e ogni mattina ripeti a mano gli stessi controlli sul deck; Nyx ti insegna ad automatizzarli fino al guardiano `allarme.sh`. Le lezioni su `for` e `if` preparano l'idea e le condizioni senza ripetere le schede; spiegati variabili d'ambiente, stdout/stderr (collegati a `>`), shebang, `date`, argomenti. "Capitolo SOC" diventa "capitolo 04", per non confonderlo con il capitolo SOC vero. Nuovi esercizi: il `PATH` e il trucco del falso `ls` (5.1), riusare `conta.sh` con un'altra parola (5.2), un ciclo con `$(...)` che conta i tentativi per utente (5.3).

## Aggiunto nella 1.20 (motore di apprendimento unico, fasi B e C)

- **Motore unico** (`src/game/engine.ts`): missioni, Palestra, Simulazioni, Operazioni, Memoria, quiz, verifiche ed esami consegnano ogni esito allo stesso registro. Per ogni competenza: giusti, sbagliati, aiuti, tempi, errori ricorrenti per categoria (percorso, permessi, opzione, nome del comando...), prove a distanza di almeno tre giorni, tipi di attività in cui è stata usata da sola.
- **Sei misure separate**: conoscenza, memoria, precisione, autonomia, trasferimento, ragionamento (le domande "perché / cosa concludi" contano a parte).
- **Sette stati**: non affrontata, introdotta, compresa, in esercitazione, consolidata, mantenuta nel tempo, applicata autonomamente (nuovo: usata da sola in tre tipi di attività e ricordata a distanza).
- **Prerequisiti automatici**: ogni esercizio della Palestra e ogni sfida delle Simulazioni dichiara le competenze che richiede, ricavate dalla soluzione di riferimento. Un esercizio viene proposto solo se sono già state tutte insegnate. Prima, per esempio, la simulazione del capitolo 01 poteva chiedere `find`, che si studia nel 03.
- **Livello adattivo**: guidato, intermedio o avanzato in base a stato, precisione e autonomia; l'allenamento misto lo applica a ogni esercizio, le Simulazioni mostrano il livello "consigliato per te".
- **Ripetizione dilazionata per competenza**: intervalli 1, 2, 4, 7, 14, 30, 60 giorni; le fragili tornano ogni giorno e pesano di più nell'allenamento misto.
- **Cruscotto** in cima alla pagina Competenze: capitolo raggiunto, le sei misure, cosa ripassare oggi, competenze fragili, errori ricorrenti con un consiglio, andamento nel tempo, record delle simulazioni e ultimo esame.
- I dati nuovi stanno in `learn` e `history` del salvataggio e si uniscono tra dispositivi; i salvataggi vecchi funzionano senza perdere nulla.

## Aggiunto nella 1.21 (giochi nel motore, fase D)

- **Phishing o no?** e **Turno al SOC** seguono il corso: il gioco si apre dopo la missione che spiega le idee che usa (F.3 per il phishing, 4.3 per il triage), e ogni caso entra nel mazzo solo dopo la missione che lo rende comprensibile (per esempio la SQL injection dopo il capitolo 07). Una partita è di 8 casi; prima tornano quelli sbagliati o in scadenza (ripetizione dilazionata per caso).
- **Perché?** Dopo ogni scelta giusta, una domanda sul punto decisivo (quale indizio conta, cosa succede se..., qual è la difesa): conta nella misura del ragionamento.
- **Feedback correttivo con un esercizio diverso**: dopo un errore arriva la spiegazione e poi un caso **diverso** dello stesso tipo (nei giochi), un'altra carta sullo stesso comando o un'altra domanda sulle stesse competenze (Memoria, verifiche di fine capitolo, ripasso lampo), un esercizio guidato diverso sullo stesso comando (Palestra, quando salti).
- Tutti gli esiti arrivano al motore di apprendimento.

## Aggiunto nella 1.22 (Scena del crimine digitale, fase E)

- **SC-01 · Il portatile dell'ufficio** (in Operazioni, si apre dopo la missione 01.5): il pagamento a un fornitore di Mama è sparito perché qualcuno ha cambiato l'IBAN nel file dei fornitori. Si indaga su una **copia del disco** in sola lettura (`~/scena/sc01`): file, account, fotografia dei processi, log degli accessi, cronologia dei comandi.
- **Cresce con il corso**: 9 indizi, ognuno si apre dopo la missione che spiega ciò che serve per trovarlo (file nascosti e date → 01; account → 03.1; permessi → 03.2; processi → 03.3; log → 04.2; prove e cronologia → 04.3; impronte e indicatori → 06.2). Gli indizi chiusi sono elencati con la missione che li apre; rigiocare la scena più avanti rivela di più (e dà punti solo per gli indizi nuovi).
- **Ipotesi iniziale** prima di guardare, e alla fine **la conclusione**: la più completa che le prove dimostrano, non di più. La conclusione corretta dipende da quanto del corso hai fatto: chi gioca dopo il capitolo 01 deve dire "il file è stato cambiato, ma non posso ancora dire da chi".
- **Registro delle prove**: il nuovo comando `prova FILE` calcola l'impronta SHA-256 del file e la annota (catena di custodia).
- **Ricostruzione della timeline**: gli eventi scoperti (con gli orari trovati nei log, nelle date dei file e nei processi) vanno rimessi in ordine.
- Ragionamento e indagine contano nel motore di apprendimento. `report` ora preferisce le corrispondenze esatte (un nome utente non "ruba" più un percorso che lo contiene).

## Aggiunto nella 1.23 (orientamento professionale, fase F)

- Nuova pagina **Orientamento** (dalla mappa): quale settore della sicurezza fa per te, tra cinque percorsi: Digital Forensics & Incident Response, Junior Penetration Tester, SOC Analyst / Blue Team, Security Engineer / System Administrator, Malware Analysis.
- **Tre fonti tenute separate**: un test degli interessi con situazioni di tutti i giorni (nessuna conoscenza tecnica, nessuna risposta giusta); cinque **assaggi guidati** di tre domande, uno per lavoro, dichiarati come esplorazione e con la spiegazione dopo ogni risposta, seguiti da "ti è piaciuto?"; le **capacità dimostrate**, dai dati del motore sulle competenze tipiche di ogni lavoro e dai risultati della scena del crimine (DFIR) e dei giochi di triage (SOC). Senza abbastanza dati la capacità resta "non ancora misurabile".
- **Profilo**: percorso più vicino e compatibile, con le tre misure, una spiegazione in parole semplici, competenze già solide e da migliorare, una giornata tipo, cosa piace e cosa pesa, e le attività del gioco che somigliano a quel lavoro (aperte o con la missione che le apre). Attività gradite e meno gradite.
- **La scelta è di chi gioca**: si sceglie (e si cambia) il percorso con un pulsante; è salvata e sincronizzata. Non è un test psicologico né una prova validata di attitudine, e lo dice.

## Aggiunto nella 1.24 (percorsi specializzati e mentore, fase G)

- Dopo aver scelto un percorso nell'Orientamento arriva il suo **mentore** (DFIR, Ethical Hacking, SOC, Security Engineering, Malware Analysis Mentor): un tutor **a regole**, senza intelligenza artificiale e senza chiavi nel codice. Legge il capitolo raggiunto e i dati del motore e propone, per oggi: le competenze del percorso da ripassare (con il livello), quelle fragili, l'errore che ritorna con un consiglio, la prossima missione (dicendo se è centrale per il percorso o base comune), una verifica di fine capitolo lasciata indietro, una prova sul campo. Ogni proposta ha il suo pulsante. Non propone mai cose non ancora insegnate.
- Il consiglio del giorno compare anche sulla **mappa**; i capitoli centrali per il percorso hanno il segno ★. La base comune resta per tutti.
- La Palestra (allenamento misto e ripasso) dà **più peso** alle competenze del percorso, senza escludere le altre.
- Gli **argomenti del percorso** con il capitolo che li tratta; quelli non ancora nel corso (per esempio l'analisi della RAM, l'analisi dinamica dei malware) sono indicati come tali.
- **Il lavoro in Italia** per ogni percorso: ruoli, RAL junior (e oltre, dove le fonti la danno), ingresso senza laurea, certificazioni apprezzate, remoto o ibrido, il quadro nazionale (stima ACN), Torino e Piemonte. Dati raccolti il 16 novembre 2026 con le **fonti** linkate, distinguendo stime, dati generali e annunci. Per l'analisi del malware nessuna cifra junior affidabile trovata, ed è scritto così. Nessuna certificazione garantisce un'assunzione.

## Corretto nella 1.24.1

- Il motore della 1.20 non contava come "insegnati" i concetti mostrati nelle lezioni (pipe `|`, redirezioni `>`, caratteri jolly `*`, variabili): così escludeva per sempre 30 esercizi della Palestra su 75 e 15 sfide delle Simulazioni su 26. Ora le lezioni contano anche i concetti nelle righe di codice: a fine corso sono proponibili 74 esercizi su 75 e 25 sfide su 26 (restano fuori `touch`, che nessuna lezione spiega, e la sfida sugli script che lo richiede indirettamente). Un test lo controlla.

## Aggiunto nella 1.25 (più varietà)

- **12 sfide nuove nelle Simulazioni per i capitoli 01–04**, con dati sempre diversi e solo comandi già insegnati: caccia al tesoro tra biglietti (cat), il file più grande, l'ultimo modificato e il file di un altro proprietario (ls -l), mettere in ordine i log con un jolly (mkdir, mv), la copia di sicurezza (cp), la versione di SSH (nmap -sV), il dispositivo che ignora il ping, quanti account hanno una shell, il processo travestito, l'ora dell'intrusione, il nome utente più preso di mira (cut, sort, uniq). Corretto un suggerimento del capitolo 01 che citava `find`.
- **9 esercizi nuovi nella Palestra per la seconda metà**: codificare in Base64, trovare il pacchetto manomesso con `sha256sum -c`, contare gli host e trovare il broadcast con `ipcalc`, leggere il server web e il commento dimenticato con `curl`, il server di posta con `dig`, l'età di un dominio con `whois`, eseguire uno script con `python3`.
- Ora: Palestra 84 esercizi su 42 comandi, Simulazioni 38 sfide. A fine capitolo 01 si passa da 2 a 8 sfide disponibili, a fine capitolo 04 da 9 a 21.

## Aggiunto nella 1.26 (giochi nuovi: riparazioni, sfida finale, casi generati)

- **Riparazioni** (System Repair, in Giochi): tre sistemi rotti per partita, scelti tra sei guasti con dati sempre diversi (il backup che fallisce per una cartella mancante, la pagina del sito finita nel posto sbagliato, lo script senza permesso di esecuzione, la chiave SSH troppo aperta, un attacco in corso da bloccare sul firewall, il disco pieno da archiviare prima di pulire). Si legge l'errore, si trova la causa, si ripara: il risultato si verifica dallo stato del sistema. Solo guasti che il corso ti ha già insegnato ad affrontare.
- **Sfida finale di capitolo** (sulla mappa, accanto alla verifica, per i capitoli completati): sei prove mescolate dal capitolo e da tutti i precedenti, più una riparazione, al livello difficile e **senza suggerimenti**. Si vince con due terzi risolti senza aiuti. I dati cambiano a ogni tentativo: non si supera ricordando le risposte.
- **Casi generati** in Phishing o no? e Turno al SOC: ogni partita ha 5 casi scritti a mano e 3 costruiti al momento con mittenti, domini contraffatti, indirizzi, orari e persone sempre diversi, ognuno con la sua domanda sul perché.

## Aggiunto nella 1.27 (seconda scena del crimine, Architetto di rete)

- **SC-02 · Il negozio delle magliette** (Operazioni, dopo la missione 07.3): il negozio online di Mama è stato bucato. Si indaga sulla copia del server: log del server web (scansione, SQL injection, caricamento di un file), una "immagine" che esegue comandi, un lavoro programmato di `www-data`, la fotografia dei processi. 8 indizi che si aprono con i capitoli 07 (web), 08 (SOC), 06 (impronte) e DF (firme dei file, prove): `file` rivela che `avatar.jpg` è uno script PHP, una webshell. Conclusioni a livelli e timeline. Il comando `file` ora riconosce gli script PHP.
- **Architetto di rete** (Giochi): progettare la rete del secondo locale di Mama, con dati diversi a ogni partita e la correzione che spiega ogni errore. Livello 1 (dopo 02.4): indirizzi validi, unici, nella rete giusta, e il gateway. Livello 2 (dopo 09.2): separare ospiti e staff e scegliere la maschera più piccola che basta. Livello 3 (dopo 09.5): scegliere le regole del firewall perché passi solo il traffico che serve, segnalando sia ciò che manca sia ciò che è troppo aperto.

## Aggiunto nella 1.28 (più test, e test più onesti)

- **Domande riequilibrate**: in 179 domande (153 delle missioni e 26 dell'esame) la risposta giusta era molto più lunga delle altre e si poteva indovinare senza sapere. Ora la giusta è più breve e le sbagliate sono plausibili e di lunghezza simile (`quiz-fix.ts`); le spiegazioni restano complete. Stesso lavoro sulle domande sul perché dei giochi, sui casi generati e sugli assaggi dell'Orientamento. Restano 4 domande su 381 con la giusta nettamente più lunga; un test lo controlla.
- **66 domande nuove** in 33 missioni che ne avevano due o meno (`quiz-more.ts`), molte sul perché e sul cosa succede se; nessuna domanda ripetuta nel corso (test).
- **35 domande d'esame nuove** a scenario (`exam-more.ts`): la banca passa da 50 a 85, con almeno due domande per quasi ogni capitolo.
- **Parte pratica della verifica di capitolo** anche per i capitoli senza sfide proprie (AM, SOC, PT, DF, SJ): ora include una riparazione.
- Versione dei contenuti 20: chi ha già iniziato una missione riprende dallo stesso punto.

## Collaudo (1.28.1, fase H)

- Giro automatico nel browser, a dimensione telefono, di tutte le schermate (mappa, Memoria, Operazioni e scene, Giochi e ogni gioco, Esami, Competenze, Codex, Orientamento e assaggi, Mentore, Carriera, Opzioni, Terminale, verifica e sfida finale di capitolo, una missione, debriefing) con quattro profili: utente nuovo, a metà corso, corso completato, salvataggio di una versione vecchia senza i campi nuovi. Nessun errore JavaScript, nessuna pagina che sborda in orizzontale.
- Corretto: nelle schede delle Operazioni il codice (SC-01) e l'etichetta "SCENA DEL CRIMINE" andavano a capo male sul telefono.
- Nuovi test automatici: un salvataggio vecchio si unisce a uno nuovo senza perdere dati (in entrambe le direzioni), un backup vecchio si legge con i campi nuovi a posto, chi era a metà missione nella versione 19 resta sullo stesso passo.

## Aggiunto nella 1.29 (capitolo 06 rivisto)

- **Capitolo 06 rivisto** con la trama: Luca, dalle ferie, dice di aver salvato le password del bar "in un file cifrato" (è solo Base64, 6.1); arriva un aggiornamento del jukebox manomesso (6.2); il vecchio server conservava male le password dello staff (6.3). Il capitolo si chiude con il password manager per lo staff e un biglietto di Nyx per Luca.
- Spiegati meglio certificato e autorità di certificazione, il problema dello scambio della chiave, i prefissi delle impronte delle password su Linux (`$y$` yescrypt, `$6$` SHA-512, `$1$` MD5 obsoleto). "Capitolo SOC" diventa "capitolo 04".
- Nuovo esercizio difensivo nella 6.3: l'audit dei formati delle password del vecchio server, per trovare l'account ancora con il formato obsoleto (la soluzione è reimpostare la password, non indovinarla).

## Aggiunto nella 1.30 (capitolo PY rivisto)

- **Capitolo PY rivisto** con la trama: Luca torna dalle ferie, vede il guardiano in bash e propone Python ("tra un mese avrai cinquanta controlli diversi"); lo script delle porte diventa il suo strumento mensile, quello del firmware va nel cron; alla fine Mama chiede di controllare il sito nuovo del jukebox, che apre il capitolo 07. Luca ha la sua voce nelle lezioni.
- Tolta la frase "Esempio (diverso da quello che ti chiedo)"; "capitolo 4" diventa "capitolo 04".
- Nuovo esercizio nella PY.2: il dizionario dei servizi con `.get`, per chiedere una porta che c'è e una che non c'è senza far fermare lo script.

## Aggiunto nella 1.31 (capitolo 07 rivisto)

- **Capitolo 07 rivisto** con la trama che continua: il sito nuovo del jukebox chiesto da Mama alla fine del capitolo Python (l'ha fatto un amico di Luca, "bravo, ma va di fretta"), poi la Top 10 e il negozio di Judy.
- Nuovo esercizio nella 7.4, che prima non ne aveva: il primo report OWASP, cioè classificare i tre problemi trovati sul sito del jukebox (componenti obsoleti A06, injection A03, configurazione A05) leggendo `web/segnalazioni.txt`.

## Aggiunto nella 1.32 (capitoli 08 → 13 rivisti)

- **Trama fino alla fine**: Mama e Judy fanno girare il nome, e Militech Logistica offre un mese di prova al SOC (08); il turno intero da L1 (SO); Luca deve separare la rete del bar (09); il titolare di Neon Ottica arriva tramite Mama (10); Rook fa riordinare i punti deboli visti nei casi (11); il primo pentest in solitaria per Raven (PT); Militech richiama per i PC degli uffici (12); Neon Ottica torna con il gestionale sul cloud e Luca vuole un laboratorio a casa (13).
- **Nuovi esercizi** dove mancavano: le fasi della Kill Chain sul caso della clinica (8.2, `siem/catena.txt`); la bozza della rete del bar, con la cassa nel segmento sbagliato (9.2, `rete/piano-bar.txt`); dare un nome agli errori dopo l'ingresso, tra cui una regola sudo troppo larga (11.1, `audit/dopo-ingresso.txt`); il piano del laboratorio di Luca, con la macchina vulnerabile in bridge (13.3, `carriera/laboratorio.txt`).
- Linguaggio neutro: tolti "ragazzo" (PT), "Benvenuto nel turno" (SO), "Benvenuto nel giro" e "quando ti senti pronto" (13). Il phishing di PC-AMM-07 ora rimanda correttamente al turno al SOC di Militech.

## Corretto nella 1.32.1 (prove di gioco)

Prove fatte: un bot gioca tutte le 85 missioni dall'interfaccia su schermo da telefono (lezioni, comandi nel terminale, editor, quiz); un secondo bot riprende ogni missione dopo averla interrotta a metà; un terzo gioca a caso in giochi, esami, scene e pagine; in più una raffica di comandi sbagliati o insoliti nel terminale.

- **Missione ripresa a metà**: si ripartiva sempre dalla home, e i comandi dei passi successivi non trovavano più i file (`bash ciao.sh`, `mv bozza.txt idee.txt`). Ora si riparte dalla cartella in cui si era, con un avviso. Lo stesso per i collegamenti remoti: nella 12.5 si perdeva la sessione PowerShell sul PC dell'amministrazione, ora viene riaperta.
- **Risposte scritte in modo naturale**: `flag la cassa`, `flag 3.`, `flag evento 3`, `flag tre`, `flag "Metasploitable"` venivano rifiutate. Ora valgono, nelle missioni e nelle simulazioni; una risposta sbagliata resta sbagliata.
- **Tastiera del telefono**: virgolette “tipografiche” e trattini lunghi (— al posto di --) rompevano i comandi (`grep ‘Failed password’ ...`). Ora valgono come quelli semplici.
- **Terminale**: `2>&1` creava un file chiamato `&1`; la redirezione in ingresso `<` non esisteva (`wc -l < file`); `type ls` cercava un file; `dig` non conosceva i nomi della rete locale che `nslookup` risolve. Per i comandi veri che nel deck non ci sono (`top`, `kill`, `su`, `wget`, `git`...) ora si dice che esistono e cosa usare al loro posto, invece di proporre un nome simile a caso.
- **Suggerimento a pannello ridotto**: toccando "Suggerimento" quando serviva una conferma non compariva nessun messaggio. Ora l'avviso si vede.
- **Riepilogo di fine missione**: una voce lunga senza spazi usciva dallo schermo (7.1). Ora va a capo.
- Copia negli appunti negata dal sistema: non genera più un errore.
- I file dei nuovi esercizi (9.2, 13.3) sono impaginati per stare nella larghezza di un telefono; l'intestazione di `siem/catena.txt` parla di Kill Chain, come la domanda.

## Aggiunto nella 1.33 (revisione didattica dei testi)

Riletti per intero i 20 capitoli (lezioni, esercizi, spiegazioni dei quiz) per correttezza tecnica, chiarezza e copertura degli argomenti da junior. Il resoconto completo è in `docs/REVISIONE-TESTI.md`.

- **Errori corretti**: l'esercizio "Stesso strumento, altra domanda" usava `conta.sh` nella 5.1, prima che lo script venisse scritto (ora è alla fine della 5.2); il conto 62^12 era sbagliato di mille volte (sono circa 3 mila miliardi di miliardi); `uptime` dà quattro informazioni, non tre; una frase doppia nella AM.1; il messaggio di `find` con l'ordine sbagliato ora è quello vero (*paths must precede expression*); le schede "Un passo in più" dicevano che `ip a` e `ip route` si possono combinare (sono sottocomandi, non opzioni) e ripetevano due volte lo stesso esempio; la titolare di Neon Ottica è la stessa persona nei capitoli F e 10.
- **Argomenti aggiunti** dentro le lezioni esistenti: DHCP (2.1); IA e voci clonate nell'ingegneria sociale (F.3); RBAC e SSO (F.4); dati a riposo e in transito (6.1); cookie e sessione (7.1); CSRF (7.3); OWASP Top 10:2025 e l'abitudine di scrivere l'edizione (7.4); SOAR e XDR (8.1); TLP (8.3); NIST SP 800-61 rev. 3 (8.5); Wi-Fi: WPA2/WPA3, reti aperte, evil twin (9.2); zero-day (10.4); RPO, RTO, continuità operativa ed esercitazioni tabletop (11.4); i nomi pass-the-hash e Kerberoasting (12.2); living off the land (SO.2); container e CI/CD (13.1).
- **13 domande di verifica nuove** su questi argomenti; una domanda doppia della SJ.2 sostituita con una sul salvataggio delle scansioni.
- **Linguaggio neutro**: tolti gli ultimi maschili ("Sei entrato", "Dieci minuti da solo", "Sei ancora vivo", "quando sei stanco", "Allora sei tu il nuovo", "sei stato", "Sicuro?" nei suggerimenti, "prova da solo", "Benvenuto ad Arasaka").
- Coerenza: "Armamento" e "Preparazione" della Kill Chain collegati tra F e 08; il PC di r.costa riconosciuto nel log del proxy (9.5); riferimenti "capitolo 2.2/12.3" diventati "missione".

## Aggiunto nella 1.34 (capitolo EH · Ethical hacking)

Nuovo capitolo tra "Rinforzare i sistemi" e "Pentest guidato", che ne diventa la messa in pratica. Trama: una notte sul tetto dello Scantinato, Nyx racconta il suo mestiere; Luca vuole cominciare.

- **EH.1 I veri eroi della rete**: cos'è l'ethical hacking; la parola "hacker" nata al MIT; hacker e criminale; i cappelli; i ruoli (pentester, red teamer, bug bounty hunter, ricercatore di vulnerabilità, AppSec); tre storie vere: Dan Kaminsky e il DNS (2008), Marcus Hutchins e WannaCry (2017, con la lezione sulla sua storia precedente), Chen Zhaojun e Log4Shell (2021). Esercizio: riconoscere chi fa davvero ethical hacking tra quattro storie.
- **EH.2 Il codice**: i reati informatici in parole semplici (615-ter, 615-quater, 615-quinquies, 617-quater, 635-bis) e il GDPR; il codice del mestiere (permesso, perimetro, minimo impatto, riservatezza, tutto nel report, niente lasciato indietro, onestà sui limiti). Esercizio: scegliere l'unica richiesta di lavoro accettabile tra quattro.
- **EH.3 Trovato! E adesso?**: divulgazione coordinata e i 90 giorni di Project Zero; security.txt (RFC 9116); programmi di bug bounty, piattaforme, perimetro e safe harbor; come si scrive una segnalazione. Esercizi: leggere il security.txt del negozio di Judy con curl, decidere se un sottodominio è nel perimetro di un programma, completare una segnalazione con nano.
- **EH.4 Da dove si comincia**: le fondamenta; le CTF (jeopardy e attack-defense, categorie, writeup); dove allenarsi legalmente, anche in Italia (OliCyber.IT, CyberChallenge.IT, TeamItaly); certificazioni (eJPT, PNPT, OSCP, e cosa pensare di CEH). Esercizio: **la prima CTF di Nyx**, tre sfide (forensics, crypto, log) risolte solo con ciò che si è imparato.
- 14 domande di verifica, 3 domande nuove nell'esame finale, 5 voci nuove nel glossario, il capitolo è tra quelli centrali del percorso pentest nel mentore.

## Aggiunto nella 1.35 (due campagne: Cyber security ed Ethical hacking)

- **Scelta del percorso**: dopo il nome si sceglie tra **Cyber security** (il corso di sempre, pentest compreso) ed **Ethical hacking**, la campagna nuova. Dalla mappa si può cambiare percorso in qualsiasi momento: ognuno riprende da dove era rimasto. Competenze, Memoria, giochi e Palestra sono in comune. Chi giocava già continua la cyber security, senza perdere niente.
- **Sblocchi, prossima missione, verifiche di capitolo, sfide finali e schede dei comandi** sono calcolati per campagna. La campagna EH insegna i comandi per conto suo, con Vex come voce delle schede.
- **Capitolo H0 · La Ghostline**, prologo della campagna EH, pensato per chi parte da zero:
  - H0.1 un enigma di reclutamento e i primi comandi (whoami, ls, cat, file nascosti, la prima flag);
  - H0.2 il Collettivo Ghostline, cos'è un hacker etico, la storia della parola, i cappelli, Heartbleed, Meltdown e Spectre;
  - H0.3 l'avvocata Sato: i reati informatici, chi può autorizzare, il codice del mestiere;
  - H0.4 la prima corsa di Juno (pwd, cd, una flag nascosta tra le cartelle) e l'arrivo di Ghiaccio Nero.
- I capitoli H1-H18 della campagna sono già nella mappa come "in arrivo", con i loro argomenti. Nuovi personaggi: Vex, Juno, l'avvocata Sato.

## Aggiunto nella 1.36 (campagna Ethical hacking, fase 2)

- **La direzione della campagna**, concordata con l'autore: la Ghostline lavora per le persone, mai per le corporazioni, contro chi abusa del potere (MedNet, la banda di Ghiaccio Nero e chi la copre). Combatte con metodi che reggono in tribunale e davanti all'opinione pubblica, come Citizen Lab e Bellingcat: fonti aperte, ricerca sui propri dispositivi, analisi di ciò che le vittime affidano, divulgazione come arma. Capitolo H0 riscritto di conseguenza (storia di Vex, manifesto, le strade che reggono, Pegasus, la clinica colpita attraverso il portale MedNet). Piano dei capitoli aggiornato (`docs/CAMPAGNA-EH.md`).
- **Basi superabili**: chi ha completato i capitoli corrispondenti della cyber security (01 e 03, 02, 07, 05 e PY) può superare H1, H2, H3 e H4 passando la verifica di capitolo; le missioni restano giocabili per la storia.
- **H1 · Il terminale di chi indaga** (5 missioni): la copia del server della clinica, affidata con consenso. Percorsi, ls -l, man, /etc/passwd e cut, un secondo account con UID 0 installato da MedNet, permessi e una configurazione leggibile da tutti con la password di supporto uguale per tutte le installazioni, find, grep, pipe, sort e uniq, la timeline dell'attacco, processi, il quaderno d'indagine (mkdir, echo, >, >>, cp, history).
- **H2 · Bussare alle porte** (5 missioni): il portale MedNet comprato per il laboratorio. ip a, DNS, ping e il silenzio, il perimetro anche in casa propria (e la tentazione di scansionare il server di MedNet), CIDR, nmap -sn, porte e servizi, nmap -sV, i banner con nc (nuovo nel deck) e curl -I, il manuale pubblico che contiene la password, il rapporto di laboratorio, ss -tlnp.
- **H3 · Il web dall'altra parte** (4 missioni): URL, HTTP, codici di stato, commenti HTML, robots.txt, una cartella di esportazione pubblica di default, cookie e sessioni (flag Secure, HttpOnly, SameSite), sessioni prevedibili, il proxy d'intercettazione (Burp, ZAP), il campo nascosto del prezzo, l'IDOR come prossimo bersaglio.
- **H4 · Attrezzi propri** (5 missioni): variabili, $(...), cicli, il primo script con argomenti, if e &&, Python con Counter, e lo script che la Ghostline regala alle cliniche per controllare il **proprio** portale.
- Nel deck: `nc HOST PORTA` legge il banner di un servizio. I file della campagna EH non interferiscono con gli esercizi della cyber security.


## Corretto nella 1.36.1 (esercizi "Ricomponi il comando")

- **Solo ciò che il corso ha mostrato**: gli esempi del Manuale diventano esercizi "Ricomponi" e "Scrivi" solo se tutte le opzioni che usano sono già comparse in una missione completata (lezioni, consegne, spiegazioni, quiz; non gli aiuti, che si vedono solo a richiesta). Prima 52 esempi su 227 chiedevano opzioni mai spiegate (`ls -R`, `cp -r`, `mkdir -p`, `grep -w`, `find -exec`...). Anche le carte sulle opzioni, nelle verifiche, usano solo opzioni viste.
- **Descrizioni che stanno in piedi da sole**: esclusi gli esempi che avevano senso solo dopo il precedente nel Manuale ("lo stesso, indicando la porta", "applica e verifica", "...o con wc -l").
- **Un aiuto e un solo pezzo di troppo**: l'esercizio dice da quale comando si parte e quanti pezzi servono. Il pezzo di troppo è un altro comando già incontrato, che non fa lo stesso lavoro (mai `dig` per `nslookup`, mai `sudo` davanti a un comando che resterebbe giusto): si scarta ragionando su cosa fa. Prima i pezzi di troppo erano fino a due opzioni, spesso innocue (`cp -r` su un file funziona comunque), e la risposta "sbagliata" poteva essere corretta.
- **Ordini equivalenti accettati**: `ls -l -a` = `ls -la`, `nmap -p 22 -sV h` = `nmap -sV -p 22 h`, `cat a b` = `cat b a`; restano diversi `cp a b` e `cp b a`, l'ordine nelle espressioni di `find` e nelle pipe. Vale anche quando il comando si scrive a mano.
- **Dopo un errore si scende davvero di livello**: il secondo tentativo su un comando è "Completa il comando" a scelta (l'opzione o il comando mancante), non un'altra ricomposizione.
- **Campagna EH**: chi segue solo l'ethical hacking sblocca le carte dei comandi dalle proprie missioni, e le verifiche dei capitoli H hanno di nuovo esercizi propri sui comandi.
- Test nuovi: per ogni capitolo di entrambe le campagne si simula chi conosce solo ciò che le missioni fino a lì hanno mostrato e si controlla che ogni pezzo di ogni ricomposizione sia già stato spiegato.

## Aggiunto nella 1.37 (incarichi e negozio)

- **Incarichi**: 3 giornalieri, 3 settimanali e 2 mensili, dalla mappa (riquadro "Incarichi di oggi") o dal menu. Premiano lo studio vero: missioni nuove (non rigiocate), sessioni di Memoria e giorni diversi di allenamento, risposte giuste al primo colpo, sfide pratiche risolte senza suggerimenti, verifiche di capitolo superate, operazioni, esami simulati, partite ai giochi di ragionamento, comandi *diversi* usati nel terminale, XP guadagnati. Vengono scelti in base a dove sei nel corso (niente esami all'inizio, niente missioni nuove a corso finito) e restano quelli per tutto il periodo. Un cambio d'incarico gratuito al giorno; bonus per chi li completa tutti.
- **Crediti e negozio**: i crediti degli incarichi si spendono in tre reparti. *Aspetto*: temi del terminale (fosfori verdi, ambra, ghiaccio, notte viola), stili del prompt (minimale, con l'orario, su due righe), colore del cursore, colori dell'interfaccia, titoli sotto il nome. *Postazione*: attrezzatura vera, ognuna con "perché esiste davvero": tastiera da programmatore (seconda fila di tasti rapidi), .bashrc da professionista (alias ll, la, l), agenda di studio (un incarico al giorno in più), rubrica di contatti (un cambio in più), chiave FIDO2, password manager, disco di backup cifrato, Raspberry Pi da laboratorio, copri-webcam, abbonamento VPN (con il chiarimento che non rende anonimi). *Consumabili*: giorno di riposo, che salva la serie di Memoria se salti un giorno. Niente si compra in XP o risposte.
- Il prompt ora mostra `#` quando l'utente è root, come spiegano le lezioni.
- Salvataggio su più dispositivi: incarichi riscossi e acquisti sono registri che si uniscono, quindi i crediti non si perdono né si raddoppiano.

## Rivisto nella 1.38 (Night City 2045, revisione generale)

- **Ambientazione allineata a Night City nel 2045**, gli anni del "Tempo del Rosso": tutte le date, i log, i certificati, le build e i nomi di file sono stati riportati al 2045 (con i giorni della settimana ricalcolati). Le corporazioni nominate sono quelle presenti in città in quegli anni: **Arasaka** è fuori da Night City dopo la Guerra del 2023 (compare solo come ricordo nel passato di Vex), al suo posto ci sono **Militech** (logistica, SOC), **Petrochem** (le bollette di phishing), **Continental Spedizioni** e **Raven Microcybernetics**. Il denaro sono gli **eddies** (eurodollari, eb). I quartieri citati sono quelli dell'epoca: **Little Europe** e **Old Japantown**.
- **DataKrash**: la lezione su Internet e il glossario spiegano perché nel 2045 la Rete pubblica è frammentata in reti locali e cittadine, e perché in gioco si studiano comunque le tecnologie reali (TCP/IP, DNS, HTTP).
- Nessun personaggio del canone: tutti i personaggi restano originali; dall'ambientazione si prendono solo luoghi, epoca e corporazioni.
- **Esami per campagna**: l'esame parziale e il finale pescano solo dai capitoli della campagna in corso (Cybersecurity oppure Ethical hacking), con conteggio missioni e storico dei risultati separati. La prova pratica si sblocca con la prima missione che ha sfide generate.
- **Ripetizioni rimosse**: le domande quasi identiche tra capitoli diversi (percorso assoluto, directory listing, shebang, `with open`, `Counter`) sono state riscritte su aspetti diversi dell'argomento; un controllo automatico non trova più doppioni nella banca degli esami.

## Rivisto nella 1.38.1 (nomi)

- Il cliente del pentest (capitoli PT e EH) è **Raven Microcybernetics**.
- La valuta torna a chiamarsi **eddies**: gli eurodollari (eurobuck, eb). Voce nuova nel glossario.
- Il collettivo della campagna EH si chiama **Ghostline**: la cartella di partenza è `ghostline/`, il segno lasciato nei messaggi è un piccolo fantasma disegnato con la tastiera, e il motto è "Passiamo dove nessuno guarda e portiamo a galla quello che vogliono tenere al buio".

## Rivisto nella 1.38.2 (luoghi di Night City)

- Il birrificio di Mama (scena del crimine del capitolo 1, menu del bar) è **Bear's**, nella Glen.
- Il sito di scommesse nei log del proxy non usa più il nome dell'Afterlife, che a Night City è un bar.
- **Short Circuit**, il bar dei netrunner in Little Europe: è lì che Juno ha sentito il tuo nome, nel prologo della campagna EH.
- **Forlorn Hope**, il bar dei solitari: è lì che Rook riceve il contratto del primo pentest in solitaria.
- Short Circuit e Forlorn Hope hanno una voce nel glossario.

## Corretto nella 1.38.3 (consegne degli esercizi)

- **Esercizi "Ricomponi / Scrivi il comando" riscritti uno per uno** (182). Prima usavano come consegna la nota del Manuale accanto all'esempio ("parti dalla home con la tilde"), che senza il comando davanti non diceva né cosa fare né dove: al livello "Scrivi" era impossibile indovinare cartelle, file e host. Ora ogni consegna dice l'azione e tutti i dati da usare (file, cartelle, host, porte, valori, nella forma esatta), senza svelare comando e opzioni. Esempio: "Entra nella cartella `siem/allegati` della tua home scrivendo il percorso che parte dalla tilde: `~/siem/allegati`".
- Gli esempi con un programma dentro (awk, sed, python, ROT13, test tra parentesi quadre) restano solo a pezzi: non si chiede di scriverli a memoria.
- Un esempio del Manuale diventa esercizio solo se ha una consegna scritta così (`src/game/extasks.ts`); un test controlla che ogni consegna nomini tutti i dati del comando e non sveli le opzioni.
- "Quale comando serve a questo?": un comando che fa lo stesso lavoro (`ss`/`netstat`, `nslookup`/`dig`...) non compare più tra le alternative sbagliate, e se lo scrivi viene accettato.
- L'etichetta in alto (Riconosci / Ricomponi / Scrivi) segue l'esercizio vero; l'intestazione delle Riparazioni non mostra più "cap ·" vuoto.
- Riletti a uno a uno anche le sfide generate di Palestra, Simulazioni e Riparazioni (214 consegne) e i giochi Architetto di rete, Phishing e Turno al SOC: dicono già cosa fare e con quali dati.

## Aggiunto nella 1.39 (più comandi in una riga, assistente Bit)

- **Nuova missione "Una riga, più comandi"** in tutte e due le campagne (cap 01, dopo il collega del magazzino; cap H1, prima di chH1-m2). Si parte piano: `cd` con un percorso di tre cartelle, poi `cd ../..` per risalire di due livelli, poi `;` (`cd ~ ; ls deposito`), poi il suo difetto (i comandi partono anche dopo un errore) e `&&` che lo ripara (`cd magazino && ls` fallisce senza fare danni). Seguono `cd … && cat file`, `cd .. && ls`, `cd ../.. && pwd`, un quiz su `cd cartella ; rm *` (perché è pericoloso) e uno sulla lettura di una riga lunga, e un finale con tre comandi uniti da `&&`.
- Scheda **concatena** nel Manuale (`;`, `&&`, `||`, differenza con la pipe) e nuovi esempi in `cd`.
- **Palestra**: nuova competenza "concatena" con tre esercizi (cd + cat, mkdir + cd + pwd, cd + rm prudente).
- **Memoria**: carte "Scrivi il comando" per `cd ../..`, `cd missioni ; ls`, `cd missioni && cat benvenuto.txt`, `cd .. && ls`; le carte con `;` o `&&` compaiono solo dopo la missione che li spiega.
- **Bit, l'assistente**: un piccolo drone in basso a destra nelle missioni. Toccandolo si apre un fumetto con quattro domande pronte (Cosa devo fare? · Comandi della lezione · Parole difficili · Cosa vuol dire l'errore?) e una casella per le domande libere ("a cosa serve &&?", "cos'è la tilde?", un messaggio d'errore incollato). Risponde solo con ciò che la missione ha già spiegato, il glossario e il Manuale, con i pulsanti per aprire la scheda giusta. Non dà mai la soluzione del passo e non ripete l'obiettivo (i comandi coperti resterebbero scoperti): per quella c'è Suggerimento.
- Dopo **due errori di fila** Bit si affaccia con un fumetto e, se lo tocchi, traduce l'errore in parole semplici; se la riga usava `&&` spiega che il resto non è partito, se usava `;` avverte che è partito lo stesso.
- Si spegne in Impostazioni → Assistente.

## Aggiunto nella 1.40 (intelligenza artificiale: difendersi e lavorarci)

- **Capitolo IA · Agenti fuori controllo** (campagna Cyber security, dopo l'Analisi forense). Un agente IA guidato dal gruppo SCAV-9 svuota il portale dei residenti di Heywood. Quattro missioni:
  1. *Troppo veloce per essere umano*: cos'è un agente IA; riconoscerlo dai log per quantità (`cut | sort | uniq -c | sort -rn`), firma (user agent, falsificabile), ritmo (una richiesta al secondo) e sistematicità (schede in fila).
  2. *Esche e trappole*: honeypot (una pagina trappola in `robots.txt`) e honeytoken (una chiave finta che fa scattare l'allarme); perché gli agenti ci cascano più delle persone.
  3. *Chiudere la porta*: credential stuffing, blocco con `ufw` che non basta (l'agente torna da tre proxy, anche residenziali), disattivare l'account e MFA, rate limiting, privilegio minimo, dati in uscita con `sort -k5 -n`.
  4. *Prove e colpevoli*: prove e impronte in una riga con `&&`, attribuzione collegando indicatori condivisi (il server di raccolta già visto in altri furti), il ruolo dei fornitori di IA e delle autorità, la segnalazione; nel mondo reale CSIRT Italia, Polizia Postale e notifica al Garante entro 72 ore (GDPR).
- **Capitolo H5 · L'IA in squadra** (campagna Ethical hacking, dopo Attrezzi propri; i capitoli in arrivo scalano da H6). Le risposte dell'IA sono testi simulati, nessuna IA vera è collegata. Quattro missioni:
  1. *Cosa si può dire a un'IA*: cos'è un LLM, dove aiuta e dove mette nei guai; ripulire un prompt con `grep -v` (niente dati di pazienti, chiavi, password); chiave esposta = chiave bruciata; modelli locali.
  2. *Sbaglia con sicurezza*: allucinazioni. Un'opzione di nmap inventata (si prova, dà errore, si trova quella vera nel manuale) e una CVE inventata (verificata con `cve`).
  3. *Istruzioni nascoste*: prompt injection indiretta in una pagina MedNet (testo nascosto per le IA); i rischi della OWASP Top 10 per gli LLM; il test autorizzato di MediBot in laboratorio, che rivela le istruzioni di sistema con un token e annulla 41 appuntamenti senza conferma.
  4. *Firmato da te*: la bozza di report scritta dall'IA ha un numero sbagliato e omette proprio la porta da cui è entrato l'attacco; si verifica tutto e si scrive il report vero.
- **Palestra**: tre esercizi nuovi (l'automa nei log, i byte in uscita con `sort -k5`, ripulire una bozza prima di mandarla a un'IA).
- **Glossario**: LLM, agente IA, honeypot, honeytoken, prompt injection, allucinazione, rate limiting, proxy residenziale, user agent, attribuzione.

## Aggiunto nella 1.41 (ripasso obbligatorio, simulazioni, Manuale del Runner)

- **Verifica di fine capitolo obbligatoria.** Il capitolo successivo si apre solo dopo averla superata. Missioni già fatte, o capitoli già superati più avanti, restano aperti.
  - **Ripasso:** almeno 20 esercizi; dal secondo capitolo anche 8 sui capitoli precedenti. Ci sono domande, comandi da ricomporre e comandi da scrivere. Soglia: 80%.
  - **Simulazioni nel terminale:** il numero cresce col corso, da 3 nel primo capitolo fino a 10. Comprendono esercizi della Palestra, riparazioni e simulazioni del capitolo. Vanno risolte almeno al 70% senza suggerimenti.
  - La mappa mostra cosa manca per aprire il capitolo successivo.
- **140 domande di ripasso nuove**, cinque per capitolo, quasi tutte su scenari concreti. Hanno lunghezze bilanciate, così la risposta giusta non si riconosce dalla lunghezza.
- **Palestra:** sei esercizi nuovi (404 con `awk`, anonimizzare con `sed`, `grep` in fila con `-c`, un secondo UID 0 con `cut`, `sort -u`, `tail -n`).
- **Manuale del Runner:** una dispensa di teoria per ognuno dei 28 capitoli, scritta come un manuale che gira a Night City. Ogni dispensa ha:
  - da tre a quattro sezioni di spiegazione;
  - riquadri "Dalla strada" (esempi a Night City) e "Nel mondo reale";
  - gli errori da principiante e un elenco "Da ricordare per la verifica".
  
  Si apre dalla scheda del capitolo, dalla schermata della verifica e dal Manuale (sezione in testa all'elenco).
- **Rimosso l'assistente Bit**: non era utile.

## Aggiunto nella 1.42 (Manuale del Runner dentro la campagna, collegamenti)

- **Il Manuale del Runner entra nelle lezioni.** Ogni sezione di teoria (92 in tutto) compare, come riquadro "📖 Manuale del Runner", nella lezione della campagna che tratta lo stesso argomento. Il riquadro è aperto e si può chiudere. A scegliere la missione è una tabella fatta a mano; dentro la missione, il passo è quello con più parole in comune con la sezione. La dispensa completa resta consultabile e indica, per ogni sezione, in quale missione compare.
- **Collegamenti ipertestuali.**
  - **Voci collegate:** sotto ogni sezione, tre o quattro sezioni di altri capitoli che la completano (scelte a mano), più le schede dei comandi e i termini del glossario citati.
  - **Comandi nel testo:** nelle lezioni, nelle dispense e nelle schede del Manuale, i comandi scritti nel testo si toccano e aprono la loro scheda.
  - **Dispense:** ognuna ha un indice. I collegamenti portano direttamente alla sezione giusta, e il tasto ◂ torna indietro.

## Aggiunto nella 1.43 (roadmap · fase 1: obiettivi d'esame)

- **ROADMAP.md**: le 14 fasi per portare l'app al livello di un'app di preparazione alle certificazioni.
- **Obiettivi d'esame** (Esami → "Obiettivi d'esame"). Due certificazioni di riferimento:
  - **Security+ SY0-701**: 5 domini con i pesi ufficiali, 28 obiettivi;
  - **eJPT**: 4 aree con pesi indicativi, 14 obiettivi.
  
  Ogni obiettivo indica i capitoli che lo trattano; toccando un capitolo si apre la sua teoria.
- **Copertura e padronanza.** La copertura misura la parte del programma trattata dal corso. La padronanza si calcola dalle verifiche di fine capitolo, per obiettivo, per dominio (pesata) e in totale. Gli stati sono: da studiare, in studio, padroneggiato (dall'80%), solido (dal 90%).
- **Lacune dichiarate.** Per Security+: gestione delle modifiche e rischio dei fornitori. Per eJPT: sfruttamento con Metasploit e pivoting. Resteranno visibili finché non arriva il contenuto (fase 12).
- Ogni domanda della banca viene assegnata a un obiettivo, in base al capitolo e alle parole chiave: servirà al simulatore d'esame (fase 2).
- Avviso sui marchi: il corso è "allineato agli obiettivi pubblici", non affiliato agli enti certificatori.

## Aggiunto nella 1.44 (roadmap · fase 2: simulatore d'esame)

- **Simulazione Security+**: 90 domande in 90 minuti, distribuite secondo i pesi dei cinque domini (11/20/16/25/18). Dentro ogni dominio le domande ruotano tra gli obiettivi. Punteggio in scala da 100 a 900, soglia 750: è una stima lineare, dichiarata come tale.
- **Simulazione eJPT (teoria)**: 35 domande in 60 minuti, divise tra le quattro aree, soglia 70%.
- **Versione ridotta** per entrambe: un terzo delle domande e del tempo.
- Le domande vengono dai quiz delle missioni e dalla banca di scenari di entrambe le campagne, senza doppioni. Durante la prova non si vede l'argomento della domanda, come all'esame vero.
- **Revisione prima della consegna**, in tutti gli esami: elenco delle domande con filtri (tutte, segnate, senza risposta) e ritorno alla domanda con un tocco. La consegna definitiva chiede conferma.
- **Rapporto finale**:
  - risultato per dominio, con il peso di ciascuno;
  - obiettivi da ripassare (meno del 70% su almeno due domande), con i collegamenti alla teoria dei capitoli che li trattano.
- **Storico per dominio** salvato per ogni simulazione: servirà all'indice di prontezza (fase 3).

## Aggiunto nella 1.45 (roadmap · fase 3: indice di prontezza)

- **Indice di prontezza** per Security+ ed eJPT, in cima alla schermata "Obiettivi d'esame" e, in breve, sulla scheda di ogni simulazione.
  - **Calcolo per dominio:** 65% dalle simulazioni degli ultimi 45 giorni (le più recenti pesano di più), 35% dalle verifiche di fine capitolo.
  - **Stati:** pronto (almeno 80, con almeno 12 domande di simulazione sul dominio), quasi (65-79), non ancora (sotto 65), serve una simulazione (dati insufficienti). Senza simulazioni non dice mai "pronto".
  - **"Puoi prenotare l'esame vero"** compare solo con tutti i domini pronti e le ultime due simulazioni complete superate. Quelle ridotte non bastano.
- **Tre consigli concreti**, dal dominio più debole: l'obiettivo che va peggio, con il pulsante per la teoria del capitolo giusto, per la sua verifica o per le simulazioni.
- Le simulazioni salvano anche il risultato per obiettivo, usato nei consigli.

## Aggiunto nella 1.46 (roadmap · fase 4: domande pratiche interattive)

- **31 domande pratiche** in stile "performance-based" (`src/content/pbq.ts`), di quattro tipi:
  **ordina** (fasi dell'incidente, ordine di volatilità, regole del firewall, Kill Chain, stretta di mano TCP…),
  **abbina** (attacco e contromisura, porte, Event ID, tipi di controlli, responsabilità condivisa nel cloud…),
  **scegli le righe** (brute force riuscito, SQL injection, beaconing, UID 0 nascosto, phishing, servizi esposti…),
  **completa il comando** (grep -c, nmap -sV, chmod 600, PowerShell Where-Object, sha256sum, &&, awk).
- **Credito parziale** come agli esami veri (`src/game/pbq.ts`): coppie consecutive giuste nell'ordine,
  abbinamenti giusti, righe giuste meno quelle in più (selezionare tutto non paga).
- **Nel simulatore**: le simulazioni di certificazione iniziano con le domande pratiche (Security+ 4, eJPT 3;
  nella ridotta 2 e 1), con dominio e obiettivo; il credito entra nel punteggio in scala e nel rapporto per dominio.
  Si possono segnare e riprendere in revisione come le altre.
- **Nelle verifiche di capitolo**: fino a 2 domande pratiche del capitolo e 1 di ripasso, in più dei 20 esercizi.
- **Allenamento** dagli Esami: 6 domande pratiche sui capitoli già iniziati, con correzione subito.

## Aggiunto nella 1.47 (roadmap · fase 5: banca domande)

- **162 nuove domande a scenario** (`exam-banca-a.ts`, `exam-banca-b.ts`), almeno 10 per ogni capitolo
  (i capitoli della campagna EH e il capitolo IA ne avevano solo 5). In tutto **804 domande a scelta multipla**
  (390 nella banca + 414 nelle missioni) più 31 domande pratiche.
- **Difficoltà** (`src/game/difficulty.ts`): dichiarata nelle domande nuove (base, intermedia, avanzata),
  stimata dal testo per le altre. Nel risultato degli esami c'è il riepilogo per difficoltà e ogni
  risposta sbagliata mostra il suo livello.
- **Segnala un errore**: sotto la spiegazione delle domande (esami, verifiche, ripassi, domande pratiche)
  si apre una scheda con il motivo e una nota. Le segnalazioni restano sul dispositivo; da Opzioni →
  Segnalazioni si copiano o si condividono. Nessun invio automatico.
- **Registro delle correzioni** (`src/content/errata.ts`), consultabile da Opzioni.
- Risposte sbagliate bilanciate: in nessuna domanda nuova la giusta si riconosce perché è la più lunga.

## Aggiunto nella 1.48 (roadmap · fase 6: shell più fedele)

- **Espressioni regolari POSIX** (`src/engine/posixre.ts`) condivise da grep, sed e awk:
  - grep senza opzioni usa le BRE come su Linux: `.`, `*`, `^`, `$`, `[0-9]`, `[[:digit:]]`, e con la barra
    `\|`, `\(\)`, `\{n\}`, `\+`, `\?`. Prima il testo era letterale: `grep -c .` dava 0.
  - grep: nuove opzioni `-F` (letterale), `-P` (\d, \s), `-x` (riga intera), `-e` ripetibile, `-f FILE`.
  - sed: gruppi `\(...\)` e ripetizioni `\{n\}` senza -E; con `-E`/`-r` la sintassi estesa.
  - awk: le espressioni `/.../` sono estese (classi POSIX comprese).
- **awk**: `FS` impostabile in `BEGIN`, `OFS`, intervalli `NR==2,NR==5` e `/inizio/,/fine/`, funzioni
  `sub`, `gsub`, `match` (con `RSTART`/`RLENGTH`), `exp`, `log`, `rand`; `-v` ripetibile.
- **Messaggi d'errore come su Linux**: `Unmatched [`, `Try 'grep --help'`, `sed: -e expression #1, char 5:
  unterminated 's' command`, ciascuno con un suggerimento in italiano.
- **Aiuto didattico**: se grep non trova niente ma il testo letterale c'è (per esempio `[S]`), spiega quali
  caratteri sono speciali e come proteggerli.
- Capitolo 09: corretto il comando della lezione sulla scansione SYN (`\[S\]`), con la spiegazione.
- Manuale: schede di grep, awk e sed aggiornate con le nuove opzioni ed esempi.

## Aggiunto nella 1.49 (roadmap · fase 7: laboratori visivi)

Nuova sezione **Giochi → Laboratori visivi**, nove casi in tre strumenti:
- **Catture di rete** (`src/game/labs/pcap.ts`): tabella dei pacchetti, dettaglio dei campi, contenuto in chiaro,
  vista delle conversazioni. Filtri in stile Wireshark: `ip.addr`, `tcp.port`, `tcp.flags.syn`,
  `http.request.method`, `dns.qry.name`, `frame.len`…, con `&& || !`, `and/or/not`, `contains`, `matches`
  e parentesi; errori spiegati in italiano. Casi: scansione SYN, credenziali in chiaro su HTTP,
  malware che chiama casa a ritmo fisso e tunnel DNS.
- **Console SIEM** (`src/game/labs/siem.ts`): ricerca per campi e a pipe con `stats count/sum/avg/max/dc by`,
  `sort`, `head`, `where`, `table`, `dedup`, `timechart span=`. Grafici SVG a colonne nel tempo e a barre.
  Casi: forza bruta sulla VPN riuscita, scansione del sito con backup scaricato, esfiltrazione notturna.
- **Costruttore di reti** (`src/game/labs/netlab.ts`): zone (Internet, DMZ, uffici, server, gestione),
  regole del firewall in ordine con la prima che corrisponde, blocco di default, requisiti verificati
  in diretta (✓/✗, non solo colore), regole "in ombra" segnalate, matrice di cosa raggiunge cosa.
  Casi: DMZ della clinica, regole giuste nell'ordine sbagliato, contenimento di un ransomware.
- Catture e log sono generati a ogni partita; le domande hanno suggerimento, soluzione dopo due tentativi
  e spiegazione. I record restano nel salvataggio.

## Aggiunto nella 1.50 (roadmap · fase 8: nuovi giochi)

- **Caccia alle flag a tempo**: 20 minuti, sfide nel terminale sui capitoli completati: 4 facili (100 punti),
  3 medie (200), 3 difficili (300). Un suggerimento dimezza i punti. Record in punti.
- **Incidente in diretta** (`src/game/incident.ts`): gli allarmi arrivano mentre il tempo scorre (velocità a scelta,
  anche a turni). Due scenari: ransomware in corsia (isolare invece di spegnere, bloccare SMB, disattivare
  l'account amministrativo rubato, conservare le prove, avvisare il DPO, ripristinare solo dopo il contenimento)
  e casella di posta rubata (revocare le sessioni invece di bloccare l'IP, togliere i protocolli senza MFA,
  la regola di inoltro, la frode sull'IBAN). Voto, danno e spiegazione di ogni scelta, anche di quelle sbagliate
  (pagare il riscatto, formattare, cancellare l'account).
- **Red contro Blue** (`src/game/redblue.ts`): prima si sceglie come attaccare un laboratorio autorizzato
  (ricognizione veloce o lenta; forza bruta, password spray o credenziali rubate; uscita dei dati di notte,
  a gocce o nel DNS), poi si indaga sulle proprie tracce in una console SIEM con dati generati.
  Il resoconto mostra la traccia di ogni tecnica e la ricerca che la scopre (count, dc, destinazioni usate da uno solo).
- **Sfida della settimana** (`src/game/weekly.ts`): una cattura, un caso SIEM e un incidente con lo stesso seme
  per tutti nella settimana ISO; punteggio fino a 80 e record per settimana.

## Aggiunto nella 1.51 (roadmap · fase 9: grafica e suono)

- **Mappa di Night City**: sopra i capitoli, la campagna è una linea di metropolitana attraverso quartieri
  inventati; ogni fermata è un capitolo (✓ completato, ▶ in corso, 🔒 chiuso: forma e testo, non solo colore).
  Toccando una fermata si va al capitolo.
- **Schemi animati nella teoria** (`src/ui/diagrams.ts`): diagrammi di sequenza che si costruiscono passo
  per passo con una didascalia: stretta di mano TCP, ARP e uomo nel mezzo, richiesta/risposta/sessione HTTP,
  risoluzione DNS, catena di custodia, impronta hash. Compaiono nelle sezioni del Manuale del Runner
  (dentro le lezioni e nelle dispense). Con il movimento ridotto i passi compaiono senza animazione.
- **Ritratti dei personaggi** (`src/ui/portraits.ts`) accanto a ogni battuta: Nyx, Rook, Mama, Luca, Vex, Juno,
  l'avv. Sato. Illustrazioni vettoriali originali.
- **Suoni discreti** (`src/ui/sound.ts`), sintetizzati senza file audio e spenti di serie (Opzioni → Suoni):
  risposta giusta o sbagliata, passo e missione completati, allarmi dell'incidente in diretta.
- **Temi del terminale**: due nuovi temi gratuiti nel negozio, Alto contrasto e Carta (fondo chiaro).
- Corretto: il glossario non entra più nei disegni SVG (cancellava parole come "Client" negli schemi).

## Aggiunto nella 1.52 (roadmap · fase 10: accessibilità)

- **Opzioni → Accessibilità**:
  - *Alto contrasto*: testo bianco pieno, bordi marcati, nessun bagliore, collegamenti sottolineati.
  - *Riduci il movimento*: spegne animazioni, scorrimenti morbidi e pulsazioni anche se il sistema non lo chiede
    (gli schemi animati mostrano subito tutti i passi).
  - *Testo più leggibile*: più spazio tra lettere, parole e righe; niente titoletti tutti in maiuscolo.
  - La dimensione del testo resta regolabile dall'80% al 160%; il terminale ha i temi gratuiti Alto contrasto e Carta.
- **Lettori di schermo**: ogni schermata ha un titolo di primo livello e titoli di sezione in ordine; focus
  visibile su tutti i controlli; etichette su grafici, mappa della città e schemi; messaggi e registri annunciati.
- **Controllo automatico** con axe-core su 13 schermate (titolo, mappa, missione, giochi, laboratori, esami,
  memoria, opzioni, incidente, Red contro Blue), anche con alto contrasto attivo: nessuna violazione.

## Aggiunto nella 1.53 (roadmap · fase 11: negozio e collezione)

- **Collezione** (`src/game/collection.ts`, Negozio → Collezione): 34 oggetti di Night City, uno per ogni
  capitolo e sei per i giochi (CTF, incidente con voto A, Red contro Blue, tutti i laboratori, tre sfide della
  settimana, un esame superato). Non si comprano: si guadagnano. Ognuno ha una breve storia che lega il mondo
  del gioco a un'idea del mestiere. Un avviso segnala gli oggetti nuovi.
- **Aspetto** (solo estetica): cornice del nome nella mappa (tubo al neon, circuito stampato, placca d'ottone, glitch)
  e colore del prompt (rosa, oro, ciano, lime).
- **Reparto Laboratori**: un caso extra di cattura, *Il finto router* (ARP spoofing sulla Wi-Fi del bar), e la
  *modalità esperta* per catture e SIEM: niente filtri pronti, ricerca di partenza o suggerimenti, soluzione solo
  dopo tre tentativi, record a parte. Niente punti né risposte in vendita.
- Le schede del negozio vanno a capo sui telefoni stretti.

## Aggiunto nella 1.54 (roadmap · fase 12: contenuti mancanti)

| Area | Cosa |
|---|---|
| Capitolo **WL · Onde e oggetti** | Wi-Fi (SSID/BSSID, WEP/WPA2/WPA3, PSK/SAE/Enterprise), evil twin e disconnessioni falsificate (PMF, WIDS), rete ospiti isolata; IoT (password di fabbrica, firmware fuori supporto, segmentazione); telefoni (permessi delle app, sideloading, root, MDM, BYOD). 4 missioni, 14 compiti. |
| Capitolo **DS · Codice pulito** | Segreti nel codice e nella storia dei commit, `.gitignore`, gestore dei segreti; pipeline CI/CD (token nel registro, `curl \| bash`, `:latest`, minimo privilegio); SBOM e dipendenze indirette con una CVE critica; revisione di una modifica (SQL injection reintrodotta, `eval`), SAST/DAST/SCA, STRIDE. 4 missioni, 13 compiti. |
| Capitolo **GV · Le regole del gioco** | Politiche/standard/procedure, registro dei rischi con punteggi e responsabili; gestione delle modifiche (CAB, rollback, modifica senza ticket sul gateway SCADA); fornitori (due diligence, diritto di audit, tempi di notifica); BIA, RTO/RPO, prove di ripristino; NIS2 (24 ore, 72 ore, un mese; D.Lgs. 138/2024). 4 missioni, 10 compiti. |
| Manuale del Runner | Dispense dei tre capitoli (4 sezioni ciascuna, inserite nelle lezioni, con voci collegate). |
| Inglese tecnico | Sei parole per ognuno dei 31 capitoli, con significato e frase d'esempio come nella documentazione: in fondo a ogni dispensa e come 186 domande di vocabolario nella banca. |
| Banca e domande pratiche | 36 domande a scenario sui capitoli nuovi; 4 domande pratiche (abbina, seleziona le righe, ordina). |
| Obiettivi d'esame | Security+ ora coperta per intero: 1.3 (gestione delle modifiche) e 5.3 (fornitori) non sono più lacune; IoT, wireless, mobile e sviluppo sicuro rafforzano 2.2, 2.3, 3.1, 3.4, 4.1. |
| Glossario | 41 termini nuovi (SSID, evil twin, PMF, IoT, MDM, SBOM, CI/CD, SAST, STRIDE, RTO, RPO, CAB, ...). |
| Collezione | Tre oggetti nuovi, uno per capitolo. |

I tre capitoli stanno nella campagna Cyber dopo "Agenti fuori controllo" e prima di "Una settimana da junior".
Chi è già più avanti nel corso li trova aperti; gli altri li incontrano in ordine, con la loro verifica.

## Aggiunto nella 1.55 (roadmap · fase 13: qualità)

| Controllo | Cosa fa | Come si lancia |
|---|---|---|
| Partita automatica nel browser | Gioca tutte le missioni dall'interfaccia su uno schermo da telefono (lezioni, quiz, comandi, editor), con le verifiche di fine capitolo superate. Segnala errori della pagina, passi che non si completano, missioni non registrate, elementi che escono dallo schermo. | `npm run playtest` (o `npm run playtest -- chWL,ch01-m3`) |
| Controllo dei contenuti | Ogni sigla tecnica nelle lezioni, nelle domande e nel Manuale ha una voce nel glossario; ogni comando che il corso fa scrivere ha la sua scheda; nessuna frase supera le 40 parole. | parte dei test (`npm test`, `tests/contenuti.test.ts`) |
| Accessibilità automatica | axe-core (regole WCAG) su 13 schermate, con le impostazioni normali e con alto contrasto, testo leggibile e niente animazioni. | `npm run a11y` |

Cosa hanno trovato e corretto:
- 52 sigle senza voce nel glossario (CSRF, SSO, TLP, SOAR, XDR, ZTNA, RADIUS, WPS, RTO...): ora ce l'hanno tutte;
- due frasi di oltre 40 parole nel capitolo 07, divise;
- il Manuale aperto sopra la mappa non era annunciato come finestra (ora è un dialogo con il suo nome) e aveva due menu di navigazione senza etichetta.

Prima partita automatica completa: 134 missioni giocate dall'interfaccia, nessun problema.

## Aggiunto nella 1.56 (roadmap · fase 14: attestato e statistiche)

| Funzione | Cosa fa |
|---|---|
| Attestato di completamento | Esami → Attestato. Arriva quando ogni capitolo di una campagna ha le missioni finite e la verifica superata. Riporta nome, percorso, capitoli, media delle verifiche, simulazione d'esame superata e data. Data e media restano quelle del primo rilascio, anche dopo la sincronizzazione. Si copia, si condivide o si stampa (la stampa mostra solo l'attestato, su fondo bianco). Finché manca qualcosa, la pagina mostra la barra di avanzamento e i capitoli da chiudere. |
| Codice di verifica | `NC-XXXX-…`: contiene i dati dell'attestato più un controllo. "Verifica un codice" lo decodifica e mostra a chi appartiene; una lettera cambiata lo rende non valido. Accetta minuscole, spazi e la O al posto dello zero. La pagina spiega che non è una firma digitale (l'app non ha server). |
| Statistiche di studio | Esami → Le tue statistiche, o Impostazioni. Spente di serie. Contano errori e suggerimenti per esercizio e le domande sbagliate in missioni, verifiche, ripassi ed esami. Mostrano i dieci punti dove ti blocchi (con link alla missione) e le dieci domande sbagliate più spesso. |
| Privacy | Stanno in una chiave a parte del dispositivo: non entrano nel backup né nella sincronizzazione, non contengono il nome né i comandi scritti. Spegnerle le cancella. Un riepilogo anonimo (solo conteggi) si può copiare a mano per chi tiene un corso; l'app non invia nulla. |

Le soluzioni delle missioni sono passate da `tests/walkthrough.test.ts` a `tests/solutions.ts`, condivise tra test e partita automatica.

## Aggiunto nella 1.57 (revisione: perché si fa ogni compito)

- **Briefing in ogni compito** (442, tutte le campagne): un riquadro "🎯 Perché lo fai e cosa cercare", aperto finché il compito non è risolto, con tre parti:
  - *Perché lo fai*: a cosa serve quel comando in un lavoro vero;
  - *Cosa guardare*: come leggere l'output, senza dare la risposta;
  - *Cosa deve insospettirti*: i segnali di intrusione o di errore di configurazione da riconoscere (quando ci sono).
- **Lezione H1 "Una catena di montaggio"**: un paragrafo di Vex su cosa si cerca in un registro (chi, quanto, cosa, con che esito, quando).
- **Test**: ogni compito di ogni capitolo deve avere il briefing; il briefing non deve contenere la risposta e non deve essere una frase di circostanza.

## Aggiunto nella 1.58 (le spiegazioni stanno nelle lezioni)

- **La spiegazione degli esercizi è nella lezione che li precede.** Ogni lezione finisce con "Prima dell'esercizio" (o "Prima dei prossimi N esercizi"): per ogni esercizio che segue, fino alla lezione successiva, perché lo fai, cosa guardare nel risultato e cosa deve insospettirti. L'esercizio contiene solo la consegna e l'obiettivo.
- **Il Manuale del Runner nelle lezioni non è più un riquadro da aprire**: è una sezione normale della lezione. La dispensa completa resta consultabile dal capitolo, dalla verifica e dal Manuale.
- **Due lezioni nuove** all'inizio delle missioni che cominciavano con un esercizio: "Che cos'è un audit dei permessi" (03 · Chiavi e serrature) e "Quello che il sito dice senza volerlo" (07 · Quello che il sito racconta). I progressi salvati restano sullo stesso esercizio.
- **Test**: ogni esercizio deve essere spiegato nella lezione che lo precede.

## Aggiunto nella 1.59 (lezioni a piccoli pezzi e metodo di studio)

Basato sulla ricerca sull'apprendimento: Dunlosky e colleghi (2013) su ripasso attivo e ripetizione distanziata, il principio di segmentazione di Mayer, gli esempi svolti di Sweller, le analogie e il pretesting.

- **Lezioni spezzate.** Le lezioni più lunghe di circa 370 parole sono divise in due parti, "(1/2)" e "(2/2)", in un punto dove cambia argomento. Le lezioni sono passate da 433 a 668; la più lunga è passata da circa 1000 a circa 490 parole.
- **"Cosa farai".** Quando la lezione prima di un esercizio è già piena, la spiegazione dell'esercizio (perché lo fai, cosa guardare, cosa deve insospettirti) ha una sua piccola lezione subito prima. Ogni lezione spiega al massimo un esercizio.
- **🔦 In parole povere.** Ognuno dei 72 comandi spiegati ha un'immagine della vita di tutti i giorni (`grep` è l'evidenziatore, `|` è la catena di montaggio, `chmod` è il mazzo di chiavi).
- **🤔 Pensaci, poi tocca.** Alcune risposte sono nascoste finché non provi a darle tu: a cosa serve l'esercizio, cosa ti farebbe sospettare un attacco, e alla fine di ogni comando "dillo con parole tue". La frase da ricordare compare solo lì.
- **Come si studia in questo gioco.** Una lezione all'inizio della prima missione di ogni campagna spiega il metodo: provare a ricordare invece di rileggere, piccoli pezzi seguiti da pratica, immagini, chiedersi "perché?", spiegare a voce alta, ripasso distanziato con Memoria, verifiche che mescolano argomenti vecchi e nuovi.
- **Progressi salvati.** Chi era a metà di una missione riprende dallo stesso esercizio.
- **Test**: ogni esercizio con spiegazione ha subito prima la sua lezione; meno del 3% delle lezioni supera la lunghezza massima; ogni comando ha la sua immagine.

## Aggiunto nella 1.60 (analogie anche per i concetti)

- **🔦 In parole povere per 179 concetti**, oltre ai 72 comandi: dal sistema operativo al kernel, da porte, DNS e TCP a hash, cifratura, chiave pubblica e privata, fino a phishing, SQL injection, SIEM, catena di custodia e prompt injection. Ogni concetto ha un'immagine della vita di tutti i giorni (il DNS è la rubrica telefonica, l'hash è un'impronta digitale, il minimo privilegio è dare all'idraulico solo la chiave del bagno).
- **Nella lezione giusta**: in ogni campagna l'immagine compare una volta sola, subito dopo il paragrafo della prima lezione che nomina il concetto, con il nome del concetto nel titolo del riquadro. Al massimo due per lezione; mai dentro gli avvisi, i blocchi di codice o tra una frase con i due punti e quello che introduce. Le parole con più significati (porta, rete, dominio, percorso) si riconoscono solo nel senso tecnico.
- **Nel glossario**: la finestrella che si apre toccando una parola, e la pagina del glossario nel Manuale, mostrano la definizione e sotto l'immagine.
- **I passi delle missioni non cambiano**: si aggiunge solo testo, quindi i progressi salvati restano dove sono.
- **Test**: ogni analogia è legata a un termine del glossario, compare una volta per campagna e mai dentro il codice; la campagna principale ne tocca più dell'85%.

## Aggiunto nella 1.61 (interfaccia ridisegnata)

- **Un'identità sola**: fondo grafite freddo al posto del nero con quattro neon. Il giallo indica solo azione e avanzamento (pulsanti principali, barre di progresso), il ciano informazioni e collegamenti, il rosa la voce di Nyx, il viola la campagna Ethical hacking e i quiz. Niente più bagliori, linea di scansione a ogni cambio di schermata e logo che sfarfalla.
- **Caratteri nuovi**: IBM Plex Sans per il testo, IBM Plex Mono per codice e terminale, Chakra Petch per i titoli. Etichette in maiuscolo/minuscolo normale, senza le barre `//`; icone a linea al posto delle emoji nei menu.
- **Navigazione in cinque sezioni**: Missioni, Studio, Pratica, Esami e Profilo, in una barra in basso sul telefono e in una colonna a sinistra sul computer. Studio raccoglie Manuale, Memoria, Competenze, Palestra e Codex; Pratica Terminale libero, Operazioni, Giochi, Incarichi e laboratori; Profilo la scheda del runner, Percorso, Orientamento, Carriera, Negozio e Opzioni. Prima la mappa si apriva con tredici pulsanti tutti uguali.
- **Mappa con una gerarchia chiara**: in alto grado ed esperienza, poi il percorso, poi una sola scheda grande con la prossima cosa da fare (missione o verifica di capitolo), poi Memoria e Incarichi, il consiglio del giorno e i capitoli. Sul computer la mappa si divide in due colonne: a sinistra cosa fare adesso, a destra i capitoli.
- **Componenti uniformi**: pulsanti, schede, lezioni, obiettivi, domande, Manuale, dispense, esami, negozio e impostazioni usano gli stessi colori, raggi, spaziature e la stessa scala di caratteri. L'angolo tagliato in alto a destra è riservato alle azioni principali.
- **Notifiche in basso** che non coprono più l'intestazione e lasciano passare i tocchi.
- **Accessibilità**: il controllo automatico non trova violazioni né con le impostazioni normali né con alto contrasto, testo leggibile e movimento ridotto. Con alto contrasto i pulsanti gialli tornano visibili (prima perdevano lo sfondo).
- **Tutte le funzioni restano**: cambia solo l'aspetto e dove si trovano le voci; progressi e salvataggi non cambiano.

## Aggiunto nella 1.62 (campagna Supporto IT Windows, capitolo W1)

- **Terza campagna, "Supporto IT Windows"**: sei un tecnico alle prime armi all'Officina Lumen, con Teo (capotecnico) e Ilse (sistemista). Si sceglie dalla schermata dei percorsi come le altre due e ha la sua linea sulla mappa della città. È allineata a CompTIA A+ Core 2 (220-1202): allineata, non affiliata.
- **Un PC Windows simulato**: le missioni si aprono su un PC del cliente in assistenza remota, con il prompt dei comandi (`C:\Users\...>`). Comandi: `dir`, `cd`, `tree /f`, `type`, `copy`, `ver`, `whoami`, `hostname`, `systeminfo`, `ipconfig`, `tasklist`, `taskkill`, `shutdown`. Le finestre di Windows (`winver`, Gestione attività, Gestione computer, Pannello di controllo, Informazioni di sistema) si aprono come finestre di testo nel terminale.
- **Capitolo W1 · Il banco del tecnico**, quattro missioni: riconoscere edizione e versione di Windows e le console di amministrazione; muoversi tra cartelle e file dal prompt; leggere la scheda di un PC (RAM, rete, giorni di accensione) per capire perché è lento; chiudere un programma bloccato e togliere un programma inutile dall'avvio.
- **Come gli altri capitoli**: lezioni con "Prima dell'esercizio", dispensa del Manuale del Runner con voci collegate, analogie, 20 domande nella banca, sei parole di inglese tecnico, glossario, schede del Manuale per i comandi Windows, oggetto da collezione e verifica di fine capitolo con simulazioni sul PC di un cliente sempre diverso.
- **Esame simulato A+**: nella sezione Esami c'è la terza simulazione, 90 domande in 90 minuti, con la copertura degli obiettivi. Tre obiettivi sono ancora scoperti (installare e aggiornare Windows, strumenti di macOS, ambiente e smaltimento): arrivano con i prossimi capitoli.
- **Prossimi capitoli**: W2 PowerShell da zero, W3 Utenti, gruppi e permessi, W4 La rete vista dal supporto, W5 Quando il PC non va, W6 Manutenzione, W7 Active Directory per l'help desk, W8 Windows Server e automazione, W9 Una settimana al supporto.

## Aggiunto nella 1.70.1

- **Spiegazioni degli esercizi più chiare**: nella lezione che precede un esercizio, la scheda dice quale esercizio è ("Esercizio 3 di 6") e, in un riquadro "Cosa ti chiederà", il suo obiettivo. La domanda "Perché lo fai" cita l'obiettivo per esteso ("Secondo te, perché in un lavoro vero serve fare questo: «Mostra il ticket 4101 intero»?"), e quella su cosa deve insospettire nomina l'esercizio, invece di parlare di "questo esercizio" senza dire quale.

## Aggiunto nella 1.70 (capitolo W9 · Una settimana al supporto)

- **Il finale della campagna Supporto IT Windows**: cinque giorni, dal 18 al 22 dicembre 2045, alla coda dell'help desk dell'Officina Lumen, con LumenDesk, il modulo PowerShell dei ticket (`Get-Ticket`, `Set-Ticket`, `Send-TicketReply`, `Add-TicketNote`, `Move-Ticket`, `Close-Ticket`, `Search-KB`, `Get-KBArticle`, `New-KBArticle`). La priorità non si sceglie: si calcola da impatto e urgenza. Le risposte all'utente vengono controllate (parole tecniche, un tempo, tono da rimprovero) e le chiusure vaghe vengono rifiutate.
  - **Lunedì: la coda**: cinque ticket del fine settimana, incidente o richiesta, impatto e urgenza da P1 a P4, i tempi dello SLA (prima risposta e risoluzione), `Get-Ticket | Sort-Object DueMin` per trovare il P2 già scaduto, la presa in carico.
  - **Martedì: le persone**: Aldo Marchi scrive in maiuscolo per la terza volta. La sua storia con `-Caller`, la chiusura vaga di chi c'era prima, una prima risposta senza gergo con un orario, le domande aperte e chiuse, la riservatezza, la nota di lavoro con i fatti, il ticket di cinque parole messo in attesa dopo le domande giuste.
  - **Mercoledì: scrivere perché resti**: l'errore 1398 già risolto nella base di conoscenza (`Search-KB`), la chiusura con causa, soluzione e verifica, i ticket risolti raggruppati per categoria per trovare il problema che si ripete, un articolo nuovo sulle stampe, la gestione delle modifiche.
  - **Giovedì: passare la palla**: i livelli del supporto e l'escalation. Un allarme notturno su tre account va alla sicurezza senza sbloccare niente, un portatile in garanzia al fornitore con numero di serie e dati salvati, e un Mac: Finder, Impostazioni di Sistema, Spotlight, Monitoraggio Attività, Utility Disco, Time Machine, FileVault, Portachiavi.
  - **Venerdì: il turno**: da soli sul server di Logistica Dama. Un account sbloccato dopo averne capito la causa, lo Spooler riavviato da remoto, un "no gentile" a una richiesta di permessi senza approvazione, un alias DNS, e il conto di fine turno.
- **Come gli altri capitoli**: dispensa del Manuale del Runner in cinque sezioni con voci collegate, 25 domande nella banca, sei parole di inglese tecnico, nuovi termini nel glossario con le analogie (richiesta di servizio, prima risposta, base di conoscenza, gestione dei problemi, ITIL, nota di lavoro, domanda aperta, numero di serie, macOS e i suoi strumenti), la cuffia del turno nella collezione, e sette tipi di simulazione per la verifica di fine capitolo (priorità, scadenze, risposte, chiusure, problemi ricorrenti, base di conoscenza, escalation).
- **Esame A+**: il capitolo copre gli strumenti di macOS (finora l'unico obiettivo del primo esame senza capitolo), la documentazione e i ticket, la gestione delle modifiche, la privacy, la comunicazione e la professionalità.
- **Correzione**: gli obiettivi del capitolo W8 erano stati collegati per sbaglio all'esame Security+ invece che all'A+. Ora sono sotto l'A+ (strumenti di Windows, sicurezza, malware, sintomi di un PC compromesso, scripting, accesso remoto).

## Aggiunto nella 1.69 (capitolo W8 · Windows Server e automazione)

- **Sei missioni** sul server di Logistica Dama (SRV01, dominio `dama.local`), con l'account amministrativo separato `adm.lumen`:
  - **Il server dell'ufficio**: cos'è un server e quali ruoli ha (`Get-WindowsFeature`). Il lunedì tre PC prendono un 169.254: `Get-DhcpServerv4ScopeStatistics` mostra l'ambito pieno, `Get-DhcpServerv4Lease` che 31 indirizzi su 50 sono di telefoni dei corrieri con prestiti di otto giorni. `Set-DhcpServerv4Scope` allarga l'ambito senza toccare gli indirizzi fissi e accorcia il prestito a un giorno.
  - **Il DNS dell'ufficio**: zone e record (`Get-DnsServerZone`, `Get-DnsServerResourceRecord`). Il nome "stampante" punta ancora all'apparecchio vecchio: si toglie il record (`Remove-DnsServerResourceRecord -Force`), si aggiunge il nuovo (`Add-DnsServerResourceRecordA`), si prova dal PC. Poi un alias CNAME per il gestionale, i record SRV che i PC usano per trovare il dominio, il round robin di due record con lo stesso nome e il DNS giusto per i PC del dominio.
  - **Dieci account da un CSV**: `Get-Content` e `Import-Csv -Delimiter ';'`, il controllo dei dati prima dello script (una riga senza reparto, un nome utente che esiste già), `ForEach-Object` con `New-ADUser`, la prova generale con `-WhatIf`, poi l'esecuzione vera, il conteggio e la lettura dell'errore rosso.
  - **Lo script del forum**: il titolare ha lanciato "ottimizza-server.ps1". Leggerlo riga per riga, poi rimettere in ordine Microsoft Defender: `Get-MpComputerStatus`, protezione in tempo reale riaccesa, esclusione sospetta tolta, `Update-MpSignature`, `Start-MpScan`, `Get-MpThreat` e `Remove-MpThreat`.
  - **Le tracce e il backup**: l'attività pianificata "Windows Update Helper" che fa ripartire il malware, eliminata con `schtasks /delete`. I criteri di esecuzione ambito per ambito (`Get-ExecutionPolicy -List`), RemoteSigned di nuovo su LocalMachine, lo script del backup bloccato dal Mark of the Web, letto e sbloccato con `Unblock-File`.
  - **Di notte e da lontano**: l'attività "Backup notte" con `schtasks /create ... /ru SYSTEM`, provata con `Start-ScheduledTask` e controllata con `Get-ScheduledTaskInfo` (LastTaskResult). Il minimo privilegio: Domain Admins ripulito, il vecchio tecnico esterno disattivato. LAPS con `Get-LapsADPassword`, e la stampante del magazzino ripartita da remoto con `Invoke-Command`.
- **Un Windows Server simulato**: ruoli, DHCP con ambiti, prestiti e dispositivi in attesa, DNS con zone e record, criteri di esecuzione e file scaricati, attività pianificate, Microsoft Defender, LAPS e PC raggiungibili da remoto. In PowerShell arrivano anche `ForEach-Object` (con `$_` e `$($_.Colonna)`), `Import-Csv`, `New-ADUser` con `-WhatIf`, gli script `.ps1` e `schtasks` sul prompt. Schede nuove nel Manuale per `schtasks` e per i comandi del server.
- **Come gli altri capitoli**: dispensa del Manuale del Runner in sei sezioni con voci collegate, 23 domande nella banca, sei parole di inglese tecnico, nuovi termini nel glossario con le analogie (Windows Server, ruolo, ambito e prestito DHCP, record e zona DNS, round robin, Mark of the Web, attività pianificata, Microsoft Defender, esclusione, Domain Admins, account amministrativo separato, SOA, AD DS e altri), il cassetto del server nella collezione, e sei tipi di simulazione per la verifica di fine capitolo (ambito DHCP, record DNS vecchi, CSV da controllare, Defender manomesso, attività pianificate sospette, Domain Admins).
- **Esame A+**: il capitolo copre gli obiettivi su strumenti e comandi di Windows, rete, sicurezza (Defender, minimo privilegio, LAPS), sintomi di un PC compromesso, scripting e accesso remoto.
- **Correzioni**: due simulazioni del capitolo W7 ("Quanti bloccati", "Gli account fermi") ora suggeriscono `Measure-Object` per contare, invece di contare le righe a mano.

## Aggiunto nella 1.68 (capitolo W7 · Active Directory per l'help desk)

- **Quattro missioni** nel dominio `orsa.local` delle Assicurazioni Orsa:
  - **Benvenuti nel dominio** (PC-ORSA-12, prompt): gruppo di lavoro e dominio, `whoami /upn` e `/groups`, `nltest /dsgetdc:` per trovare il controller di dominio, `net user /domain`. L'unità P: non si collega con l'errore 1398: l'orologio del PC è indietro di più di nove minuti e Kerberos rifiuta i biglietti. `w32tm /stripchart` misura la differenza, `w32tm /config /syncfromflags:domhier` e `/resync` la correggono, `klist` mostra i biglietti.
  - **L'account bloccato** (postazione dell'help desk, PowerShell): `Search-ADAccount -LockedOut`, la soglia di blocco con `Get-ADDefaultDomainPasswordPolicy`, l'evento 4740 sul controller di dominio con `Get-WinEvent -ComputerName` per scoprire da dove arrivano i tentativi (un telefono con la vecchia password), `Unlock-ADAccount`. Tre account bloccati nello stesso minuto dallo stesso PC non sono una coincidenza: è un tentativo di password spraying, e si passa il caso alla sicurezza.
  - **Chi chiama davvero** (stessa postazione): la telefonata del "direttore" che vuole una password subito, la verifica dell'identità prima del reset, `Set-ADAccountPassword -Reset` con il cambio obbligatorio al primo accesso, l'account di servizio che non si tocca, il dipendente uscito disattivato e spostato nell'OU dei disattivati, gli account inattivi trovati con `Search-ADAccount -AccountInactive`.
  - **I criteri di gruppo** (PC-ORSA-21, PowerShell): `gpresult /r` per vedere quali GPO arrivano, il PC rimasto nel contenitore predefinito Computers spostato con `Move-ADObject` nell'OU giusta, il gruppo mancante aggiunto con `Add-ADGroupMember`, `gpupdate /force` e il nuovo accesso che aggiorna il token.
- **Un dominio simulato**: utenti, gruppi annidati, computer, OU, GPO collegate con filtro di sicurezza, criteri delle password, eventi del controller di dominio, biglietti Kerberos e differenza di orario. Sul prompt `gpresult`, `gpupdate`, `nltest`, `w32tm`, `klist`, `logoff` e `net user`, `net group` e `net accounts` con `/domain`. In PowerShell gli strumenti RSAT: `Get-ADUser`, `Search-ADAccount`, `Unlock-ADAccount`, `Set-ADAccountPassword`, `Set-ADUser`, `Disable-` e `Enable-ADAccount`, `Get-ADGroup`, `Get-ADGroupMember`, `Add-` e `Remove-ADGroupMember`, `Get-ADPrincipalGroupMembership`, `Get-ADComputer`, `Move-ADObject`, `Get-ADDomain`, `Get-ADOrganizationalUnit`, `Get-GPO`, `Get-GPInheritance`. L'help desk ha solo i permessi che gli sono stati delegati: se prova a toccare un account amministrativo, il dominio rifiuta l'operazione con "Insufficient access rights". Schede nuove nel Manuale per `gpresult`, `gpupdate`, `nltest`, `w32tm`, `klist` e `logoff`.
- **Come gli altri capitoli**: dispensa del Manuale del Runner con voci collegate, 20 domande nella banca, sei parole di inglese tecnico, nuovi termini nel glossario (DistinguishedName, SamAccountName, blocco dell'account, token di accesso, delega, filtro di sicurezza, contenitore predefinito, Criteri di gruppo, RSAT, KDC e altri), il badge di Orsa nella collezione, e sei tipi di simulazione per la verifica di fine capitolo.
- **Esame A+**: il capitolo copre gli obiettivi su strumenti di Windows, impostazioni di rete e dominio, sicurezza degli account, ingegneria sociale e procedure di supporto.

## Aggiunto nella 1.67 (capitolo W6 · Manutenzione)

- **Quattro missioni** sulla manutenzione che evita le emergenze:
  - **Gli aggiornamenti** (Studio Marchi, PowerShell): Windows Update fermo con l'errore 0x80070422 perché qualcuno ha disattivato il servizio seguendo una guida di "trucchi", `Get-HotFix` per vedere da quanto il PC non si aggiorna, il servizio `wuauserv` rimesso in automatico, gli aggiornamenti installati e il riavvio che li completa.
  - **Verso Windows 11** (Officina Corti, PowerShell): i requisiti (TPM 2.0, UEFI, Secure Boot), `Get-Tpm`, `Confirm-SecureBootUEFI` che risponde con un errore in modalità BIOS, `Get-Disk` e lo stile di partizione MBR, `mbr2gpt /validate` e `/convert /allowFullOS`, il riavvio nel firmware con `shutdown /r /fw /t 0`.
  - **Le app e lo spazio** (Negozio Bruni, PowerShell): `winget list` e `winget upgrade`, un programma potenzialmente indesiderato rimosso con `winget uninstall`, il disco quasi pieno liberato con `cleanmgr /verylowdisk`, `Get-Volume` e `Get-PhysicalDisk`, `Optimize-Volume` con `-ReTrim` sull'SSD e `-Defrag` sull'HDD.
  - **Backup e BitLocker** (Studio Greco, prompt): la regola 3-2-1, `robocopy` con `/E` e la prova con `/L`, `manage-bde -status`, la cifratura con `-on C: -RecoveryPassword` e la chiave di ripristino annotata fuori dal PC con `-protectors -get`.
- **Nuovi comandi sul PC Windows**: `winget`, `cleanmgr`, `robocopy`, `manage-bde`, `mbr2gpt`, `start`, la finestra `tpm.msc` e Windows Update (`start ms-settings:windowsupdate`); `shutdown /fw`. In PowerShell `Get-HotFix`, `Restart-Computer`, `Get-Tpm`, `Confirm-SecureBootUEFI`, `Get-Disk`, `Get-PhysicalDisk`, `Get-Volume` e `Optimize-Volume`. Il riavvio simulato completa gli aggiornamenti e la cifratura. Schede nuove nel Manuale per `winget`, `cleanmgr`, `robocopy`, `manage-bde`, `mbr2gpt` e `start`.
- **Come gli altri capitoli**: dispensa del Manuale del Runner con voci collegate, 20 domande nella banca, sei parole di inglese tecnico, nuovi termini nel glossario (UEFI, Secure Boot, MBR e GPT, TRIM, regola 3-2-1, BitLocker, chiave di ripristino, RAEE e altri), il disco nella cassaforte nella collezione, e sei tipi di simulazione per la verifica di fine capitolo.
- **Esame A+**: il capitolo copre gli obiettivi su installazione e aggiornamento di Windows, strumenti di manutenzione, backup, cifratura e smaltimento.

## Aggiunto nella 1.66 (capitolo W5 · Quando il PC non va)

- **Quattro missioni** con il metodo in sei passi del supporto (identificare, ipotesi, verifica, piano, controllo, documentazione):
  - **La schermata blu** (Ferramenta Ferri, PowerShell): codice di arresto e file colpevole, Monitoraggio affidabilità (`perfmon /rel`), `Get-WinEvent` con `-FilterHashtable` per Id, livello e fonte, `| Format-List` per leggere i messaggi interi. Kernel-Power 41 è il sintomo, il 1001 accanto porta il codice, il 19 di Windows Update dice cosa è cambiato.
  - **Il driver nuovo** (ancora la ferramenta): Gestione dispositivi e il triangolo giallo, `Get-PnpDevice -Status Error`, Ripristina driver, i punti di ripristino con `Get-ComputerRestorePoint`, `Checkpoint-Computer` prima di toccare e `Restore-Computer`.
  - **File di sistema e disco** (Tabaccheria Neri, prompt): `sfc /scannow` che non riesce, l'archivio dei componenti e `DISM /Online /Cleanup-Image` con `/CheckHealth` e `/RestoreHealth`, di nuovo sfc, poi `chkdsk C:` in sola lettura e `chkdsk C: /f` al riavvio.
  - **La modalità provvisoria** (Pasticceria Orlando, prompt): uno scareware che si rilancia dopo `taskkill`, `bcdedit /set {current} safeboot minimal`, le chiavi Run di HKCU e HKLM con `reg query` e `reg delete /v`, e il ritorno all'avvio normale.
- **Nuovi comandi sul PC Windows**: `sfc`, `DISM`, `chkdsk`, `bcdedit`, `reg` (chiavi Run), le finestre `msconfig`, `perfmon /rel` e `rstrui`; in PowerShell `Get-PnpDevice`, `Get-ComputerRestorePoint`, `Checkpoint-Computer`, `Enable-ComputerRestore`, `Restore-Computer`, e `Get-WinEvent` filtra anche per `Level` e `ProviderName`. Il riavvio simulato esegue chkdsk, entra ed esce dalla modalità provvisoria e lascia partire solo i programmi ancora all'avvio. Schede nuove nel Manuale per `sfc`, `dism`, `chkdsk`, `bcdedit`, `reg` e `msconfig`.
- **Come gli altri capitoli**: dispensa del Manuale del Runner con voci collegate, 20 domande nella banca, sei parole di inglese tecnico, nuovi termini nel glossario con le analogie (schermata blu, codice di arresto, punto di ripristino, archivio dei componenti, modalità provvisoria, Registro di sistema, scareware, DISM, HKLM, HKCU, UPS), la chiavetta di ripristino di Teo nella collezione, e sei tipi di simulazione per la verifica di fine capitolo.
- **Correzione**: nella 1.65 il PC dell'agenzia del capitolo W4 aveva lo stesso nome di quello del capitolo W1 ("Perché è lento") e lo sostituiva. Ora ha un nome suo, e due PC con lo stesso nome non si possono più registrare.
- **Esame A+**: il capitolo copre gli obiettivi su strumenti e comandi di Windows, risoluzione dei problemi di Windows e sintomi di un PC compromesso.

## Aggiunto nella 1.65 (capitolo W4 · La rete vista dal supporto)

- **Quattro missioni** su "internet non va", dal sintomo alla causa:
  - **Internet non va** (Panificio Gallo, prompt dei comandi): l'indirizzo 169.254 dopo un blackout, i ping in ordine dal vicino al lontano, `ipconfig /release` e `/renew`.
  - **I siti non si aprono** (Agenzia Riva, PowerShell): `tracert`, `nslookup`, il DNS scritto a mano su un server che non c'è più, `Set-DnsClientServerAddress -ResetServerAddresses` e `ipconfig /flushdns`.
  - **Il firewall e le porte** (Studio grafico Luna, PowerShell): il profilo di rete Pubblico dopo un aggiornamento, `Get-` e `Set-NetConnectionProfile`, il firewall che non si spegne, `Test-NetConnection -Port` per provare un servizio e non solo il ping.
  - **Unità di rete e stampanti** (Studio legale Costa, PowerShell): l'unità Z: che punta a un NAS dismesso, `net use /delete` e il ricollegamento, la stampante Offline perché ha cambiato indirizzo, `Get-Printer`, `Add-PrinterPort` e `Set-Printer`.
- **Rete simulata sul PC Windows**: `ping`, `tracert` e `nslookup` seguono la rete del cliente (DHCP, gateway, DNS, server che rispondono o no); `ipconfig` con `/release`, `/renew` e `/flushdns`; `net use` vero con gli errori 53, 67 e 85. In PowerShell: `Test-Connection`, `Test-NetConnection`, `Resolve-DnsName`, `Clear-DnsClientCache`, `Get-NetIPConfiguration`, `Get-` e `Set-DnsClientServerAddress`, `Get-` e `Set-NetConnectionProfile`, `Get-` e `Set-NetFirewallProfile`, `Get-Printer`, `Get-` e `Add-PrinterPort`, `Set-Printer`. Scheda nuova nel Manuale per `tracert`; quella di `nslookup` spiega anche come leggerlo su Windows.
- **Come gli altri capitoli**: dispensa del Manuale del Runner con voci collegate, 20 domande nella banca, sei parole di inglese tecnico, nuovi termini nel glossario con le analogie (APIPA, NAS, profilo di rete, unità di rete, cache DNS, prenotazione DHCP), il tester di Teo nella collezione, e sei tipi di simulazione per la verifica di fine capitolo.
- **Esame A+**: il capitolo copre gli obiettivi su rete in Windows, comandi di rete e risoluzione dei problemi di rete.

## Aggiunto nella 1.64 (capitolo W3 · Utenti, gruppi e permessi)

- **Quattro missioni** su chi può entrare in un PC e cosa può fare:
  - **Chi entra in questo PC** (Ottica Moro, prompt dei comandi): `net user`, la scheda di un account, l'ospite rimasto attivo con un accesso a negozio chiuso, la stagista andata via a giugno. Chi se ne va si disattiva con `/active:no` e si cancella solo dopo.
  - **Gli amministratori** (Autoscuola Vela, PowerShell): `Get-LocalUser`, `Get-LocalGroupMember`, l'account condiviso tra gli amministratori, l'UAC e il minimo privilegio, `New-LocalUser`, `Add-` e `Remove-LocalGroupMember`, due account per chi amministra e l'ordine giusto per non restare chiusi fuori.
  - **Permessi NTFS** (Studio dentistico Bassi, prompt): `icacls`, le lettere F, M, RX, R e W, i segni `(I)`, `(OI)` e `(CI)`, le schede dei pazienti aperte a Everyone, `/grant`, `/remove` e `/inheritance:d`.
  - **Cartelle condivise** (ancora lo studio Bassi, PowerShell): le due serrature di condivisione e NTFS, `Get-SmbShare`, `Get-SmbShareAccess`, `Grant-` e `Revoke-SmbShareAccess`, le condivisioni nascoste con il `$`.
- **Nuovi comandi sul PC Windows**: `net user`, `net localgroup`, `net share` e `icacls` nel prompt; in PowerShell `Get-LocalUser -Name`, `Enable-`, `New-` e `Remove-LocalUser`, `Get-LocalGroup`, `Add-` e `Remove-LocalGroupMember`, `Get-Acl`, `Get-SmbShare`, `Get-SmbShareAccess`, `Grant-` e `Revoke-SmbShareAccess`. Schede nuove nel Manuale per `net` e `icacls`.
- **Come gli altri capitoli**: dispensa del Manuale del Runner con voci collegate, 20 domande nella banca, sei parole di inglese tecnico, nuovi termini nel glossario con le analogie (UAC, NTFS, ACL, account locale, utente standard, ereditarietà, condivisione, Everyone), il mazzo di chiavi etichettate nella collezione, e sette tipi di simulazione per la verifica di fine capitolo.
- **Esame A+**: il capitolo copre gli obiettivi su sicurezza logica, impostazioni di sicurezza di Windows e protezione della postazione.

## Aggiunto nella 1.63 (capitolo W2 · PowerShell da zero)

- **Quattro missioni in PowerShell**, con Ilse e Teo:
  - **Verbo-Nome**: i cmdlet, come trovarli con `Get-Command -Noun/-Verb`, come leggerne l'aiuto con `Get-Help` e gli esempi con `-Examples`, gli alias con `Get-Alias`.
  - **Oggetti, non testo** (Studio Sarti): proprietà e metodi con `Get-Member`, `Sort-Object`, `Select-Object`, `Measure-Object`, `Where-Object` con `$_`. Un processo sconosciuto in `AppData\Roaming` senza produttore: si raccolgono le prove con `Export-Csv` e si passa il caso al secondo livello, senza chiuderlo.
  - **File e cartelle** (Viaggi Orsi): `Get-ChildItem -Filter -Recurse`, `New-Item`, `Move-Item` con il carattere jolly, e `Remove-Item`, che non passa dal Cestino: prima sempre `-WhatIf`.
  - **Servizi e report** (Farmacia Delta): `Get-ComputerInfo`, stato e tipo di avvio dei servizi, lo Spooler disattivato "per sicurezza" dopo PrintNightmare, `Set-Service` e `Start-Service`, gli script `.ps1` e il criterio di esecuzione.
- **PowerShell più completo**: `Get-Command` filtra per verbo e nome, `Get-Help` mostra sintassi, alias ed esempi, nuovi `Get-Member`, `Get-Alias`, `Get-ComputerInfo`, `Test-Path`, `New-Item`, `Copy-Item`, `Move-Item`, `Rename-Item`, `Remove-Item` (con `-WhatIf`), `Start/Stop/Restart/Set-Service`, `Export-Csv`, `Out-File`. In `Get-Process` la proprietà `WS` è in byte, come su Windows, e la tabella mostra la colonna `WS(M)`: così `Where-Object { $_.WS -gt 500MB }` funziona come nella realtà.
- **Come gli altri capitoli**: dispensa del Manuale del Runner con voci collegate, 20 domande nella banca, sei parole di inglese tecnico, nuovi termini nel glossario con le analogie (servizio di Windows, carattere jolly, alias, AppData, criterio di esecuzione, Spooler), il quaderno di Ilse nella collezione, e sette tipi di simulazione in PowerShell per la verifica di fine capitolo.
- **Esame A+**: il capitolo copre gli obiettivi su strumenti e comandi di Windows e sulle basi dello scripting.
