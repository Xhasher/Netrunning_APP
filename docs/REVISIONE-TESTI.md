# Revisione didattica dei testi (versione 1.33.0)

Ho riletto per intero i 20 capitoli: lezioni, esercizi, messaggi di riuscita e spiegazioni dei quiz. In totale circa 720 mila caratteri.
Delle 71 schede "Nyx spiega", generate dal manuale con l'output vero del deck, ho letto quelle del capitolo 01 e le ho trovate corrette. Nei capitoli successivi ho controllato il generatore invece di rileggerle una a una.

Per ogni capitolo ho guardato tre cose:
- la **correttezza tecnica**;
- la **chiarezza** per chi parte da zero;
- la **copertura** degli argomenti che si chiedono a una persona junior (analista SOC, sistemista con compiti di sicurezza, pentester junior).

## Giudizio complessivo

Il gioco è adatto all'insegnamento, dal livello zero fino al livello junior.

- **Progressione**: ogni comando arriva quando serve, con un esempio vero, gli errori tipici e un esercizio subito dopo. Le idee difficili, come la pipe, i permessi, la crittografia e Active Directory, sono introdotte con immagini concrete prima del termine tecnico.
- **Metodo prima dello strumento**: lo stesso schema torna più volte, dal bar di Mama al SOC di Militech:
  - guardare prima di toccare;
  - conservare le prove;
  - contenere prima di cancellare;
  - verificare dopo ogni modifica;
  - scrivere il report.

  È ciò che distingue un corso utile da un elenco di comandi.
- **Etica e legge**: perimetro, autorizzazione scritta, art. 615-ter, GDPR e divulgazione responsabile sono spiegati presto e ripresi in ogni capitolo offensivo. Il pentest insegna a dimostrare con il minimo indispensabile e a fermarsi.
- **Aderenza al lavoro vero**: il capitolo SO (coda degli allarmi, falsi positivi, escalation, consegne) e la settimana da junior riproducono quasi alla lettera le mansioni degli annunci per SOC L1.
- **Trama**: lega i capitoli. Ogni caso nuovo riprende indizi dei precedenti (lo stesso IP attaccante, il PC di r.costa, Neon Ottica), e questo aiuta il ripasso spontaneo.

## Errori trovati e corretti

| Dove | Problema | Correzione |
|---|---|---|
| 5.1 | L'esercizio "Stesso strumento, altra domanda" usava `conta.sh` prima che venisse scritto (5.2) | spostato alla fine della 5.2 |
| 6.3 | 62^12 indicato come "3 miliardi di miliardi": è circa 3,2 × 10^21 | "3 mila miliardi di miliardi" |
| AM.1 | Una frase ripetuta due volte; "uptime risponde a tre domande" ma ne elenca quattro | corretto |
| 3.3 | Il messaggio di `find` con l'ordine sbagliato non era quello reale | ora è *paths must precede expression*, nel deck e nel testo |
| Schede "Un passo in più" | Dicevano che `ip a` e `ip route` "si possono combinare": sono sottocomandi | testo diverso per i sottocomandi; tolto anche un esempio ripetuto due volte |
| 10.1 | La titolare di Neon Ottica è una signora nel capitolo F e "il titolare" nel 10 | resa coerente |
| SJ.2 | Due domande quasi identiche (assessment e pentest) | una sostituita con una domanda nuova |
| vari | Residui di maschile verso chi gioca ("Sei entrato", "Dieci minuti da solo", "Sei ancora vivo", "Sicuro?" nei suggerimenti…) | riformulati in modo neutro |

## Argomenti che mancavano, ora aggiunti

Ho cercato in tutti i capitoli i termini che un junior incontra nel primo anno. Quelli assenti o solo nominati senza spiegazione li ho aggiunti dentro le lezioni esistenti, con una o due domande di verifica ciascuno (13 domande nuove in tutto):

- **Reti**: DHCP (2.1); Wi-Fi con WPA2/WPA3, reti aperte e evil twin (9.2).
- **Fondamenti**: IA e voci clonate nell'ingegneria sociale (F.3); RBAC e SSO (F.4).
- **Crittografia**: dati a riposo e in transito (6.1).
- **Web**:
  - cookie e sessione (7.1), che prima erano usati senza spiegazione;
  - CSRF (7.3);
  - la nuova OWASP Top 10:2025, con l'abitudine di scrivere sempre l'edizione (7.4).
- **SOC**: SOAR e XDR (8.1); TLP nei bollettini (8.3); living off the land (SO.2).
- **Incident response**: NIST SP 800-61 rev. 3 (2025) accanto alle quattro fasi classiche (8.5).
- **Vulnerabilità**: zero-day (10.4).
- **Continuità**: RPO, RTO, continuità operativa ed esercitazioni tabletop (11.4).
- **Active Directory**: i nomi pass-the-hash e Kerberoasting, solo come voci da riconoscere negli allarmi (12.2).
- **Cloud**: container e CI/CD (13.1).

## Cosa resta fuori, di proposito

Questi temi esistono ma sono da specializzazione, oltre il livello junior. Si possono aggiungere più avanti, se serve:
- DLP;
- MDM e BYOD;
- honeypot;
- STIX/TAXII;
- regole YARA;
- SBOM;
- OAuth/SAML in dettaglio;
- DNSSEC;
- analisi dei malware oltre a `file` e `strings`.

## Osservazioni didattiche

- **Il capitolo Python** è il salto più ripido del corso. Nella PY.3 e nella PY.4 si chiede di scrivere script interi con poca impalcatura; gli aiuti danno il codice, quindi nessuno resta bloccato, ma chi parte da zero ci metterà molto più tempo che altrove. Si potrebbe offrire una versione "a buchi" degli script, con alcune righe già scritte.
- **OWASP**: gli esercizi usano ancora le sigle dell'edizione 2021, che resta la più citata nei corsi. La lezione ora spiega la 2025, e i report degli esercizi riportano l'edizione.
- **Domande con la risposta giusta più lunga**: la quota è ancora intorno al 49%. È sotto la soglia del test, ma resta un indizio sfruttabile da chi tira a indovinare.
