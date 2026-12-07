# Stato dei lavori

Promemoria per riprendere il lavoro tra una sessione e l'altra.

## Riscrittura dei capitoli per principianti (completata nella 1.32.0)

Criteri: una piccola trama per capitolo; si scrive presto nel terminale; ogni termine spiegato
dove compare; Nyx (e Rook, Mama) come voci; le lezioni non ripetono le schede "Nyx spiega";
non si toglie nulla; esercizi nuovi marcati `since: 19` con `solve`; linguaggio neutro verso
chi gioca (niente "bravo", "pronto", "benvenuto" al maschile).

| Capitolo | Stato |
|---|---|
| 01 Terminale | riscritto (1.18.0) |
| F Fondamenti | riscritto (1.19.0) |
| 02 Rete di quartiere | riscritto (1.19.1) |
| 03 Linux in profondità | riscritto (1.19.2) |
| 04 Primo turno al SOC | riscritto (1.19.3) |
| AM Amministrare Linux | rivisto (1.19.4) |
| 05 Scripting | rivisto (1.19.5) |
| 06 Crittografia | rivisto (1.29.0) |
| PY Python | rivisto (1.30.0) |
| 07 Web | rivisto (1.31.0) |
| 08, SO, 09, 10, 11, PT, 12, DF, SJ, 13 | rivisti (1.32.0) |

Filo della trama finora: notte da Nyx (01) → giornata da Rook (F) → pentest al bar di Mama (02)
→ vecchio server (03) → intrusione e cryptominer (04) → il sito sul deck, Luca in ferie (AM)
→ automatizzare i controlli del mattino (05) → le password di Luca e il firmware (06) → Python (PY)
→ il sito del jukebox e il negozio di Judy (07) → mese di prova al SOC di Arasaka (08, SO)
→ la rete del bar (09) → Neon Ottica (10, 13) → audit e pentest per Kang Tao (11, PT)
→ Windows ad Arasaka (12) → forense su Kiroshi (DF) → assunzione da junior (SJ) → laboratorio e carriera (13).

## Proposta "idea giochi.docx"

Documento dell'autore con l'evoluzione del sistema didattico (motore adattivo unico,
prerequisiti per esercizio, orientamento professionale, percorsi specializzati, portfolio).
Audit (fase A) presentato il 16 novembre 2026.

| Fase | Stato |
|---|---|
| A Audit | fatto |
| B-C Motore unico, prerequisiti, livello adattivo, ripasso, cruscotto | fatto (1.20.0) |
| D Giochi esistenti nel motore (Phishing/Triage legati al capitolo, feedback con esercizio diverso, domande sul perché) | fatto (1.21.0) |
| E Digital Crime Scene (SC-01, cresce con il corso) | fatto (1.22.0) |
| F Orientamento professionale | fatto (1.23.0) |
| G Percorsi specializzati, mentore a regole, lavoro in Italia | fatto (1.24.0) |
| H Collaudo | fatto (1.28.1) |

Decisioni: tutor a regole (niente IA: niente credenziali nel client); dati sul lavoro in Italia
con fonte e data, ricontrollati a ogni versione (l'app funziona offline); Network Architect per ultimo.

Dati sul lavoro (src/content/jobs.ts): raccolti il 16 novembre 2026, da ricontrollare a ogni versione.

## Giochi aggiunti dopo la fase G (1.25–1.27)

Sfide 01-04 e Palestra seconda metà (1.25), Riparazioni, sfida finale di capitolo, casi
generati nei giochi (1.26), SC-02 e Architetto di rete (1.27). Prossimo, su richiesta
dell'autore: aumentare il numero di test (verifiche nel gioco), poi la fase H (collaudo).

## Test (1.28)

Riequilibrate 179 domande (giusta riconoscibile dalla lunghezza), +66 domande nelle missioni,
+35 domande d'esame, parte pratica con riparazione per AM/SOC/PT/DF/SJ. Resta: la giusta è
ancora la più lunga nel 49% dei casi (a caso sarebbe il 25%), ma di poco; da abbassare.
Prossimo: fase H (collaudo), poi la riscrittura dal capitolo 06.

Collaudo fatto (1.28.1). Prossimo: riscrittura dal capitolo 06; abbassare la quota di domande con la giusta più lunga (49%).

## Revisione didattica dei testi (1.33.0)

Tutti i capitoli riletti per correttezza, chiarezza e copertura: resoconto in `docs/REVISIONE-TESTI.md`. Da valutare in futuro: versione "a buchi" degli script Python (PY.3, PY.4); argomenti da specializzazione lasciati fuori (DLP, MDM, honeypot, STIX/TAXII, YARA, SBOM, OAuth/SAML, DNSSEC).

## Da aggiungere più avanti (richiesta dell'autore, dicembre 2026)

Annotate alla fine della revisione dei testi, da fare in un secondo momento:
1. **Python "a buchi"**: nelle missioni PY.3 e PY.4 offrire versioni degli script con alcune righe già scritte, per chi parte da zero.
2. **Argomenti da specializzazione** (oggi esclusi apposta): DLP, MDM/BYOD, honeypot, STIX/TAXII, regole YARA, SBOM, OAuth/SAML in dettaglio, DNSSEC, analisi dei malware oltre a `file` e `strings`.
3. **Quiz**: abbassare la quota di domande in cui la risposta giusta è la più lunga (ora circa 49%).

## Campagna Ethical hacking (in corso)

Piano, storia, capitoli e fasi in `docs/CAMPAGNA-EH.md`. Fase 1 (struttura a due campagne e capitolo H0) fatta nella 1.35.0. Fase 2 (H1-H4, basi superabili, direzione anti-corporazioni) fatta nella 1.36.0. **Prossimo passo: fase 3, capitoli H5-H8** (prove che reggono, fonti aperte, smontare i prodotti, web injection), con i primi laboratori e le simulazioni della campagna EH.

