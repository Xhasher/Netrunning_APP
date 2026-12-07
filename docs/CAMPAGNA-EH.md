# Campagna Ethical hacking

Richiesta dell'autore (dicembre 2026): l'ethical hacking diventa una **campagna a sé**, con la sua storia, le sue missioni e lo stesso livello di approfondimento del corso di cyber security, con altrettanti test, prove, laboratori e simulazioni.

## Decisioni prese

- **Due percorsi** da scegliere all'inizio del gioco:
  - **Cyber security**: il corso attuale, pentest compreso;
  - **Ethical hacking**: la campagna nuova.
- Si può **cambiare percorso in qualsiasi momento**, e ognuno riprende da dove era rimasto. I progressi sono separati per missione; competenze, Memoria e statistiche sono in comune.
- **Storia nuova, basi riprese**: la campagna EH ha storia e personaggi suoi fin dal primo capitolo. Le basi (terminale, reti, web, scripting) si imparano lì, viste dal lato di chi attacca. Chi le ha già fatte nell'altro percorso può superarle con una verifica di capitolo e passare avanti.
- Il capitolo EH del corso di cyber security resta dov'è, come ponte verso il pentest guidato. La campagna EH racconta storie e casi diversi, per non ripetersi.

## La storia

Night City, stessi luoghi, personaggi nuovi. Chi gioca entra nel **Collettivo Lanterna**, un piccolo gruppo di hacker etici: fanno bug bounty, CTF, test autorizzati e ricerca di vulnerabilità. Il motto: *"Accendiamo la luce dove gli altri si nascondono"*.

- **Vex**: guida del collettivo. Ex grey hat: anni fa un accesso "a fin di bene" le è costato una denuncia, e da allora insegna che il permesso viene prima di tutto.
- **Juno**: capitana della squadra di CTF, giovane e competitiva. Insegna con le sfide.
- **Avv. Ilaria Sato**: l'avvocata del collettivo. Contratti, perimetri, regole dei programmi, divulgazione.
- **Ghiaccio Nero**: una banda criminale che sfrutta le stesse falle. La campagna è una corsa a trovarle e farle correggere prima di loro.
- Comparse dall'altro percorso: Nyx, Rook, Mama.

Arco: da principiante delle CTF a cacciatore di bug, pentester e red teamer, fino alla ricerca e alla **divulgazione coordinata** di una falla che riguarda tutta la città. Il finale è una CTF attack-defense contro Ghiaccio Nero, in un poligono autorizzato.

## I capitoli (piano)

| Codice | Titolo | Contenuti |
|---|---|---|
| H0 | La Lanterna | chi è un hacker etico, i cappelli, il codice, la prima flag |
| H1 | Il terminale di chi entra | Linux visto da chi attacca: muoversi, leggere, cercare, permessi |
| H2 | Bussare alle porte | reti, porte, servizi, nmap, banner, il perimetro |
| H3 | Il web dall'altra parte | HTTP, curl, header, cookie e sessioni, l'idea del proxy (Burp) |
| H4 | Attrezzi propri | bash e Python per automatizzare: liste, cicli, piccoli scanner |
| H5 | Metodo e regole | PTES, regole d'ingaggio, appunti, prove, report |
| H6 | Ricognizione | OSINT, sottodomini, certificate transparency, metadati, superficie d'attacco |
| H7 | Enumerazione | FTP, SMB, HTTP, ricerca di cartelle con wordlist, versioni e CVE |
| H8 | Web I: injection | SQL injection, command injection, come si trovano e come si curano |
| H9 | Web II: accessi e sessioni | IDOR, XSS, CSRF, autenticazione, upload di file |
| H10 | Credenziali | password, hash, audit delle password in laboratorio, riuso, MFA |
| H11 | Dentro la macchina | dall'accesso iniziale alla shell, cosa si guarda appena entrati |
| H12 | Salire di livello | privilege escalation su Linux: sudo, SUID, cron, permessi |
| H13 | Il dominio | Windows e Active Directory dal lato offensivo, a livello di concetti |
| H14 | Muoversi nella rete | pivoting, tunnel, movimento laterale, segmentazione |
| H15 | CTF: crypto, forensics, reversing | le categorie delle gare, con esercizi |
| H16 | Caccia ai bug | bug bounty: programmi, ricognizione, duplicati, triage, report |
| H17 | Red team | simulazione di avversari, ingegneria sociale autorizzata, purple team |
| H18 | La falla della città | ricerca, divulgazione coordinata, CTF finale attack-defense, carriera |

Ogni capitolo ha 4-5 missioni, come quelli del corso di cyber security.

**Limiti di sicurezza.** Tutto avviene nel deck simulato, su bersagli del poligono autorizzato. Le tecniche si insegnano per capirle, dimostrarle con la prova minima e farle correggere. Ogni attacco è accompagnato dalla sua difesa. Niente strumenti o codice pensati per sistemi reali.

## Prove e allenamento (pari al corso di cyber security)

- **Verifica di capitolo** per ogni capitolo, con ripasso dei precedenti della stessa campagna.
- **Simulazioni** generate per i capitoli EH: sfide nuove a ogni partita.
- **Laboratori**: operazioni a più passi sul poligono, con debriefing.
- **Sfida finale** di capitolo.
- **Palestra**: esercizi sulle competenze, in comune tra le due campagne.
- **Esame finale** della campagna.

## Fasi di lavoro

1. **Struttura** ✅ (1.35.0): due campagne, scelta all'inizio, cambio di percorso, mappa, sblocchi e prossima missione per campagna; verifica di capitolo, sfide finali e schede dei comandi per campagna; capitolo H0. Da fare in una fase successiva: esame finale separato per campagna (oggi l'esame pesca da tutti i capitoli studiati, di entrambe).
2. Capitoli H1-H4, con le basi superabili con una verifica.
3. Capitoli H5-H8, primi laboratori e simulazioni EH.
4. Capitoli H9-H12.
5. Capitoli H13-H15.
6. Capitoli H16-H18, esame finale della campagna, collaudo completo.
