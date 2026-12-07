# Campagna Ethical hacking

Richiesta dell'autore (dicembre 2026): l'ethical hacking diventa una **campagna a sé**, con la sua storia, le sue missioni e lo stesso livello di approfondimento del corso di cyber security, con altrettanti test, prove, laboratori e simulazioni.

## Decisioni prese

- **Due percorsi** da scegliere all'inizio del gioco:
  - **Cyber security**: il corso attuale, pentest compreso;
  - **Ethical hacking**: la campagna nuova.
- Si può **cambiare percorso in qualsiasi momento**, e ognuno riprende da dove era rimasto. Competenze, Memoria e giochi sono in comune.
- **Storia nuova, basi riprese**: la campagna EH ha storia e personaggi suoi fin dal primo capitolo. Chi ha già fatto le basi nell'altro percorso potrà superarle con una verifica.
- **La direzione della campagna** (accordo con l'autore):
  - A Night City la cyber security vuol dire quasi sempre lavorare per una corporazione. La campagna EH sta **dall'altra parte**: contro corporazioni e poteri che si approfittano dei cittadini, per rendere i sistemi giusti per tutti.
  - Lo fa con **metodi che reggono** in tribunale e davanti all'opinione pubblica, come chi ha davvero smascherato governi e corporazioni (Citizen Lab, Bellingcat, ricercatori indipendenti): fonti aperte, ricerca sui dispositivi comprati, analisi dei dispositivi affidati dalle vittime, divulgazione come arma, inviti e incarichi.
  - Nella **storia** possono esserci personaggi che scelgono la scorciatoia illegale, raccontati con il loro peso e le loro conseguenze, senza celebrarli né condannarli.
  - Negli **esercizi** non si allena mai l'intrusione non autorizzata come gesto giusto: chi gioca pratica solo ciò che può fare davvero, senza finire nei guai.

## La storia

Night City, stessi luoghi, personaggi nuovi. Chi gioca entra nel **Collettivo Ghostline**: hacker che lavorano per le persone, mai per le corporazioni. Il motto: *"Passiamo dove nessuno guarda e portiamo a galla quello che vogliono tenere al buio"*.

- **Vex**: guida del collettivo. Anni fa entrò nei server dell'università per provare che truccava le borse di studio a favore dei figli dei dirigenti di Arasaka, prima della guerra, quando la corporazione era ancora a Night City. Le prove, rubate, non valsero niente: dirigenti assolti, lei denunciata. Da allora combatte con prove che reggono.
- **Juno**: capitana della squadra di CTF, giovane e competitiva. Insegna con le sfide.
- **Avv. Ilaria Sato**: l'avvocata del collettivo. Difende la Ghostline dalle cause intimidatorie delle corporazioni.
- **MedNet**: la corporazione che vende a mezza città un portale sanitario pieno di falle, e preferisce le lettere degli avvocati alle correzioni.
- **Ghiaccio Nero**: la banda che compra e usa quelle falle. Dietro di loro, chi li paga e un ufficio del Comune che copre uno spyware usato sui cittadini.
- Comparse dall'altro percorso: Nyx, Rook, Mama.

Arco della campagna:
- La clinica di Little Europe colpita attraverso il portale MedNet.
- La Ghostline smonta il portale in laboratorio e lo mette alla prova.
- Ricostruisce con le fonti aperte la rete di società di comodo dietro Ghiaccio Nero.
- Trova lo spyware nei telefoni di giornalisti e attivisti che si fidano del collettivo.
- Protegge un informatore e porta tutto alla luce.
- Il finale è una CTF attack-defense nel poligono, poi la notte in cui la città scopre la verità.

**Un dilemma ricorrente.** Uno dei personaggi vorrà "entrare e basta". La storia mostrerà cosa ottiene e cosa costa a lui e al collettivo.

## I capitoli (piano)

| Codice | Titolo | Contenuti |
|---|---|---|
| H0 | La Ghostline | ✅ chi è un hacker etico, il manifesto, le strade che reggono, la prima corsa |
| H1 | Il terminale di chi indaga | ✅ Linux per cercare ciò che è nascosto: file, ricerca, permessi |
| H2 | Bussare alle porte | ✅ reti, porte, servizi, nmap sul portale MedNet di laboratorio |
| H3 | Il web dall'altra parte | ✅ HTTP, curl, header, cookie e sessioni, l'idea del proxy |
| H4 | Attrezzi propri | ✅ bash e Python per automatizzare |
| H5 | Prove che reggono | metodo, appunti, impronte, catena di custodia, report pubblicabile |
| H6 | Fonti aperte | OSINT d'inchiesta: registri, società di comodo, sottodomini, metadati |
| H7 | Smontare i loro prodotti | ricerca sui dispositivi comprati: firmware, stringhe, servizi nascosti |
| H8 | Web I: injection | SQL e command injection nel portale di laboratorio, e la cura |
| H9 | Web II: accessi e sessioni | IDOR, XSS, CSRF, autenticazione, upload |
| H10 | Credenziali | password, impronte, riuso, fughe di dati, MFA |
| H11 | Dentro la macchina | nel poligono: dall'accesso alla shell |
| H12 | Salire di livello | privilege escalation su Linux, nel poligono |
| H13 | Il dominio | Windows e Active Directory, a livello di concetti |
| H14 | Chi ci spia | spyware e sorveglianza: analisi forense del telefono di una vittima |
| H15 | CTF: crypto, forensics, reversing | le categorie delle gare |
| H16 | Portare alla luce | divulgazione coordinata e full disclosure, giornalisti, bug bounty |
| H17 | Proteggere le persone | fonti, informatori, comunicazioni sicure, sicurezza operativa |
| H18 | La notte della Ghostline | il finale: CTF attack-defense, la verità, il lavoro |

Ogni capitolo ha 4-5 missioni, come quelli del corso di cyber security.

**Limiti di sicurezza.** Tutto avviene nel deck simulato:
- sui dispositivi del laboratorio della Ghostline;
- nel poligono costruito per essere attaccato;
- su dati pubblici;
- su dispositivi affidati con consenso.

Ogni tecnica offensiva è accompagnata dalla sua difesa. Niente strumenti o codice pensati per sistemi reali.

## Prove e allenamento (pari al corso di cyber security)

- **Verifica di capitolo** per ogni capitolo, con ripasso dei precedenti della stessa campagna.
- **Simulazioni** generate per i capitoli EH.
- **Laboratori**: operazioni a più passi, con debriefing.
- **Sfida finale** di capitolo.
- **Palestra**: in comune.
- **Esame finale** della campagna.

## Fasi di lavoro

1. **Struttura** ✅ (1.35.0): due campagne, scelta all'inizio, cambio di percorso, mappa, sblocchi, prossima missione, verifica di capitolo, sfide finali e schede dei comandi per campagna; capitolo H0, riscritto nella 1.36.0 secondo la direzione concordata.
   - Da fare più avanti: esame finale separato per campagna (oggi pesca da entrambe).
2. Capitoli H1-H4, con le basi superabili con una verifica ✅ (1.36.0).
3. Capitoli H5-H8, primi laboratori e simulazioni EH.
4. Capitoli H9-H12.
5. Capitoli H13-H15.
6. Capitoli H16-H18, esame finale della campagna, collaudo completo.
