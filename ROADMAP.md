# Roadmap · verso un'app di preparazione alle certificazioni

Obiettivo: oltre a insegnare, l'app deve **misurare in modo credibile se sei pronto a un esame**. Restano la storia, Night City e le due campagne.

Certificazioni di riferimento:
- **Security+ (SY0-701)** per la campagna Cyber security;
- **eJPT** per la campagna Ethical hacking.

Si parla sempre di contenuti "allineati agli obiettivi pubblici". L'app non è affiliata né approvata dagli enti certificatori: i nomi delle certificazioni sono marchi dei rispettivi proprietari.

Ogni fase è un rilascio a sé, con test, collaudo nel browser e APK.

| # | Fase | Cosa contiene | Stato |
|---|------|---------------|-------|
| 1 | **Obiettivi d'esame e copertura** | Elenco di domini e obiettivi; collegamento di capitoli e domande agli obiettivi; schermata con copertura e padronanza per dominio; lacune dichiarate. | ✅ 1.43 |
| 2 | **Simulatore d'esame** | Tempo e numero di domande come all'esame, pesi per dominio, domande da segnare, revisione prima della consegna, nessuna spiegazione fino alla fine, rapporto per dominio, storico. | ✅ 1.44 |
| 3 | **Indice di prontezza** | Stima per dominio (pronto / quasi / non ancora) da simulazioni, verifiche senza aiuti e memoria a distanza; consigli su cosa ripassare. | ✅ 1.45 |
| 4 | **Domande pratiche interattive** | Ordina (regole del firewall, fasi dell'incidente), abbina (attacco e contromisura), scegli la riga nel registro, completa il comando; anche nel simulatore. | ✅ 1.46 |
| 5 | **Banca domande più grande** | Obiettivo: oltre 800 domande. Difficoltà stimata; segnalazione di una domanda sbagliata dall'app; registro delle correzioni. | ✅ 1.47 |
| 6 | **Shell più fedele** | `grep` con `\|` e ancore `^ $`; altre forme di awk e sed; messaggi d'errore come su Linux. | ✅ 1.48 |
| 7 | **Laboratori visivi** | Visualizzatore di traffico in stile Wireshark; console SIEM con query e grafici; costruttore di reti con verifica di cosa raggiunge cosa. | ✅ 1.49 |
| 8 | **Nuovi giochi** | CTF a tempo; Red contro Blue sullo stesso laboratorio; incidente in diretta; sfida della settimana. | ✅ 1.50 |
| 9 | **Grafica e suono** | Mappa di Night City per i capitoli; schemi animati nella teoria (TCP, ARP, HTTP, catena di custodia); ritratti dei personaggi; suoni discreti; temi del terminale. | ✅ 1.51 |
| 10 | **Accessibilità** | Testo più grande, alto contrasto, movimento ridotto, etichette per il lettore di schermo, niente informazioni affidate solo al colore. | ✅ 1.52 |
| 11 | **Negozio e collezione** | Solo oggetti estetici (temi, cornici, colori del prompt); laboratori extra; collezione di oggetti di Night City con la loro storia. | ✅ 1.53 |
| 12 | **Contenuti mancanti** | Governance e conformità (NIS2, continuità operativa, rischio dei fornitori, gestione delle modifiche); wireless; mobile e IoT; sicurezza nello sviluppo (SBOM, segreti in CI/CD); inglese tecnico in ogni capitolo. | ✅ 1.54 |
| 13 | **Qualità** | Test di gioco nel browser su tutte le missioni; controllo automatico dei contenuti (termini senza glossario, comandi senza scheda); controlli di accessibilità. | ✅ 1.55 |
| 14 | **Attestato e statistiche** | Attestato di completamento con codice di verifica; statistiche facoltative solo sul dispositivo (dove ci si blocca, domande sbagliate da tutti). | ✅ 1.56 |

## Note di metodo

- Per un'app "da certificazione" le prime fasi sono quelle che contano, quindi si procede in ordine.
- Le lacune si dichiarano: un obiettivo d'esame che il corso non copre ancora resta visibile come "da coprire" finché non arriva il contenuto (fase 12).
- Nessuna fase toglie contenuti esistenti.
